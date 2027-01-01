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

/** Form state as the person types it. `country` is "" until they choose one. */
export interface BillingAddressDraft {
  companyName: string;
  city: string;
  country: string;
}

/** A validated, trimmed billing address. */
export interface BillingAddress {
  companyName: string;
  city: string;
  country: Country;
}

export type BillingAddressErrors = Partial<Record<keyof BillingAddressDraft, string>>;

export type ValidationResult =
  | { ok: true; address: BillingAddress }
  | { ok: false; errors: BillingAddressErrors };

export const EMPTY_DRAFT: BillingAddressDraft = {
  companyName: "",
  city: "",
  country: "",
};

function isCountry(value: string): value is Country {
  return (COUNTRIES as readonly string[]).includes(value);
}

/** Checks every required field. Whitespace-only values count as missing. */
export function validateBillingAddress(draft: BillingAddressDraft): ValidationResult {
  const companyName = draft.companyName.trim();
  const city = draft.city.trim();
  const country = draft.country.trim();

  const errors: BillingAddressErrors = {};
  if (!companyName) errors.companyName = "Enter a company name.";
  if (!city) errors.city = "Enter a city.";
  if (!country) {
    errors.country = "Choose a country.";
  } else if (!isCountry(country)) {
    errors.country = "Choose a country from the list.";
  }

  if (Object.keys(errors).length > 0 || !isCountry(country)) {
    return { ok: false, errors };
  }
  return { ok: true, address: { companyName, city, country } };
}
