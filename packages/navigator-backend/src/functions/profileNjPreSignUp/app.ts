import { createDynamoDbClient } from "@db/config/dynamoDbConfig";
import { DynamoProfileNJIdentityBindingClient } from "@db/DynamoProfileNjIdentityBindingClient";
import type { ProfileNJIdentityBindingClient } from "@domain/types";
import {
  DYNAMO_OFFLINE_PORT,
  IS_DOCKER,
  PROFILE_NJ_IDENTITY_BINDINGS_TABLE,
} from "@functions/config";
import { ConsoleLogWriter, type LogWriterType } from "@libs/logWriter";
import { PROFILE_NJ_PROVIDER_NAME, PROFILE_NJ_RESIDENT_ID_ATTRIBUTE } from "@shared/signedInUser";

// The subset of Cognito's pre sign-up event this trigger reads. @types/aws-lambda isn't a dependency.
export interface PreSignUpEvent {
  readonly triggerSource: string;
  readonly userName: string;
  readonly request: { readonly userAttributes: Readonly<Record<string, string | undefined>> };
}

const isProfileNJFirstSignIn = (event: PreSignUpEvent): boolean =>
  event.triggerSource === "PreSignUp_ExternalProvider" &&
  typeof event.userName === "string" &&
  event.userName.startsWith(`${PROFILE_NJ_PROVIDER_NAME}_`);

// Runs before Cognito creates a federated user, so the resident ID here came straight from
// ProfileNJ's ID token and the user can't have changed it yet. Throwing aborts the sign-up.
export const bindResidentIdOnFirstSignIn = async (
  event: PreSignUpEvent,
  bindingClient: ProfileNJIdentityBindingClient,
  logger: LogWriterType,
): Promise<PreSignUpEvent> => {
  if (!isProfileNJFirstSignIn(event)) {
    return event;
  }
  const residentId = event.request?.userAttributes?.[PROFILE_NJ_RESIDENT_ID_ATTRIBUTE];
  if (typeof residentId !== "string" || residentId === "") {
    logger.LogError("ProfileNJ pre sign-up - event has no resident ID; aborting sign-up");
    throw new Error(`ProfileNJ sign-up is missing ${PROFILE_NJ_RESIDENT_ID_ATTRIBUTE}`);
  }
  try {
    await bindingClient.bind(event.userName, residentId);
  } catch (error) {
    logger.LogError("ProfileNJ pre sign-up - failed to bind resident ID; aborting sign-up", {
      errorName: error instanceof Error ? error.name : typeof error,
    });
    throw error;
  }
  return event;
};

export const handler = (event: PreSignUpEvent): Promise<PreSignUpEvent> => {
  const bindingClient = DynamoProfileNJIdentityBindingClient(
    createDynamoDbClient(IS_DOCKER, DYNAMO_OFFLINE_PORT),
    PROFILE_NJ_IDENTITY_BINDINGS_TABLE,
  );
  return bindResidentIdOnFirstSignIn(event, bindingClient, ConsoleLogWriter);
};
