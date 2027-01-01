import { COUNTRIES, type Country } from "./countries";

export type BillingAddress = {
  companyName: string;
  city: string;
  country: Country | "";
};

export type BillingAddressErrors = Partial<Record<keyof BillingAddress, string>>;

export const EMPTY_ADDRESS: BillingAddress = {
  companyName: "",
  city: "",
  country: "",
};

/** Returns a message for each missing or invalid field. An empty object means the address is valid. */
export function validateBillingAddress(address: BillingAddress): BillingAddressErrors {
  const errors: BillingAddressErrors = {};

  if (address.companyName.trim() === "") {
    errors.companyName = "Enter a company name.";
  }
  if (address.city.trim() === "") {
    errors.city = "Enter a city.";
  }
  if (address.country === "" || !(COUNTRIES as readonly string[]).includes(address.country)) {
    errors.country = "Choose a country.";
  }

  return errors;
}
