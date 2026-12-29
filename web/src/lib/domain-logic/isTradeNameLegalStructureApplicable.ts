import { LookupLegalStructureById } from "@businessnjgov/shared/";

export const isTradeNameLegalStructureApplicable = (
  legalStructureId: string | undefined,
): boolean => {
  return LookupLegalStructureById(legalStructureId).hasTradeName;
};
