import { LookupLegalStructureById } from "@businessnjgov/shared/";

export const isEntityIdApplicable = (legalStructureId: string | undefined): boolean => {
  return !LookupLegalStructureById(legalStructureId).hasTradeName;
};
