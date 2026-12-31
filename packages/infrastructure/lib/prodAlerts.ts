import { ArnFormat, Duration, RemovalPolicy, Stack } from "aws-cdk-lib";
import * as chatbot from "aws-cdk-lib/aws-chatbot";
import * as cloudwatch from "aws-cdk-lib/aws-cloudwatch";
import * as cloudwatchActions from "aws-cdk-lib/aws-cloudwatch-actions";
import * as iam from "aws-cdk-lib/aws-iam";
import * as logs from "aws-cdk-lib/aws-logs";
import * as sns from "aws-cdk-lib/aws-sns";
import type { Construct } from "constructs";
import {
  HEALTH_CHECK_ENDPOINTS,
  NAVIGATOR_LOAD_BALANCER_FULL_NAME,
  PROD_ALERTS_SLACK_CHANNEL_NAME,
  PROD_STAGE,
  STATIC_SITE_SERVICE_BASE_NAME,
} from "./constants";
import { requireEnvVar } from "./stackUtils";

export interface CreateProdAlertsProps {
  readonly scope: Construct;
  readonly apiLogGroup: logs.ILogGroup;
  /** Alarms that already notify their own topics and should also reach the prod Slack channel. */
  readonly existingAlarms: readonly cloudwatch.Alarm[];
}

const ALARM_PREFIX = `${PROD_STAGE}-bfs-navigator`;

const createHealthCheckNotReportingAlarm = (scope: Construct): cloudwatch.Alarm => {
  return new cloudwatch.Alarm(scope, "HealthCheckNotReportingAlarm", {
    alarmName: `${ALARM_PREFIX}-healthcheck-not-reporting`,
    alarmDescription:
      "Health checks have not reported for two scheduled hours, so dependency outages would go unnoticed.",
    metric: new cloudwatch.MathExpression({
      // The health check schedule in lambdaStack.ts only runs from 12:00 to 20:30 UTC. Outside those
      // hours this returns no data, so the alarm keeps its last state overnight.
      expression: "IF(HOUR(runs) >= 12 AND HOUR(runs) <= 20, FILL(runs, 0))",
      label: "Health check runs",
      period: Duration.hours(1),
      usingMetrics: {
        runs: new cloudwatch.Metric({
          namespace: "BFS/Navigator",
          metricName: "HealthCheckError",
          statistic: "SampleCount",
          dimensionsMap: { Stage: PROD_STAGE, Endpoint: HEALTH_CHECK_ENDPOINTS.self },
        }),
      },
    }),
    threshold: 1,
    evaluationPeriods: 2,
    datapointsToAlarm: 2,
    comparisonOperator: cloudwatch.ComparisonOperator.LESS_THAN_THRESHOLD,
    treatMissingData: cloudwatch.TreatMissingData.IGNORE,
  });
};

const createApiFailureAlarm = (scope: Construct): cloudwatch.Alarm => {
  return new cloudwatch.Alarm(scope, "ApiFailureAlarm", {
    alarmName: `${ALARM_PREFIX}-api-failures`,
    alarmDescription: "At least 5 API requests timed out or crashed within 5 minutes.",
    metric: new cloudwatch.Metric({
      namespace: "AWS/Lambda",
      metricName: "Errors",
      statistic: "Sum",
      period: Duration.minutes(5),
      dimensionsMap: { FunctionName: `businessnjgov-api-v2-${PROD_STAGE}-express` },
    }),
    threshold: 5,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
    treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
  });
};

const createLoadBalancerAlarm = (scope: Construct): cloudwatch.Alarm => {
  return new cloudwatch.Alarm(scope, "LoadBalancer5xxAlarm", {
    alarmName: `${ALARM_PREFIX}-load-balancer-5xx`,
    alarmDescription:
      "The My Account load balancer returned at least 10 5xx responses of its own within 5 minutes.",
    metric: new cloudwatch.Metric({
      namespace: "AWS/ApplicationELB",
      metricName: "HTTPCode_ELB_5XX_Count",
      statistic: "Sum",
      period: Duration.minutes(5),
      dimensionsMap: { LoadBalancer: NAVIGATOR_LOAD_BALANCER_FULL_NAME },
    }),
    threshold: 10,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
    treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
  });
};

