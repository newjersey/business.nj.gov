import type { DolDbConfig } from "@functions/employerRates/dolDbConfig";
import type { ProcedureCall } from "@functions/employerRates/dolEmployerRatesProcedure";
import { runOracleProcedure } from "@functions/employerRates/runOracleProcedure";

const mockExecute = jest.fn();
const mockClose = jest.fn();

jest.mock(
  "oracledb",
  () => ({
    __esModule: true,
    default: {
      getConnection: jest.fn(async () => ({ execute: mockExecute, close: mockClose })),
      BIND_IN: "in",
      BIND_OUT: "out",
      STRING: "string",
    },
  }),
  { virtual: true }, // This is needed because oracledb is in the Lambda layer, not node_modules
);

const dbConfig: DolDbConfig = {
  host: "db.example.test",
  port: 1521,
  sid: "TESTSID",
  user: "api_user",
  password: "not-a-real-password",
};

const call: ProcedureCall = {
  sql: "BEGIN TEST_PROC(:input, :output); END;",
  inBinds: { input: "value" },
  outBindNames: ["output"],
};

const mockLogWriter = {
  GetId: jest.fn(),
  LogInfo: jest.fn(),
  LogError: jest.fn(),
};

describe("runOracleProcedure", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("rejects with the execution error when closing the connection also fails", async () => {
    mockExecute.mockRejectedValue(new Error("ORA-03113: end-of-file on communication channel"));
    mockClose.mockRejectedValue(new Error("DPI-1010: not connected"));

    await expect(runOracleProcedure(dbConfig, call, mockLogWriter)).rejects.toThrow("ORA-03113");
    expect(mockLogWriter.LogError).toHaveBeenCalledWith(expect.stringContaining("DPI-1010"));
  });

  it("returns the outputs when only closing the connection fails", async () => {
    mockExecute.mockResolvedValue({ outBinds: { output: "result" } });
    mockClose.mockRejectedValue(new Error("DPI-1010: not connected"));

    await expect(runOracleProcedure(dbConfig, call, mockLogWriter)).resolves.toEqual({
      output: "result",
    });
    expect(mockLogWriter.LogError).toHaveBeenCalledWith(expect.stringContaining("DPI-1010"));
  });
});
