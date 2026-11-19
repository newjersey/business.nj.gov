import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { dynamoDbTranslateConfig } from "@db/config/dynamoDbConfig";
import { DynamoProfileNJIdentityBindingClient } from "@db/DynamoProfileNjIdentityBindingClient";
import { ProfileNJBindingConflictError, type ProfileNJIdentityBindingClient } from "@domain/types";
import {
  bindResidentIdOnFirstSignIn,
  type PreSignUpEvent,
} from "@functions/profileNjPreSignUp/app";
import { DummyLogWriter } from "@libs/logWriter";
import { randomInt } from "@shared/intHelpers";

// references jest-dynalite-config values
const tableName = "profile-nj-identity-bindings-table-test";

const createEvent = (overrides: Partial<PreSignUpEvent>): PreSignUpEvent => ({
  triggerSource: "PreSignUp_ExternalProvider",
  userName: `ProfileNJ_auth0|${randomInt()}`,
  request: { userAttributes: { "custom:profileNJResidentId": "r-1" } },
  ...overrides,
});

describe("bindResidentIdOnFirstSignIn", () => {
  const config = {
    endpoint: process.env.MOCK_DYNAMODB_ENDPOINT,
    sslEnabled: false,
    region: "local",
  };

  let bindingClient: ProfileNJIdentityBindingClient;

  beforeEach(() => {
    const db = DynamoDBDocumentClient.from(new DynamoDBClient(config), dynamoDbTranslateConfig);
    bindingClient = DynamoProfileNJIdentityBindingClient(db, tableName);
  });

  const bind = (event: PreSignUpEvent): Promise<PreSignUpEvent> =>
    bindResidentIdOnFirstSignIn(event, bindingClient, DummyLogWriter);

  it("binds the resident ID on a ProfileNJ first sign-in", async () => {
    const event = createEvent({});

    expect(await bind(event)).toEqual(event);
    expect(await bindingClient.findResidentId(event.userName)).toEqual("r-1");
  });

  it("fails sign-in when a ProfileNJ event has no resident ID", async () => {
    const event = createEvent({ request: { userAttributes: {} } });

    await expect(bind(event)).rejects.toThrow();
    expect(await bindingClient.findResidentId(event.userName)).toBeUndefined();
  });

  it("succeeds when Cognito retries with the same resident ID", async () => {
    const event = createEvent({});
    await bind(event);

    expect(await bind(event)).toEqual(event);
    expect(await bindingClient.findResidentId(event.userName)).toEqual("r-1");
  });

  it("fails sign-in when the username is bound to a different resident ID", async () => {
    const event = createEvent({});
    await bind(event);
    const repointed = createEvent({
      userName: event.userName,
      request: { userAttributes: { "custom:profileNJResidentId": "r-2" } },
    });

    await expect(bind(repointed)).rejects.toBeInstanceOf(ProfileNJBindingConflictError);
    expect(await bindingClient.findResidentId(event.userName)).toEqual("r-1");
  });

  it("ignores myNJ sign-ups", async () => {
    const event = createEvent({ userName: `myNJ_${randomInt()}` });

    expect(await bind(event)).toEqual(event);
    expect(await bindingClient.findResidentId(event.userName)).toBeUndefined();
  });

  it("ignores native sign-ups", async () => {
    const event = createEvent({ triggerSource: "PreSignUp_SignUp" });

    expect(await bind(event)).toEqual(event);
    expect(await bindingClient.findResidentId(event.userName)).toBeUndefined();
  });
});
