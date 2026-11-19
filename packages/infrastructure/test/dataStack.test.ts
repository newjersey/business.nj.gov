import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { DataStack, type DataStackProps } from "../lib/dataStack";

describe("DataStack", () => {
  let app: App;

  const defaultProps: DataStackProps = {
    stage: "local",
  };

  beforeEach(() => {
    app = new App();
  });

  test("creates Users, Businesses, and Messages tables in local stage", () => {
    expect(() => {
      const stack = new DataStack(app, "TestDataStackLocal", defaultProps);
      const template = Template.fromStack(stack);
      template.hasResourceProperties("AWS::DynamoDB::Table", {
        TableName: "users-table-local",
        BillingMode: "PAY_PER_REQUEST",
        KeySchema: Match.arrayWith([{ AttributeName: "userId", KeyType: "HASH" }]),
        AttributeDefinitions: Match.arrayWith([
          { AttributeName: "userId", AttributeType: "S" },
          { AttributeName: "email", AttributeType: "S" },
        ]),
        Tags: Match.arrayWith([{ Key: "STAGE", Value: "local" }]),
      });

      template.hasResourceProperties("AWS::DynamoDB::Table", {
        TableName: "businesses-table-local",
        BillingMode: "PAY_PER_REQUEST",
        KeySchema: Match.arrayWith([{ AttributeName: "businessId", KeyType: "HASH" }]),
        AttributeDefinitions: Match.arrayWith([
          { AttributeName: "businessId", AttributeType: "S" },
          { AttributeName: "businessName", AttributeType: "S" },
          { AttributeName: "naicsCode", AttributeType: "S" },
          { AttributeName: "industry", AttributeType: "S" },
          { AttributeName: "hashedTaxId", AttributeType: "S" },
          { AttributeName: "businessNamePartition", AttributeType: "S" },
        ]),
        Tags: Match.arrayWith([{ Key: "STAGE", Value: "local" }]),
      });

      template.hasResourceProperties("AWS::DynamoDB::Table", {
        GlobalSecondaryIndexes: Match.arrayWith([
          Match.objectLike({
            IndexName: "BusinessName",
            KeySchema: Match.arrayWith([{ AttributeName: "businessName", KeyType: "HASH" }]),
          }),
        ]),
      });
      template.hasResourceProperties("AWS::DynamoDB::Table", {
        GlobalSecondaryIndexes: Match.arrayWith([
          Match.objectLike({
            IndexName: "BusinessName",
            KeySchema: Match.arrayWith([{ AttributeName: "businessName", KeyType: "HASH" }]),
          }),
        ]),
      });
      template.hasResourceProperties("AWS::DynamoDB::Table", {
        GlobalSecondaryIndexes: Match.arrayWith([
          Match.objectLike({
            IndexName: "NaicsCode",
            KeySchema: Match.arrayWith([{ AttributeName: "naicsCode", KeyType: "HASH" }]),
          }),
        ]),
      });
      template.hasResourceProperties("AWS::DynamoDB::Table", {
        GlobalSecondaryIndexes: Match.arrayWith([
          Match.objectLike({
            IndexName: "BusinessNameWithSortKey",
            KeySchema: Match.arrayWith([
              { AttributeName: "businessNamePartition", KeyType: "HASH" },
            ]),
          }),
        ]),
      });
      template.hasResourceProperties("AWS::DynamoDB::Table", {
        GlobalSecondaryIndexes: Match.arrayWith([
          Match.objectLike({
            IndexName: "HashedTaxId",
            KeySchema: Match.arrayWith([{ AttributeName: "hashedTaxId", KeyType: "HASH" }]),
          }),
        ]),
      });
      template.hasResourceProperties("AWS::DynamoDB::Table", {
        GlobalSecondaryIndexes: Match.arrayWith([
          Match.objectLike({
            IndexName: "Industry",
            KeySchema: Match.arrayWith([{ AttributeName: "industry", KeyType: "HASH" }]),
          }),
        ]),
      });

      template.hasResourceProperties("AWS::DynamoDB::Table", {
        TableName: "messages-table-local",
        BillingMode: "PAY_PER_REQUEST",
        KeySchema: Match.arrayWith([{ AttributeName: "taskId", KeyType: "HASH" }]),
        AttributeDefinitions: Match.arrayWith([
          { AttributeName: "taskId", AttributeType: "S" },
          { AttributeName: "dueAt", AttributeType: "S" },
        ]),
        Tags: Match.arrayWith([{ Key: "STAGE", Value: "local" }]),
      });
    }).not.toThrow();
  });

  test("validates that DynamoDB tables are managed by CDK", () => {
    expect(() => {
      process.env.CI = "true";
      const stack = new DataStack(app, "TestDataStackDev", {
        stage: "dev",
      });
      const template = Template.fromStack(stack);

      template.resourceCountIs("AWS::DynamoDB::Table", 4);

      template.hasResourceProperties("AWS::DynamoDB::Table", {
        TableName: "users-table-dev",
        BillingMode: "PAY_PER_REQUEST",
        KeySchema: Match.arrayWith([{ AttributeName: "userId", KeyType: "HASH" }]),
        AttributeDefinitions: Match.arrayWith([
          { AttributeName: "userId", AttributeType: "S" },
          { AttributeName: "email", AttributeType: "S" },
        ]),
        Tags: Match.arrayWith([{ Key: "STAGE", Value: "dev" }]),
      });

      template.hasResourceProperties("AWS::DynamoDB::Table", {
        TableName: "businesses-table-dev",
        BillingMode: "PAY_PER_REQUEST",
        KeySchema: Match.arrayWith([{ AttributeName: "businessId", KeyType: "HASH" }]),
        AttributeDefinitions: Match.arrayWith([
          { AttributeName: "businessId", AttributeType: "S" },
          { AttributeName: "businessName", AttributeType: "S" },
          { AttributeName: "naicsCode", AttributeType: "S" },
          { AttributeName: "industry", AttributeType: "S" },
          { AttributeName: "hashedTaxId", AttributeType: "S" },
          { AttributeName: "businessNamePartition", AttributeType: "S" },
        ]),
        Tags: Match.arrayWith([{ Key: "STAGE", Value: "dev" }]),
      });

      template.hasResourceProperties("AWS::DynamoDB::Table", {
        TableName: "messages-table-dev",
        BillingMode: "PAY_PER_REQUEST",
        KeySchema: Match.arrayWith([{ AttributeName: "taskId", KeyType: "HASH" }]),
        AttributeDefinitions: Match.arrayWith([
          { AttributeName: "taskId", AttributeType: "S" },
          { AttributeName: "dueAt", AttributeType: "S" },
        ]),
        Tags: Match.arrayWith([{ Key: "STAGE", Value: "dev" }]),
      });
    }).not.toThrow();
  });

  test("creates the ProfileNJ identity binding table in a ProfileNJ stage", () => {
    const stack = new DataStack(app, "TestDataStackBindingsDev", { stage: "dev" });
    const template = Template.fromStack(stack);

    expect(() =>
      template.hasResource("AWS::DynamoDB::Table", {
        Properties: Match.objectLike({
          TableName: "profile-nj-identity-bindings-table-dev",
          BillingMode: "PAY_PER_REQUEST",
          KeySchema: [{ AttributeName: "cognitoUsername", KeyType: "HASH" }],
          AttributeDefinitions: [{ AttributeName: "cognitoUsername", AttributeType: "S" }],
        }),
        DeletionPolicy: "Retain",
        UpdateReplacePolicy: "Retain",
      }),
    ).not.toThrow();
  });

  test.each(["prod", "staging", "local"])(
    "has no ProfileNJ identity binding table in a non-ProfileNJ stage (%s)",
    (stage) => {
      const stack = new DataStack(app, `TestDataStackBindings-${stage}`, { stage });
      const template = Template.fromStack(stack);

      template.resourcePropertiesCountIs(
        "AWS::DynamoDB::Table",
        { TableName: `profile-nj-identity-bindings-table-${stage}` },
        0,
      );
      template.resourceCountIs("AWS::DynamoDB::Table", 3);
    },
  );
});
