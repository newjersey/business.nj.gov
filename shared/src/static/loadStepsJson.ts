import fs from "node:fs";
import path from "node:path";
import type { Step } from "../types";
import { getContentDirectory } from "./contentDirectory";

const stepsJsonPathTest = path.join(getContentDirectory(), "src", "roadmaps", "steps.json");
const stepsForeignJsonPathTest = path.join(
  getContentDirectory(),
  "src",
  "roadmaps",
  "steps-foreign.json",
);
const stepsDomesticJsonPathTest = path.join(
  getContentDirectory(),
  "src",
  "roadmaps",
  "steps-domestic-employer.json",
);

export const loadStepsJsonPathTestJsonForTest = (): Step[] => {
  return JSON.parse(fs.readFileSync(stepsJsonPathTest, "utf8")).steps;
};
export const loadForeignStepsJsonPathTestJsonForTest = (): Step[] => {
  return JSON.parse(fs.readFileSync(stepsForeignJsonPathTest, "utf8")).steps;
};
export const loadDomesticStepsJsonPathTestJsonForTest = (): Step[] => {
  return JSON.parse(fs.readFileSync(stepsDomesticJsonPathTest, "utf8")).steps;
};
