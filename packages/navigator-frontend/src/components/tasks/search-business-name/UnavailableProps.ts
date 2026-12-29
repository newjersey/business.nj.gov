import type { NameAvailability } from "@businessnjgov/shared/businessNameSearch";

export interface UnavailableProps {
  submittedName: string;
  nameAvailability: NameAvailability;
  resetSearch: () => void;
}
