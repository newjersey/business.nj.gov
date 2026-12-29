/** @jest-config-loader ts-node */

import sharedConfig from "./jest.shared";

/** @type {import('jest').Config} */
export default {
  ...sharedConfig,
  projects: [
    "<rootDir>/packages/navigator-backend",
    "<rootDir>/packages/infrastructure",
    "<rootDir>/packages/shared",
    "<rootDir>/packages/navigator-frontend",
  ],
  reporters: [
    "default",
    [
      "jest-junit",
      {
        outputDirectory: "./coverage/test_results",
        outputName: "jest.xml",
        uniqueOutputName: "false",
        addFileAttribute: "true",
      },
    ],
  ],
  testTimeout: 20000,
};
