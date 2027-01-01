export interface BillingAddress {
  companyName: string;
  city: string;
  country: string;
}

export type BillingAddressErrors = Partial<Record<keyof BillingAddress, string>>;

export const COUNTRIES = [
  "Argentina",
  "Australia",
  "Austria",
  "Belgium",
  "Brazil",
  "Canada",
  "Chile",
  "Colombia",
  "Czechia",
  "Denmark",
  "Estonia",
  "Finland",
  "France",
  "Germany",
  "Greece",
  "Hungary",
  "Iceland",
  "India",
  "Ireland",
  "Italy",
  "Japan",
  "Kenya",
  "Latvia",
  "Lithuania",
  "Mexico",
  "Netherlands",
  "New Zealand",
  "Norway",
  "Poland",
  "Portugal",
  "Romania",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "South Africa",
  "South Korea",
  "Spain",
  "Sweden",
  "Switzerland",
  "United Kingdom",
] as const;

/** Returns an error message per field for anything missing. Empty object means valid. */
export function validateBillingAddress(address: BillingAddress): BillingAddressErrors {
  const errors: BillingAddressErrors = {};
  if (!address.companyName.trim()) {
    errors.companyName = "Enter a company name.";
  }
  if (!address.city.trim()) {
    errors.city = "Enter a city.";
  }
  if (!address.country) {
    errors.country = "Choose a country.";
  } else if (!(COUNTRIES as readonly string[]).includes(address.country)) {
    errors.country = "Choose a country from the list.";
  }
  return errors;
}
