import { buildConnectDescriptor, type DolDbConfig } from "@functions/employerRates/dolDbConfig";
import type { ProcedureCall } from "@functions/employerRates/dolEmployerRatesProcedure";
import { summarizeOracleError } from "@functions/employerRates/oracleErrorSummary";
import type { LogWriterType } from "@libs/logWriter";
import oracledb from "oracledb";

// callTimeout applies per round trip, and cleanup after a timeout may take another callTimeout,
// so the worst case is CONNECT + 2 × CALL. That has to leave room within the 15s Lambda timeout
// for the secret fetch, close(), and logging.
const CONNECT_TIMEOUT_SECONDS = 3;
const CALL_TIMEOUT_MS = 4000;
const OUT_BIND_MAX_SIZE = 4000;

export const runOracleProcedure = async (
  config: DolDbConfig,
  call: ProcedureCall,
  logWriter: LogWriterType,
): Promise<Readonly<Record<string, unknown>>> => {
  const connection = await oracledb.getConnection({
    user: config.user,
    password: config.password,
    connectString: buildConnectDescriptor(config, CONNECT_TIMEOUT_SECONDS),
  });

  try {
    connection.callTimeout = CALL_TIMEOUT_MS;
    const binds: Record<string, oracledb.BindParameter> = {};
    for (const [name, value] of Object.entries(call.inBinds)) {
      binds[name] = { dir: oracledb.BIND_IN, val: value };
    }
    for (const name of call.outBindNames) {
      binds[name] = { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: OUT_BIND_MAX_SIZE };
    }

    const result = await connection.execute<Record<string, unknown>>(call.sql, binds);
    return result.outBinds ?? {};
  } finally {
    try {
      await connection.close();
    } catch (closeError: unknown) {
      logWriter.LogError(
        `EmployerRates - Failed to close DB connection: ${summarizeOracleError(closeError)}`,
      );
    }
  }
};
