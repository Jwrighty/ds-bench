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

export interface BillingAddressInput {
  companyName: string;
  city: string;
  country: string;
}

export interface BillingAddress {
  companyName: string;
  city: string;
  country: Country;
}

export type BillingAddressErrors = Partial<Record<keyof BillingAddressInput, string>>;

export function isCountry(value: string): value is Country {
  return (COUNTRIES as readonly string[]).includes(value);
}

/** Returns one message per missing or invalid field. An empty object means valid. */
export function validateBillingAddress(input: BillingAddressInput): BillingAddressErrors {
  const errors: BillingAddressErrors = {};
  if (input.companyName.trim() === "") {
    errors.companyName = "Enter a company name.";
  }
  if (input.city.trim() === "") {
    errors.city = "Enter a city.";
  }
  if (!isCountry(input.country)) {
    errors.country = "Choose a country.";
  }
  return errors;
}

/** Validates and normalises the input. Returns null when any field is missing. */
export function toBillingAddress(input: BillingAddressInput): BillingAddress | null {
  if (Object.keys(validateBillingAddress(input)).length > 0) {
    return null;
  }
  return {
    companyName: input.companyName.trim(),
    city: input.city.trim(),
    country: input.country as Country,
  };
}
