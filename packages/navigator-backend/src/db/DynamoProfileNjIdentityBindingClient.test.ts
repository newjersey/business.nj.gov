import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { dynamoDbTranslateConfig } from "@db/config/dynamoDbConfig";
import { DynamoProfileNJIdentityBindingClient } from "@db/DynamoProfileNjIdentityBindingClient";
import { ProfileNJBindingConflictError, type ProfileNJIdentityBindingClient } from "@domain/types";
import { randomInt } from "@shared/intHelpers";

// references jest-dynalite-config values
const tableName = "profile-nj-identity-bindings-table-test";

describe("DynamoProfileNJIdentityBindingClient", () => {
  const config = {
    endpoint: process.env.MOCK_DYNAMODB_ENDPOINT,
    sslEnabled: false,
    region: "local",
  };

  let bindingClient: ProfileNJIdentityBindingClient;
  let cognitoUsername: string;

  beforeEach(() => {
    const db = DynamoDBDocumentClient.from(new DynamoDBClient(config), dynamoDbTranslateConfig);
    bindingClient = DynamoProfileNJIdentityBindingClient(db, tableName);
    cognitoUsername = `ProfileNJ_auth0|${randomInt()}`;
  });

  it("finds nothing for an unbound username", async () => {
    expect(await bindingClient.findResidentId(cognitoUsername)).toBeUndefined();
  });

  it("binds a username and finds its resident ID", async () => {
    await bindingClient.bind(cognitoUsername, "r-1");

    expect(await bindingClient.findResidentId(cognitoUsername)).toEqual("r-1");
  });

  it("treats binding the same resident ID again as success", async () => {
    await bindingClient.bind(cognitoUsername, "r-1");

    await expect(bindingClient.bind(cognitoUsername, "r-1")).resolves.toBeUndefined();
    expect(await bindingClient.findResidentId(cognitoUsername)).toEqual("r-1");
  });

  it("refuses to re-point an existing binding", async () => {
    await bindingClient.bind(cognitoUsername, "r-1");

    await expect(bindingClient.bind(cognitoUsername, "r-2")).rejects.toBeInstanceOf(
      ProfileNJBindingConflictError,
    );
    expect(await bindingClient.findResidentId(cognitoUsername)).toEqual("r-1");
  });
});
