import { SecretsManagerClient } from "@aws-sdk/client-secrets-manager";
import { STAGE } from "@functions/config";
import { type DolDbConfig, fetchDolDbConfig } from "@functions/employerRates/dolDbConfig";
import {
  buildEmployerRatesProcedureCall,
  mapEmployerRatesOutBinds,
} from "@functions/employerRates/dolEmployerRatesProcedure";
import { summarizeOracleError } from "@functions/employerRates/oracleErrorSummary";
import { runOracleProcedure } from "@functions/employerRates/runOracleProcedure";
import { LogWriter } from "@libs/logWriter";
import type { EmployerRatesResponse } from "@shared/employerRates";
import oracledb from "oracledb";
import { z } from "zod";

oracledb.initOracleClient();

const secretsManagerClient = new SecretsManagerClient({});
const secretId = process.env.DOL_EMPLOYER_RATES_SECRET_ID;
const logWriter = LogWriter(`NavigatorWebService/${STAGE}`, "ApiLogs");

const employerRatesEventSchema = z.object({
  employerRatesRequest: z.object({
    businessName: z.string(),
    email: z.string(),
    ein: z.string(),
    qtr: z.number().int().min(1).max(4),
    year: z.number().int(),
  }),
});

let dbConfig: DolDbConfig | undefined;
const getDbConfig = async (): Promise<DolDbConfig> => {
  if (!secretId) {
    throw new Error("DOL_EMPLOYER_RATES_SECRET_ID is not set");
  }
  dbConfig ??= await fetchDolDbConfig(secretsManagerClient, secretId);
  return dbConfig;
};

export const handler = async (event: unknown): Promise<EmployerRatesResponse> => {
  const logId = logWriter.GetId();
  const parsedEvent = employerRatesEventSchema.safeParse(event);
  if (!parsedEvent.success) {
    logWriter.LogError(`EmployerRates - Id:${logId} - Invalid request event`);
    throw new Error("EmployerRates - invalid request event");
  }

  let config: DolDbConfig;
  try {
    config = await getDbConfig();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    logWriter.LogError(`EmployerRates - Id:${logId} - Failed to load DB config: ${message}`);
    throw new Error("EmployerRates - failed to load DB config", { cause: error });
  }

  const startTime = Date.now();
  let outBinds: Readonly<Record<string, unknown>>;
  try {
    outBinds = await runOracleProcedure(
      config,
      buildEmployerRatesProcedureCall(parsedEvent.data.employerRatesRequest),
      logWriter,
    );
  } catch (error: unknown) {
    const errorSummary = summarizeOracleError(error);
    logWriter.LogError(
      `EmployerRates - Id:${logId} - Procedure call failed after ${Date.now() - startTime}ms: ${errorSummary}`,
    );
    // biome-ignore lint/style/useErrorCause: we avoid logging errors directly as Oracle errors can echo bind values (EIN, email)
    throw new Error(`EmployerRates - procedure call failed: ${errorSummary}`);
  }

  const response = mapEmployerRatesOutBinds(outBinds);
  logWriter.LogInfo(
    `EmployerRates - Id:${logId} - Procedure call succeeded in ${Date.now() - startTime}ms. Returned error message: ${response.error ? "yes" : "no"}`,
  );
  return response;
};
