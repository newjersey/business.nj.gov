/** @jest-config-loader ts-node */

import sharedConfig from "../../jest.shared";

/** @type {import('jest').Config} */
export default {
  ...sharedConfig,
  displayName: "api-cdk",
  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "mjs", "json", "node"],
  testMatch: ["<rootDir>/test/**/*.test.ts"],
  setupFiles: [],
  setupFilesAfterEnv: ["<rootDir>/test/setupSilentBundlingOutput.ts"],
  testEnvironment: "node",
};
