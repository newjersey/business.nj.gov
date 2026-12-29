import fs from "node:fs";
import path from "node:path";
import type { Industry } from "../industry";
import { getContentDirectory } from "./contentDirectory";

const IndustryJsonPathTest = path.join(getContentDirectory(), "lib", "industry.json");

export const getIndustryJson = (): Industry[] => {
  return JSON.parse(fs.readFileSync(IndustryJsonPathTest, "utf8")).industries;
};
