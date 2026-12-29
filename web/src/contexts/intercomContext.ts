import type { OperatingPhaseId } from "@businessnjgov/shared/operatingPhase";
import type { BusinessPersona } from "@businessnjgov/shared/profileData";
import { createContext } from "react";

export interface IntercomContextType {
  setOperatingPhaseId: (operatingPhaseId: OperatingPhaseId | undefined) => void;
  setLegalStructureId: (legalStructureId: string | undefined) => void;
  setIndustryId: (industryId: string | undefined) => void;
  setBusinessPersona: (businessPersona: BusinessPersona | undefined) => void;
}

export const IntercomContext = createContext<IntercomContextType>({
  setOperatingPhaseId: () => {},
  setLegalStructureId: () => {},
  setIndustryId: () => {},
  setBusinessPersona: () => {},
});
