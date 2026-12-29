import type { Business } from "@businessnjgov/shared";
import { getMergedConfig } from "@businessnjgov/shared/contexts";
import {
  isDomesticEmployerBusiness,
  isNexusBusiness,
  isRemoteWorkerOrSellerBusiness,
  isStartingBusiness,
} from "@businessnjgov/shared/domain-logic/businessPersonaHelpers";
import { hasCompletedBusinessStructure } from "@businessnjgov/shared/domain-logic/hasCompletedBusinessStructure";
import type { ProfileTabs } from "@businessnjgov/shared/types";

export const getRoadmapHeadingText = (industryId?: string): string => {
  const Config = getMergedConfig();
  return industryId === "domestic-employer"
    ? Config.dashboardRoadmapHeaderDefaults.domesticEmployerRoadmapTasksHeaderText
    : Config.dashboardRoadmapHeaderDefaults.roadmapTasksHeaderText;
};

export const getPersonalizeTaskButtonTabValue = (business: Business | undefined): ProfileTabs => {
  if (!business) {
    return "info";
  }

  if (isDomesticEmployerBusiness(business) || isRemoteWorkerOrSellerBusiness(business)) {
    return "info";
  }

  if (
    (isStartingBusiness(business) || isNexusBusiness(business)) &&
    hasCompletedBusinessStructure(business)
  ) {
    return "personalize";
  }

  if (
    business.profileData.operatingPhase === "UP_AND_RUNNING" ||
    business.profileData.operatingPhase === "UP_AND_RUNNING_OWNING"
  ) {
    return "personalize";
  }

  return "permits";
};
