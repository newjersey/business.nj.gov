import * as fs from "node:fs";
import path from "node:path";
import { API_SERVICE_NAME } from "@businessnjgov/navigator-backend/src/libs/constants";
import { Duration, RemovalPolicy, Stack, type StackProps } from "aws-cdk-lib";
import * as cognito from "aws-cdk-lib/aws-cognito";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import type { Construct } from "constructs";
import {
  COGNITO_DOMAIN_NAME,
  COGNITO_USERPOOL_CLIENT_NAME,
  COGNITO_USERPOOL_NAME,
  COGNITO_USERPOOL_WEBCLIENT_NAME,
  PROD_STAGE,
  PROFILE_NJ_IDENTITY_BINDINGS_TABLE,
  PROFILE_NJ_PROVIDER_NAME,
  PROFILE_NJ_RESIDENT_ID_ATTRIBUTE_NAME,
  PROFILE_NJ_RESIDENT_ID_CLAIM,
  PROFILE_NJ_STAGES,
} from "./constants";
import { createLambda } from "./stackUtils";

export interface CognitoStackProps extends StackProps {
  stage: string;
  authRoleArn: string;
  unAuthRoleArn: string;
}

interface ProfileNJOidcConfig {
  readonly client_id: string;
  readonly client_secret: string;
  readonly issuer: string;
}

const isProfileNJOidcConfig = (value: unknown): value is ProfileNJOidcConfig => {
  if (typeof value !== "object" || value === null) return false;
  const config = value as Record<string, unknown>;
  return ["client_id", "client_secret", "issuer"].every(
    (key) => typeof config[key] === "string" && config[key] !== "",
  );
};

// A ProfileNJ stage must never deploy without its config: dropping the provider
// would also drop the custom attribute from the template, which Cognito rejects.
const readProfileNJOidcConfig = (): ProfileNJOidcConfig => {
  const configFilePath = process.env.PROFILE_NJ_OIDC_CONFIG_FILE;
  if (!configFilePath) {
    throw new Error("PROFILE_NJ_OIDC_CONFIG_FILE is required for ProfileNJ stages");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(configFilePath, "utf8"));
  } catch {
    // A JSON parse error can echo file contents, and this file holds the OIDC
    // client secret, so the original error is intentionally dropped.
    // biome-ignore lint/style/useErrorCause: see above
    throw new Error("PROFILE_NJ_OIDC_CONFIG_FILE is not valid JSON");
  }
  if (!isProfileNJOidcConfig(parsed)) {
    throw new Error(
      "PROFILE_NJ_OIDC_CONFIG_FILE must contain non-empty client_id, client_secret and issuer",
    );
  }
  return parsed;
};

// Writes the create-only Cognito username -> resident ID binding the API resolves ProfileNJ users
// through. Its role can touch only the binding table and its own log group.
const createProfileNJPreSignUpTrigger = (stack: Stack, stage: string): lambda.IFunction => {
  const functionName = `${API_SERVICE_NAME}-${stage}-profileNjPreSignUp`;
  const bindingsTable = `${PROFILE_NJ_IDENTITY_BINDINGS_TABLE}-${stage}`;
  const role = new iam.Role(stack, "ProfileNJPreSignUpRole", {
    assumedBy: new iam.ServicePrincipal("lambda.amazonaws.com"),
  });
  role.addToPrincipalPolicy(
    new iam.PolicyStatement({
      actions: ["dynamodb:GetItem", "dynamodb:PutItem"],
      resources: [`arn:aws:dynamodb:${stack.region}:${stack.account}:table/${bindingsTable}`],
    }),
  );
  role.addToPrincipalPolicy(
    new iam.PolicyStatement({
      actions: ["logs:CreateLogStream", "logs:PutLogEvents"],
      resources: [
        `arn:aws:logs:${stack.region}:${stack.account}:log-group:/aws/lambda/${functionName}:*`,
      ],
    }),
  );
  return createLambda(stack, {
    id: "ProfileNJPreSignUpTrigger",
    stage,
    functionName,
    entry: path.join(__dirname, "../../navigator-backend/src/functions/profileNjPreSignUp/app.ts"),
    handler: "handler",
    role,
    // Cognito waits about 5 seconds for a trigger before retrying it.
    timeout: Duration.seconds(5),
    environment: { PROFILE_NJ_IDENTITY_BINDINGS_TABLE: bindingsTable },
  });
};

