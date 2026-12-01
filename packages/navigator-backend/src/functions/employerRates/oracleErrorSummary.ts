const getOracleErrorCode = (error: unknown): string | undefined =>
  error instanceof Error ? error.message.match(/\b(?:ORA|NJS|DPI)-\d+/)?.[0] : undefined;

const describeErrorWithoutMessage = (error: unknown): string => {
  if (!(error instanceof Error)) {
    return `non-Error thrown (${typeof error})`;
  }
  const topFrame = error.stack
    ?.split("\n")
    .find((line) => line.trimStart().startsWith("at "))
    ?.trim();
  return topFrame ? `${error.name} ${topFrame}` : error.name;
};

// Oracle error messages can echo bind values (EIN, email), so only the error code or name is safe to log.
export const summarizeOracleError = (error: unknown): string =>
  getOracleErrorCode(error) ?? describeErrorWithoutMessage(error);
