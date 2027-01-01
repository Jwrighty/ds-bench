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

export type Country = (typeof COUNTRIES)[number];

export interface BillingAddress {
  companyName: string;
  city: string;
  country: Country;
}

export type BillingAddressField = keyof BillingAddress;

export type BillingAddressErrors = Partial<Record<BillingAddressField, string>>;

export interface BillingAddressDraft {
  companyName: string;
  city: string;
  country: string;
}

/** Returns an error message per missing or invalid field. Empty object means valid. */
export function validateBillingAddress(
  draft: BillingAddressDraft,
): BillingAddressErrors {
  const errors: BillingAddressErrors = {};

  if (draft.companyName.trim() === "") {
    errors.companyName = "Enter a company name.";
  }
  if (draft.city.trim() === "") {
    errors.city = "Enter a city.";
  }
  if (!(COUNTRIES as readonly string[]).includes(draft.country)) {
    errors.country = "Choose a country.";
  }

  return errors;
}