export class CognitoStack extends Stack {
  constructor(scope: Construct, id: string, props: CognitoStackProps) {
    super(scope, id, props);
    const metadataFilePath = process.env.COGNITO_METADATA_FILE;
    const metadataXml = metadataFilePath ? fs.readFileSync(metadataFilePath, "utf8") : undefined;

    if (!metadataXml) {
      // biome-ignore lint/suspicious/noConsole: intentional CDK synth/deploy output
      console.warn("No Cognito metadata provided — skipping identity provider creation");
    }

    const profileNJConfig = PROFILE_NJ_STAGES.includes(props.stage)
      ? readProfileNJOidcConfig()
      : undefined;

    const profileNJPreSignUpTrigger = profileNJConfig
      ? createProfileNJPreSignUpTrigger(this, props.stage)
      : undefined;

    const webClientName =
      props.stage === PROD_STAGE
        ? COGNITO_USERPOOL_WEBCLIENT_NAME
        : `${COGNITO_USERPOOL_WEBCLIENT_NAME}-${props.stage}`;
    const domainName =
      props.stage === PROD_STAGE ? COGNITO_DOMAIN_NAME : `${COGNITO_DOMAIN_NAME}-${props.stage}`;

    const workspaceToCognitoClientUrlMap: Record<string, string[]> = {
      testing: [
        "https://testing.account.business.nj.gov/",
        "https://testing.account.business.nj.gov/loading",
      ],

      content: [
        "https://content.account.business.nj.gov/",
        "https://content.account.business.nj.gov/loading",
      ],

      dev: [
        "https://dev.account.business.nj.gov/",
        "https://dev.account.business.nj.gov/loading",
        "http://localhost:3000/",
        "http://localhost:3000/loading",
      ],

      prod: ["https://account.business.nj.gov/loading"],

      staging: [
        "https://staging.account.business.nj.gov/",
        "https://staging.account.business.nj.gov/loading",
      ],
    };

    const callbackUrls = workspaceToCognitoClientUrlMap[props.stage];

    const cognitoSloRedirect =
      props.stage === PROD_STAGE
        ? "https://my.nj.gov/idp/profile/SAML2/Redirect/SLO"
        : "https://myt1.nj.gov/idp/profile/SAML2/POST/SLO";

    const cognitoSsoRedirect =
      props.stage === PROD_STAGE
        ? "https://my.nj.gov/idp/profile/SAML2/Redirect/SSO"
        : "https://myt1.nj.gov/idp/profile/SAML2/POST/SSO";

    const userPool = new cognito.CfnUserPool(this, "UserPool", {
      userPoolName: `${COGNITO_USERPOOL_NAME}-${props.stage}`,
      usernameAttributes: ["email"],
      autoVerifiedAttributes: ["email"],
      policies: {
        passwordPolicy: {
          minimumLength: 8,
          requireLowercase: false,
          requireNumbers: false,
          requireSymbols: false,
          requireUppercase: false,
          temporaryPasswordValidityDays: 7,
        },
      },

      adminCreateUserConfig: {
        allowAdminCreateUserOnly: false,
      },

      accountRecoverySetting: {
        recoveryMechanisms: [
          {
            name: "verified_email",
            priority: 1,
          },
        ],
      },

      emailConfiguration: {
        emailSendingAccount: "COGNITO_DEFAULT",
      },

      lambdaConfig: profileNJPreSignUpTrigger
        ? { preSignUp: profileNJPreSignUpTrigger.functionArn }
        : undefined,

      schema: [
        {
          attributeDataType: "String",
          developerOnlyAttribute: false,
          mutable: true,
          name: "email",
          required: true,
          stringAttributeConstraints: {
            maxLength: "2048",
            minLength: "0",
          },
        },
        {
          attributeDataType: "String",
          developerOnlyAttribute: false,
          mutable: true,
          name: "myNJUserKey",
          required: false,
          stringAttributeConstraints: {
            maxLength: "256",
            minLength: "1",
          },
        },
        {
          attributeDataType: "String",
          developerOnlyAttribute: false,
          mutable: true,
          name: "identityId",
          required: false,
          stringAttributeConstraints: {
            maxLength: "256",
            minLength: "1",
          },
        },
        ...(profileNJConfig
          ? [
              {
                attributeDataType: "String",
                developerOnlyAttribute: false,
                mutable: true,
                name: PROFILE_NJ_RESIDENT_ID_ATTRIBUTE_NAME,
                required: false,
                stringAttributeConstraints: {
                  maxLength: "256",
                  minLength: "1",
                },
              },
            ]
          : []),
      ],
    });
    userPool.applyRemovalPolicy(RemovalPolicy.RETAIN);
    if (profileNJPreSignUpTrigger) {
      new lambda.CfnPermission(this, "ProfileNJPreSignUpInvokePermission", {
        action: "lambda:InvokeFunction",
        functionName: profileNJPreSignUpTrigger.functionArn,
        principal: "cognito-idp.amazonaws.com",
        sourceArn: userPool.attrArn,
      });
    }
    const userpoolDomain = new cognito.CfnUserPoolDomain(this, "UserPoolDomain", {
      domain: domainName,
      userPoolId: userPool.ref,
    });

    userpoolDomain.applyRemovalPolicy(RemovalPolicy.RETAIN);

    const userPoolClient = new cognito.CfnUserPoolClient(this, "UserPoolClient", {
      clientName: COGNITO_USERPOOL_CLIENT_NAME,
      userPoolId: userPool.ref,
      callbackUrLs: callbackUrls,
      logoutUrLs: callbackUrls,
      idTokenValidity: 1,
      accessTokenValidity: 1,
      allowedOAuthFlows: ["code"],
      allowedOAuthFlowsUserPoolClient: true,
      supportedIdentityProviders: ["COGNITO"],
      explicitAuthFlows: ["ALLOW_CUSTOM_AUTH", "ALLOW_REFRESH_TOKEN_AUTH", "ALLOW_USER_SRP_AUTH"],
      allowedOAuthScopes: ["aws.cognito.signin.user.admin", "email", "openid", "profile"],
    });

    userPoolClient.applyRemovalPolicy(RemovalPolicy.RETAIN);
    const myNJidentityProvider = new cognito.CfnUserPoolIdentityProvider(
      this,
      "CognitoIdentityProvider",
      {
        userPoolId: userPool.ref,
        providerName: "myNJ",
        providerType: "SAML",
        providerDetails: {
          IDPSignout: "true",
          SLORedirectBindingURI: cognitoSloRedirect,
          SSORedirectBindingURI: cognitoSsoRedirect,
          MetadataFile: metadataXml,
        },
        idpIdentifiers: ["myNewJersey"],
        attributeMapping: {
          "custom:myNJUserKey": "urn:mynj:userKey",
          email: "Email",
        },
      },
    );

    myNJidentityProvider.applyRemovalPolicy(RemovalPolicy.RETAIN);

    const profileNJIdentityProvider = profileNJConfig
      ? new cognito.CfnUserPoolIdentityProvider(this, "ProfileNJIdentityProvider", {
          userPoolId: userPool.ref,
          providerName: PROFILE_NJ_PROVIDER_NAME,
          providerType: "OIDC",
          providerDetails: {
            client_id: profileNJConfig.client_id,
            client_secret: profileNJConfig.client_secret,
            oidc_issuer: profileNJConfig.issuer,
            authorize_scopes: "openid email profile",
            attributes_request_method: "GET",
          },
          attributeMapping: {
            email: "email",
            email_verified: "email_verified",
            [`custom:${PROFILE_NJ_RESIDENT_ID_ATTRIBUTE_NAME}`]: PROFILE_NJ_RESIDENT_ID_CLAIM,
          },
        })
      : undefined;
    profileNJIdentityProvider?.applyRemovalPolicy(RemovalPolicy.RETAIN);

    const userpoolWebClient = new cognito.CfnUserPoolClient(this, "UserPoolWebClient", {
      clientName: webClientName,
      userPoolId: userPool.ref,
      supportedIdentityProviders: [
        myNJidentityProvider.providerName,
        ...(profileNJIdentityProvider ? [profileNJIdentityProvider.providerName] : []),
      ],
      callbackUrLs: callbackUrls,
      logoutUrLs: callbackUrls,
      allowedOAuthFlowsUserPoolClient: true,
      idTokenValidity: 1,
      accessTokenValidity: 1,
      allowedOAuthFlows: ["code", "implicit"],
      allowedOAuthScopes: ["aws.cognito.signin.user.admin", "email", "openid", "profile"],
      explicitAuthFlows: ["ALLOW_CUSTOM_AUTH", "ALLOW_REFRESH_TOKEN_AUTH", "ALLOW_USER_SRP_AUTH"],
      tokenValidityUnits: {
        accessToken: "days",
        idToken: "days",
        refreshToken: "days",
      },
    });

    userpoolWebClient.applyRemovalPolicy(RemovalPolicy.RETAIN);
    if (profileNJIdentityProvider) {
      userpoolWebClient.addResourceDependency(profileNJIdentityProvider);
    }

    const identityPool = new cognito.CfnIdentityPool(this, "IdentityPool", {
      identityPoolName: `${COGNITO_USERPOOL_NAME}-${props.stage}`,
      allowUnauthenticatedIdentities: false,
      allowClassicFlow: false,
      cognitoIdentityProviders: [
        {
          clientId: userpoolWebClient.ref,
          providerName: userPool.attrProviderName,
          serverSideTokenCheck: false,
        },
      ],
    });

    identityPool.applyRemovalPolicy(RemovalPolicy.RETAIN);
    const identityPoolAttachment = new cognito.CfnIdentityPoolRoleAttachment(
      this,
      "IdentityPoolRoleAttachment",
      {
        identityPoolId: identityPool.ref,
        roles: {
          authenticated: props.authRoleArn,
          unauthenticated: props.unAuthRoleArn,
        },
      },
    );
    identityPoolAttachment.applyRemovalPolicy(RemovalPolicy.RETAIN);
  }
}
