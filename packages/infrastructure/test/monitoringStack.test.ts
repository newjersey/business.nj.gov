import { App } from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { HEALTH_CHECK_ENDPOINTS } from "../lib/constants";
import { MonitoringStack } from "../lib/monitoringStack";

const findAlarm = (template: Template, alarmName: string) => {
  const alarms = template.findResources("AWS::CloudWatch::Alarm", {
    Properties: { AlarmName: alarmName },
  });
  return Object.values(alarms)[0]?.Properties;
};

describe("MonitoringStack migration alarm", () => {
  it("uses native Lambda errors and notifies operators and the kill switch", () => {
    const app = new App();
    const stack = new MonitoringStack(app, "TestMonitoringStack", { stage: "local" });
    const alarms = Template.fromStack(stack).findResources("AWS::CloudWatch::Alarm", {
      Properties: {
        AlarmName: "bfs-migrate-userVersions-failures-local",
      },
    });
    const alarm = Object.values(alarms)[0].Properties;

    expect(alarm).toMatchObject({
      Namespace: "AWS/Lambda",
      MetricName: "Errors",
      Statistic: "Sum",
      Threshold: 1,
      EvaluationPeriods: 1,
      ComparisonOperator: "GreaterThanOrEqualToThreshold",
      Dimensions: [
        {
          Name: "FunctionName",
          Value: "businessnjgov-api-v2-local-migrateUsersVersion",
        },
      ],
    });
    expect(alarm.AlarmActions).toEqual(
      expect.arrayContaining([
        {
          Ref: expect.stringContaining("MigrateUserVersionErrorTopic"),
        },
        {
          Ref: expect.stringContaining("migrationLambdaTopic"),
        },
      ]),
    );
  });

  it("alerts operators without activating the kill switch when a user is quarantined", () => {
    const app = new App();
    const stack = new MonitoringStack(app, "TestMonitoringStack", { stage: "local" });
    const template = Template.fromStack(stack);
    const metricFilters = template.findResources("AWS::Logs::MetricFilter", {
      Properties: {
        FilterName: "quarantinedMigrationCount-local",
        LogGroupName: "/aws/lambda/businessnjgov-api-v2-local-migrateUsersVersion",
      },
    });
    const metricFilter = Object.values(metricFilters)[0].Properties;
    const alarms = template.findResources("AWS::CloudWatch::Alarm", {
      Properties: {
        AlarmName: "local-bfs-navigator-quarantined-migration-users",
      },
    });
    const alarm = Object.values(alarms)[0].Properties;

    expect(metricFilter).toMatchObject({
      FilterPattern: '"Quarantined scheduled migration"',
      MetricTransformations: [
        {
          DefaultValue: 0,
          MetricName: "quarantinedMigrationCount-local",
          MetricNamespace: "BFS/Navigator",
          MetricValue: "1",
        },
      ],
    });
    expect(alarm).toMatchObject({
      Namespace: "BFS/Navigator",
      MetricName: "quarantinedMigrationCount-local",
      Statistic: "Sum",
      Period: 120,
      Threshold: 1,
      EvaluationPeriods: 1,
      DatapointsToAlarm: 1,
      ComparisonOperator: "GreaterThanOrEqualToThreshold",
      TreatMissingData: "notBreaching",
    });
    expect(alarm.AlarmActions).toEqual([
      {
        Ref: expect.stringContaining("MigrateUserVersionErrorTopic"),
      },
    ]);
  });

  it("alerts on sustained write throttling across Navigator tables", () => {
    const app = new App();
    const stack = new MonitoringStack(app, "TestMonitoringStack", { stage: "local" });
    const alarms = Template.fromStack(stack).findResources("AWS::CloudWatch::Alarm", {
      Properties: {
        AlarmName: "local-bfs-navigator-dynamodb-write-throttles",
      },
    });
    const alarm = Object.values(alarms)[0].Properties;

    expect(alarm).toMatchObject({
      Threshold: 5,
      EvaluationPeriods: 1,
      DatapointsToAlarm: 1,
      ComparisonOperator: "GreaterThanOrEqualToThreshold",
      TreatMissingData: "notBreaching",
      Metrics: expect.arrayContaining([
        expect.objectContaining({
          Expression: "users + businesses",
          Label: "DynamoDB write throttle events",
          ReturnData: true,
        }),
        expect.objectContaining({
          Id: "users",
          MetricStat: {
            Metric: {
              Namespace: "AWS/DynamoDB",
              MetricName: "WriteThrottleEvents",
              Dimensions: [{ Name: "TableName", Value: "users-table-local" }],
            },
            Period: 300,
            Stat: "Sum",
          },
          ReturnData: false,
        }),
        expect.objectContaining({
          Id: "businesses",
          MetricStat: {
            Metric: {
              Namespace: "AWS/DynamoDB",
              MetricName: "WriteThrottleEvents",
              Dimensions: [{ Name: "TableName", Value: "businesses-table-local" }],
            },
            Period: 300,
            Stat: "Sum",
          },
          ReturnData: false,
        }),
      ]),
    });
    expect(alarm.AlarmActions).toEqual([
      {
        Ref: expect.stringContaining("NavigatorApiErrorTopic"),
      },
    ]);
  });
});

