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

export type BillingAddress = {
  company: string;
  city: string;
  country: Country;
};

/** Form state: text fields are raw input, country is "" until one is chosen. */
export type BillingAddressDraft = {
  company: string;
  city: string;
  country: Country | "";
};

export type BillingAddressErrors = Partial<Record<keyof BillingAddressDraft, string>>;

export const EMPTY_DRAFT: BillingAddressDraft = {
  company: "",
  city: "",
  country: "",
};

export function validateBillingAddress(
  draft: BillingAddressDraft,
): BillingAddressErrors {
  const errors: BillingAddressErrors = {};

  if (draft.company.trim() === "") {
    errors.company = "Enter a company name.";
  }
  if (draft.city.trim() === "") {
    errors.city = "Enter a city.";
  }
  if (draft.country === "" || !COUNTRIES.includes(draft.country)) {
    errors.country = "Choose a country.";
  }

  return errors;
}

/** Call only after validateBillingAddress returns no errors. */
export function toBillingAddress(draft: BillingAddressDraft): BillingAddress {
  return {
    company: draft.company.trim(),
    city: draft.city.trim(),
    country: draft.country as Country,
  };
}