const createBusinessNameSearchAlarm = (
  scope: Construct,
  apiLogGroup: logs.ILogGroup,
): cloudwatch.Alarm => {
  const metricNamespace = "BFS/Navigator";
  const metricName = "BusinessNameSearchFailureCount";
  // NICUSA reports some of its own outages as a 200 response whose reason is "system error".
  // In a filter pattern, "-Error" in quotes matches that literal text from the log line, while a
  // minus sign before the quotes excludes lines. "Request Sent" lines are excluded because they
  // contain the name someone typed, which could match either pattern.
  const failurePatterns = {
    RequestError: '"Business Name Search - NICUSA" "-Error" -"Request Sent"',
    SystemError: '"Business Name Search - NICUSA" "system error" -"Request Sent"',
  };

  for (const [failure, pattern] of Object.entries(failurePatterns)) {
    new logs.MetricFilter(scope, `BusinessNameSearch${failure}MetricFilter`, {
      logGroup: apiLogGroup,
      filterName: `businessNameSearch${failure}-${PROD_STAGE}`,
      filterPattern: logs.FilterPattern.literal(pattern),
      metricNamespace,
      metricName,
      metricValue: "1",
      defaultValue: 0,
    });
  }

  return new cloudwatch.Alarm(scope, "BusinessNameSearchFailureAlarm", {
    alarmName: `${ALARM_PREFIX}-business-name-search-failures`,
    alarmDescription: "At least 5 NICUSA business name searches failed within 15 minutes.",
    metric: new cloudwatch.Metric({
      namespace: metricNamespace,
      metricName,
      statistic: "Sum",
      period: Duration.minutes(15),
    }),
    threshold: 5,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
    treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
  });
};

const createSlackChannel = (scope: Construct, prodAlertsTopic: sns.ITopic): void => {
  const staticSiteAlarmTopic = sns.Topic.fromTopicArn(
    scope,
    "StaticSiteAlarmTopic",
    Stack.of(scope).formatArn({
      service: "sns",
      resource: `${STATIC_SITE_SERVICE_BASE_NAME}-errors-${PROD_STAGE}`,
      arnFormat: ArnFormat.NO_RESOURCE_NAME,
    }),
  );

  const slackChannel = new chatbot.SlackChannelConfiguration(scope, "ProdAlertsSlackChannel", {
    slackChannelConfigurationName: PROD_ALERTS_SLACK_CHANNEL_NAME,
    slackWorkspaceId: requireEnvVar("SLACK_WORKSPACE_ID"),
    slackChannelId: requireEnvVar("SLACK_PROD_ALERTS_CHANNEL_ID"),
    notificationTopics: [prodAlertsTopic, staticSiteAlarmTopic],
    // Without a guardrail, AWS falls back to AdministratorAccess.
    guardrailPolicies: [iam.ManagedPolicy.fromAwsManagedPolicyName("CloudWatchReadOnlyAccess")],
  });

  // Lets alarm messages include a metric graph. Excludes logs, which can hold user data.
  slackChannel.addToRolePolicy(
    new iam.PolicyStatement({
      actions: ["cloudwatch:Describe*", "cloudwatch:Get*", "cloudwatch:List*"],
      resources: ["*"],
    }),
  );
};

/**
 * Alerts that someone should act on, sent to a dedicated Slack channel. Noisier alarms stay on the
 * topics in monitoringStack.ts.
 */
export const createProdAlerts = (props: CreateProdAlertsProps): void => {
  const prodAlertsTopic = new sns.Topic(props.scope, "ProdAlertsTopic", {
    topicName: `bfs-navigator-${PROD_STAGE}-alerts`,
  });
  prodAlertsTopic.applyRemovalPolicy(RemovalPolicy.RETAIN);

  const alarms = [
    ...props.existingAlarms,
    createHealthCheckNotReportingAlarm(props.scope),
    createApiFailureAlarm(props.scope),
    createLoadBalancerAlarm(props.scope),
    createBusinessNameSearchAlarm(props.scope, props.apiLogGroup),
  ];

  for (const alarm of alarms) {
    alarm.addAlarmAction(new cloudwatchActions.SnsAction(prodAlertsTopic));
    alarm.addOkAction(new cloudwatchActions.SnsAction(prodAlertsTopic));
  }

  createSlackChannel(props.scope, prodAlertsTopic);
};
