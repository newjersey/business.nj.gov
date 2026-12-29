import { LookupIndustryById } from "@businessnjgov/shared/";

export const isHomeBasedBusinessApplicable = (industryId: string | undefined): boolean => {
  return !!LookupIndustryById(industryId)?.industryOnboardingQuestions.canBeHomeBased;
};
