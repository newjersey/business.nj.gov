import fs from "node:fs";
import path from "node:path";
import type { HousingMunicipality } from "../housing";
import { getContentDirectory } from "./contentDirectory";

const recordsDirectory = path.join(getContentDirectory(), "../shared/src/static");

export const loadAllHousingMunicipalities = (): HousingMunicipality[] => {
  const fullPath = path.join(recordsDirectory, "housing-municipalities.json");

  const fileContents = fs.readFileSync(fullPath, "utf8");

  if (!fileContents) {
    throw new Error("Could not get file contents");
  }

  try {
    const records = JSON.parse(fs.readFileSync(fullPath, "utf8")) as HousingMunicipalityRecords;

    return Object.values(records).sort((a, b) => {
      return a.name > b.name ? 1 : -1;
    });
  } catch (error) {
    throw new Error("Could not retrieve records", { cause: error });
  }
};

type HousingMunicipalityRecords = Record<string, HousingMunicipality>;
