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

/** Form state as the person types it. Country is "" until one is chosen. */
export interface BillingAddressDraft {
  companyName: string;
  city: string;
  country: string;
}

/** A validated, saved billing address. */
export interface BillingAddress {
  companyName: string;
  city: string;
  country: Country;
}

export type BillingAddressErrors = Partial<Record<keyof BillingAddressDraft, string>>;

export type ValidationResult =
  | { ok: true; address: BillingAddress; errors: BillingAddressErrors }
  | { ok: false; address: null; errors: BillingAddressErrors };

const isCountry = (value: string): value is Country =>
  (COUNTRIES as readonly string[]).includes(value);

/**
 * Trims the draft and checks every required field. Returns the message for
 * each missing field so the form can show it next to that field.
 */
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
    return { ok: false, address: null, errors };
  }
  return { ok: true, address: { companyName, city, country }, errors: {} };
}
