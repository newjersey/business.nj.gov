import { createEmptyBusiness, type UserData } from "@businessnjgov/shared/userData";

export const addAdditionalBusiness = (userData: UserData): UserData => {
  const additionalBusiness = createEmptyBusiness({
    userId: userData.user.id,
  });
  return {
    ...userData,
    currentBusinessId: additionalBusiness.id,
    businesses: {
      ...userData.businesses,
      [additionalBusiness.id]: additionalBusiness,
    },
  };
};
