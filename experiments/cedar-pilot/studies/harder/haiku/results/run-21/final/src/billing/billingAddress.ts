import { COUNTRIES } from "./countries";

export interface BillingAddress {
  companyName: string;
  city: string;
  country: string;
}

export type BillingAddressField = keyof BillingAddress;
export type BillingAddressErrors = Partial<Record<BillingAddressField, string>>;

/** Returns a message for each field that is missing or invalid. Empty object means valid. */
export function validateBillingAddress(draft: BillingAddress): BillingAddressErrors {
  const errors: BillingAddressErrors = {};

  if (draft.companyName.trim() === "") {
    errors.companyName = "Company name is required.";
  }
  if (draft.city.trim() === "") {
    errors.city = "City is required.";
  }
  if (draft.country === "") {
    errors.country = "Country is required.";
  } else if (!COUNTRIES.includes(draft.country)) {
    errors.country = "Choose a country from the list.";
  }

  return errors;
}
