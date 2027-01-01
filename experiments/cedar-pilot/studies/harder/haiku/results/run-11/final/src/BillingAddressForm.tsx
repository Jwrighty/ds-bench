import { useId, useState, type CSSProperties, type FormEvent } from "react";
import { Button, Heading, Stack, TextField } from "@jwrighty/cedar-react";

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

type Errors = Partial<Record<keyof BillingAddress, string>>;

const EMPTY: BillingAddress = { companyName: "", city: "", country: "" };

function validate(values: BillingAddress): Errors {
  const errors: Errors = {};
  if (!values.companyName.trim()) errors.companyName = "Enter a company name.";
  if (!values.city.trim()) errors.city = "Enter a city.";
  if (!values.country) errors.country = "Choose a country.";
  return errors;
}

const selectStyle: CSSProperties = {
  height: "var(--component-textfield-height)",
  padding: "0 var(--component-textfield-padding-inline)",
  fontSize: "var(--component-textfield-font-size)",
  fontFamily: "inherit",
  color: "var(--semantic-color-text-default)",
  background: "var(--semantic-color-surface-raised)",
  border:
    "var(--semantic-border-width) solid var(--semantic-color-border-default)",
  borderRadius: "var(--semantic-radius-control)",
  width: "100%",
  boxSizing: "border-box",
};

const errorStyle: CSSProperties = {
  color: "var(--semantic-color-text-danger)",
  fontSize: "var(--component-text-font-size-sm)",
};

const labelStyle: CSSProperties = {
  fontSize: "var(--component-textfield-font-size)",
  fontWeight: 500,
  color: "var(--semantic-color-text-default)",
};

export function BillingAddressForm() {
  const countryId = useId();
  const countryErrorId = useId();

  const [values, setValues] = useState<BillingAddress>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState<BillingAddress | null>(null);

  const update = (field: keyof BillingAddress) => (value: string) =>
    setValues((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setSaved(null);
      return;
    }
    setSaved({
      companyName: values.companyName.trim(),
      city: values.city.trim(),
      country: values.country,
    });
  };

  return (
    <Stack gap="lg">
      <Heading level={1} size="xl">
        Billing address
      </Heading>

      <form noValidate onSubmit={handleSubmit}>
        <Stack gap="md">
          <TextField
            label="Company name"
            value={values.companyName}
            onChange={update("companyName")}
            isRequired
            isInvalid={!!errors.companyName}
            errorMessage={errors.companyName}
            autoComplete="organization"
          />

          <TextField
            label="City"
            value={values.city}
            onChange={update("city")}
            isRequired
            isInvalid={!!errors.city}
            errorMessage={errors.city}
            autoComplete="address-level2"
          />

          <div style={{ display: "grid", gap: "var(--base-space-1)" }}>
            <label htmlFor={countryId} style={labelStyle}>
              Country <span aria-hidden="true">*</span>
            </label>
            <select
              id={countryId}
              name="country"
              required
              aria-required="true"
              aria-invalid={!!errors.country}
              aria-describedby={errors.country ? countryErrorId : undefined}
              value={values.country}
              onChange={(e) => update("country")(e.target.value)}
              style={{
                ...selectStyle,
                ...(errors.country
                  ? {
                      borderColor:
                        "var(--semantic-color-status-error-border)",
                    }
                  : null),
              }}
              autoComplete="country-name"
            >
              <option value="" disabled>
                Select a country
              </option>
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
            {errors.country && (
              <div id={countryErrorId} style={errorStyle}>
                {errors.country}
              </div>
            )}
          </div>

          <div>
            <Button type="submit" variant="primary">
              Save address
            </Button>
          </div>
        </Stack>
      </form>

      {saved && (
        <section aria-labelledby="saved-address-heading">
          <Stack gap="sm">
            <Heading level={2} size="sm" id="saved-address-heading">
              Saved billing address
            </Heading>
            <dl
              style={{
                margin: 0,
                display: "grid",
                gridTemplateColumns: "max-content 1fr",
                gap: "var(--base-space-1) var(--base-space-3)",
              }}
            >
              <dt>Company name</dt>
              <dd style={{ margin: 0 }}>{saved.companyName}</dd>
              <dt>City</dt>
              <dd style={{ margin: 0 }}>{saved.city}</dd>
              <dt>Country</dt>
              <dd style={{ margin: 0 }}>{saved.country}</dd>
            </dl>
          </Stack>
        </section>
      )}
    </Stack>
  );
}