describe("MonitoringStack health check alarms", () => {
  it.each(Object.keys(HEALTH_CHECK_ENDPOINTS))(
    "alarms when %s fails two consecutive half-hourly runs",
    (key) => {
      const stack = new MonitoringStack(new App(), "TestMonitoringStack", { stage: "dev" });
      const alarm = findAlarm(
        Template.fromStack(stack),
        `dev-bfs-navigator-healthcheck-${key}-alarm`,
      );

      expect(alarm).toMatchObject({
        MetricName: "HealthCheckError",
        Statistic: "Sum",
        Period: 1800,
        EvaluationPeriods: 2,
        DatapointsToAlarm: 2,
        Threshold: 1,
        TreatMissingData: "ignore",
      });
    },
  );
});

describe("MonitoringStack prod alerts", () => {
  const PROD_ALERTS_TOPIC = { Ref: expect.stringContaining("ProdAlertsTopic") };
  const originalEnvironment = { ...process.env };

  const createProdTemplate = (): Template => {
    const stack = new MonitoringStack(new App(), "TestMonitoringStack", {
      stage: "prod",
      env: { account: "123456789012", region: "us-east-1" },
    });
    return Template.fromStack(stack);
  };

  beforeEach(() => {
    process.env.SLACK_WORKSPACE_ID = "TTESTWORKSPACE";
    process.env.SLACK_PROD_ALERTS_CHANNEL_ID = "CTESTCHANNEL";
  });

  afterEach(() => {
    process.env = { ...originalEnvironment };
  });

  it("routes the prod and static-site alert topics to the prod Slack channel", () => {
    const configurations = Object.values(
      createProdTemplate().findResources("AWS::Chatbot::SlackChannelConfiguration"),
    );

    expect(configurations).toHaveLength(1);
    expect(configurations[0].Properties).toMatchObject({
      ConfigurationName: "bizx-alerts-prod",
      SlackWorkspaceId: "TTESTWORKSPACE",
      SlackChannelId: "CTESTCHANNEL",
      SnsTopicArns: [
        PROD_ALERTS_TOPIC,
        {
          "Fn::Join": [
            "",
            [
              "arn:",
              { Ref: "AWS::Partition" },
              ":sns:us-east-1:123456789012:bfs-static-site-errors-prod",
            ],
          ],
        },
      ],
    });
  });

  it("limits what the Slack channel can do in AWS to reading CloudWatch metrics and alarms", () => {
    const template = createProdTemplate();
    const configuration = Object.values(
      template.findResources("AWS::Chatbot::SlackChannelConfiguration"),
    )[0]?.Properties;
    const actions = Object.values(template.findResources("AWS::IAM::Policy")).flatMap((policy) =>
      policy.Properties.PolicyDocument.Statement.flatMap(
        (statement: { Action: string | string[] }) => statement.Action,
      ),
    );

    expect(configuration.GuardrailPolicies).toEqual([
      {
        "Fn::Join": [
          "",
          ["arn:", { Ref: "AWS::Partition" }, ":iam::aws:policy/CloudWatchReadOnlyAccess"],
        ],
      },
    ]);
    expect(actions).toEqual(["cloudwatch:Describe*", "cloudwatch:Get*", "cloudwatch:List*"]);
  });

  it.each(["SLACK_WORKSPACE_ID", "SLACK_PROD_ALERTS_CHANNEL_ID"])(
    "refuses to deploy prod without %s",
    (name) => {
      delete process.env[name];

      expect(createProdTemplate).toThrow(`Missing required env var: ${name}`);
    },
  );

  it("sends health check failures to both the existing topic and the prod alerts topic", () => {
    const alarm = findAlarm(createProdTemplate(), "prod-bfs-navigator-healthcheck-self-alarm");
    const topics = [{ Ref: expect.stringContaining("HealthCheckErrorTopic") }, PROD_ALERTS_TOPIC];

    expect(alarm.AlarmActions).toEqual(topics);
    expect(alarm.OKActions).toEqual(topics);
  });

  it("sends myNJ sign-up failures to both the existing topic and the prod alerts topic", () => {
    const alarm = findAlarm(createProdTemplate(), "myNJSelfRegLoginErrors-prod");
    const topics = [{ Ref: expect.stringContaining("MynjSelfRegTopic") }, PROD_ALERTS_TOPIC];

    expect(alarm.AlarmActions).toEqual(topics);
    expect(alarm.OKActions).toEqual(topics);
  });

  it("alarms when health checks stop reporting for two scheduled hours", () => {
    const alarm = findAlarm(createProdTemplate(), "prod-bfs-navigator-healthcheck-not-reporting");

    expect(alarm).toMatchObject({
      Threshold: 1,
      ComparisonOperator: "LessThanThreshold",
      EvaluationPeriods: 2,
      DatapointsToAlarm: 2,
      TreatMissingData: "ignore",
      Metrics: expect.arrayContaining([
        expect.objectContaining({
          Expression: "IF(HOUR(runs) >= 12 AND HOUR(runs) <= 20, FILL(runs, 0))",
        }),
        expect.objectContaining({
          Id: "runs",
          MetricStat: {
            Metric: {
              Namespace: "BFS/Navigator",
              MetricName: "HealthCheckError",
              Dimensions: [
                { Name: "Endpoint", Value: "self" },
                { Name: "Stage", Value: "prod" },
              ],
            },
            Period: 3600,
            Stat: "SampleCount",
          },
        }),
      ]),
    });
    expect(alarm.AlarmActions).toEqual([PROD_ALERTS_TOPIC]);
  });

  it("alarms on a burst of API timeouts and crashes", () => {
    const alarm = findAlarm(createProdTemplate(), "prod-bfs-navigator-api-failures");

    expect(alarm).toMatchObject({
      Namespace: "AWS/Lambda",
      MetricName: "Errors",
      Dimensions: [{ Name: "FunctionName", Value: "businessnjgov-api-v2-prod-express" }],
      Statistic: "Sum",
      Period: 300,
      Threshold: 5,
      ComparisonOperator: "GreaterThanOrEqualToThreshold",
      AlarmActions: [PROD_ALERTS_TOPIC],
    });
  });

  it("alarms on a burst of 5xx responses from the My Account load balancer", () => {
    const alarm = findAlarm(createProdTemplate(), "prod-bfs-navigator-load-balancer-5xx");

    expect(alarm).toMatchObject({
      Namespace: "AWS/ApplicationELB",
      MetricName: "HTTPCode_ELB_5XX_Count",
      Dimensions: [{ Name: "LoadBalancer", Value: "app/bfs-navigator-lb/003bae684cddb96d" }],
      Statistic: "Sum",
      Period: 300,
      Threshold: 10,
      ComparisonOperator: "GreaterThanOrEqualToThreshold",
      AlarmActions: [PROD_ALERTS_TOPIC],
    });
  });

  it("alarms on repeated NICUSA name search failures, ignoring names people typed", () => {
    const template = createProdTemplate();
    const filters = Object.values(template.findResources("AWS::Logs::MetricFilter"))
      .map((filter) => filter.Properties)
      .filter(
        (filter) => filter.MetricTransformations[0].MetricName === "BusinessNameSearchFailureCount",
      );

    expect(filters.map((filter) => filter.FilterPattern)).toEqual([
      '"Business Name Search - NICUSA" "-Error" -"Request Sent"',
      '"Business Name Search - NICUSA" "system error" -"Request Sent"',
    ]);
    expect(findAlarm(template, "prod-bfs-navigator-business-name-search-failures")).toMatchObject({
      Namespace: "BFS/Navigator",
      MetricName: "BusinessNameSearchFailureCount",
      Statistic: "Sum",
      Period: 900,
      Threshold: 5,
      ComparisonOperator: "GreaterThanOrEqualToThreshold",
      AlarmActions: [PROD_ALERTS_TOPIC],
    });
  });

  it("creates no prod alert resources in other stages", () => {
    const stack = new MonitoringStack(new App(), "TestMonitoringStack", { stage: "staging" });
    const template = Template.fromStack(stack);

    expect(template.findResources("AWS::Chatbot::SlackChannelConfiguration")).toEqual({});
    expect(JSON.stringify(template.toJSON())).not.toContain("ProdAlerts");
  });
});
