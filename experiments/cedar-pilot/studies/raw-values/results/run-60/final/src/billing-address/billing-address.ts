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

/** What the person has typed so far. Country is "" until they choose one. */
export interface BillingAddressDraft {
  companyName: string;
  city: string;
  country: string;
}

/** A saved, validated billing address. */
export interface BillingAddress {
  companyName: string;
  city: string;
  country: Country;
}

export type BillingAddressErrors = Partial<Record<keyof BillingAddressDraft, string>>;

export const EMPTY_DRAFT: BillingAddressDraft = {
  companyName: "",
  city: "",
  country: "",
};

function isCountry(value: string): value is Country {
  return (COUNTRIES as readonly string[]).includes(value);
}

/**
 * Checks every required field. Returns per-field messages and, when the draft
 * is complete, the trimmed address ready to save.
 */
export function validateBillingAddress(draft: BillingAddressDraft): {
  errors: BillingAddressErrors;
  address: BillingAddress | null;
} {
  const companyName = draft.companyName.trim();
  const city = draft.city.trim();
  const errors: BillingAddressErrors = {};

  if (!companyName) errors.companyName = "Enter a company name.";
  if (!city) errors.city = "Enter a city.";
  if (!isCountry(draft.country)) errors.country = "Choose a country.";

  if (Object.keys(errors).length > 0 || !isCountry(draft.country)) {
    return { errors, address: null };
  }

  return {
    errors,
    address: { companyName, city, country: draft.country },
  };
}
