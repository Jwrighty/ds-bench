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

export interface BillingAddress {
  companyName: string;
  city: string;
  country: string;
}

export type BillingAddressErrors = Partial<Record<keyof BillingAddress, string>>;

export const EMPTY_BILLING_ADDRESS: BillingAddress = {
  companyName: "",
  city: "",
  country: "",
};

/** Returns one message per missing or invalid field. An empty object means the address is valid. */
export function validateBillingAddress(address: BillingAddress): BillingAddressErrors {
  const errors: BillingAddressErrors = {};

  if (address.companyName.trim() === "") {
    errors.companyName = "Enter a company name.";
  }
  if (address.city.trim() === "") {
    errors.city = "Enter a city.";
  }
  if (!(COUNTRIES as readonly string[]).includes(address.country)) {
    errors.country = "Choose a country.";
  }

  return errors;
}

/** Trims text fields so the saved value has no stray whitespace. */
export function normalizeBillingAddress(address: BillingAddress): BillingAddress {
  return {
    companyName: address.companyName.trim(),
    city: address.city.trim(),
    country: address.country,
  };
}
