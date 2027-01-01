import { useId, useState, type FormEvent } from "react";
import { Button, Heading, TextField } from "@jwrighty/cedar-react";
import { COUNTRIES } from "./countries";
import "./BillingAddressForm.css";

export interface BillingAddress {
  companyName: string;
  city: string;
  country: string;
}

type Errors = Partial<Record<keyof BillingAddress, string>>;

/** Returns an error message per field that is missing; empty object when valid. */
export function validateBillingAddress(values: BillingAddress): Errors {
  const errors: Errors = {};
  if (!values.companyName.trim()) errors.companyName = "Enter a company name.";
  if (!values.city.trim()) errors.city = "Enter a city.";
  if (!values.country) errors.country = "Choose a country.";
  return errors;
}

interface BillingAddressFormProps {
  initial?: BillingAddress;
  onSave: (address: BillingAddress) => void;
  onCancel?: () => void;
}

export function BillingAddressForm({ initial, onSave, onCancel }: BillingAddressFormProps) {
  const [values, setValues] = useState<BillingAddress>(
    initial ?? { companyName: "", city: "", country: "" },
  );
  const [errors, setErrors] = useState<Errors>({});
  const countryId = useId();
  const countryErrorId = useId();

  function update<K extends keyof BillingAddress>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    // Clear a field's error once the user starts correcting it.
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateBillingAddress(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSave({
      companyName: values.companyName.trim(),
      city: values.city.trim(),
      country: values.country,
    });
  }

  return (
    <form className="billing-form" onSubmit={handleSubmit} noValidate aria-label="Billing address">
      <Heading level={1} size="lg">
        Billing address
      </Heading>

      <TextField
        label="Company name"
        isRequired
        validationBehavior="aria"
        value={values.companyName}
        onChange={(v) => update("companyName", v)}
        isInvalid={!!errors.companyName}
        errorMessage={errors.companyName}
        autoComplete="organization"
      />

      <TextField
        label="City"
        isRequired
        validationBehavior="aria"
        value={values.city}
        onChange={(v) => update("city", v)}
        isInvalid={!!errors.city}
        errorMessage={errors.city}
        autoComplete="address-level2"
      />

      <div className="billing-select-field">
        <label className="billing-select-label" htmlFor={countryId}>
          Country <span aria-hidden="true">*</span>
        </label>
        <select
          id={countryId}
          className="billing-select"
          value={values.country}
          onChange={(e) => update("country", e.target.value)}
          required
          aria-required="true"
          aria-invalid={errors.country ? "true" : undefined}
          aria-describedby={errors.country ? countryErrorId : undefined}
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
          <p id={countryErrorId} className="billing-field-error">
            {errors.country}
          </p>
        )}
      </div>

      <div className="billing-actions">
        <Button type="submit" variant="primary">
          Save address
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onPress={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
