import { handler } from "@functions/healthCheck/app";
import axios from "axios";

jest.mock("axios");
const mockAxios = axios as jest.Mocked<typeof axios>;

jest.mock("@functions/config", () => ({ STAGE: "prod" }));

jest.mock("@libs/logWriter", () => {
  const { DummyLogWriter } = jest.requireActual("@libs/logWriter");
  return { ConsoleLogWriter: DummyLogWriter, LogWriter: () => DummyLogWriter };
});

jest.mock("@aws-sdk/client-cloudwatch", () => ({
  ...jest.requireActual("@aws-sdk/client-cloudwatch"),
  CloudWatchClient: jest.fn().mockImplementation(() => ({ send: async (): Promise<void> => {} })),
}));

describe("healthCheck handler", () => {
  const originalApiBaseUrl = process.env.API_BASE_URL;

  beforeEach(() => {
    process.env.API_BASE_URL = "https://api.example.com";
  });

  afterEach(() => {
    if (originalApiBaseUrl === undefined) {
      delete process.env.API_BASE_URL;
    } else {
      process.env.API_BASE_URL = originalApiBaseUrl;
    }
  });

  it("stays running until every health check has finished", async () => {
    let finishChecks = (): void => {};
    mockAxios.get.mockReturnValue(
      new Promise((resolve) => {
        finishChecks = (): void => resolve({ data: { success: true } });
      }),
    );
    const stillPending = Symbol("still pending");

    const invocation = handler();
    const afterIoTurn = new Promise((resolve) => setImmediate(() => resolve(stillPending)));

    expect(await Promise.race([invocation, afterIoTurn])).toBe(stillPending);
    finishChecks();
    await invocation;
  });
});
