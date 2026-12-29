import { LookupIndustryById } from "@businessnjgov/shared/";

export const isInterstateLogisticsApplicable = (industryId: string | undefined): boolean => {
  return !!LookupIndustryById(industryId).industryOnboardingQuestions
    .isInterstateLogisticsApplicable;
};
