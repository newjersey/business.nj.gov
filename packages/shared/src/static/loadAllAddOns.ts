import path from "node:path";
import type { IndustryRoadmap } from "../types/types";
import { getContentDirectory } from "./contentDirectory";
import { loadJsonFiles } from "./helpers";

const addOnsDirectory = path.join(getContentDirectory(), "src", "roadmaps", "add-ons");
const addOnsDirectoryTest = path.join(getContentDirectory(), "src", "roadmaps", "add-ons");

export const loadAllAddOns = (isTest: boolean = false): IndustryRoadmap[] => {
  if (isTest) {
    return loadJsonFiles(addOnsDirectoryTest) as unknown as IndustryRoadmap[];
  }
  return loadJsonFiles(addOnsDirectory) as unknown as IndustryRoadmap[];
};
