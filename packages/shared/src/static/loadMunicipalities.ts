import fs from "node:fs";
import path from "node:path";
import type { Municipality, MunicipalityDetail } from "../municipality";
import { getContentDirectory } from "./contentDirectory";

const recordsDirectory = path.join(getContentDirectory(), "../shared/src/static");

const mapMunicipalityDetailToMunicipality = (
  municipalityDetail: MunicipalityDetail,
): Municipality => {
  return {
    displayName: municipalityDetail.townDisplayName,
    id: municipalityDetail.id,
    name: municipalityDetail.townName,
    county: municipalityDetail.countyName,
  };
};

export const loadAllMunicipalities = (): Municipality[] => {
  const fullPath = path.join(recordsDirectory, "municipalities.json");

  const records = JSON.parse(fs.readFileSync(fullPath, "utf8")) as MunicipalityRecords;

  return Object.values(records).map((element) => mapMunicipalityDetailToMunicipality(element));
};

type MunicipalityRecords = Record<string, MunicipalityDetail>;
