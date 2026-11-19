import { ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import { type DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { ProfileNJBindingConflictError, type ProfileNJIdentityBindingClient } from "@domain/types";

export const DynamoProfileNJIdentityBindingClient = (
  db: DynamoDBDocumentClient,
  tableName: string,
): ProfileNJIdentityBindingClient => {
  // Consistent reads, because the first API call can closely follow the trigger's write.
  const findResidentId = async (cognitoUsername: string): Promise<string | undefined> => {
    const result = await db.send(
      new GetCommand({ TableName: tableName, Key: { cognitoUsername }, ConsistentRead: true }),
    );
    const residentId = result.Item?.residentId;
    return typeof residentId === "string" ? residentId : undefined;
  };

  // Create-only, so a later sign-up can never re-point an existing binding. A repeat with the
  // same resident ID succeeds, because Cognito retries the trigger after a timeout.
  const bind = async (cognitoUsername: string, residentId: string): Promise<void> => {
    try {
      await db.send(
        new PutCommand({
          TableName: tableName,
          Item: { cognitoUsername, residentId },
          ConditionExpression: "attribute_not_exists(cognitoUsername)",
        }),
      );
      return;
    } catch (error) {
      if (!(error instanceof ConditionalCheckFailedException)) {
        throw error;
      }
    }
    if ((await findResidentId(cognitoUsername)) !== residentId) {
      throw new ProfileNJBindingConflictError();
    }
  };

  return { findResidentId, bind };
};
