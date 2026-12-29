import fs from "node:fs";
import path from "node:path";
import { getContentDirectory } from "@businessnjgov/shared/static";

const filePath = path.join(getContentDirectory(), "src", "roadmaps", "task-dependencies.json");

export const loadTaskDependenciesFile = (): Record<string, unknown> => {
  const fileContent = fs.readFileSync(filePath, "utf8");
  return JSON.parse(fileContent);
};
