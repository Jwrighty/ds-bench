import { useId, useState, type CSSProperties, type FormEvent } from "react";
import { Button, Stack, Text, TextField } from "@jwrighty/cedar-react";
import {
  COUNTRIES,
  EMPTY_BILLING_ADDRESS,
  normalizeBillingAddress,
  validateBillingAddress,
  type BillingAddress,
} from "./billingAddress";

interface BillingAddressFormProps {
  initialValue?: BillingAddress;
  onSave: (address: BillingAddress) => void;
}

const labelStyle: CSSProperties = {
  fontSize: "var(--base-font-size-sm)",
  fontWeight: "var(--base-font-weight-medium)",
  color: "var(--semantic-color-text-default)",
};

function selectStyle(invalid: boolean): CSSProperties {
  return {
    font: "inherit",
    fontSize: "var(--base-font-size-md)",
    color: "var(--semantic-color-text-default)",
    background: "var(--semantic-color-surface-raised)",
    border: `var(--base-size-border-${invalid ? "thick" : "thin"}) solid ${
      invalid ? "var(--semantic-color-text-danger)" : "var(--semantic-color-border-default)"
    }`,
    borderRadius: "var(--base-radius-md)",
    minHeight: "var(--base-size-control-md)",
    padding: "0 var(--base-space-3)",
    width: "100%",
    boxSizing: "border-box",
  };
}

/**
 * Billing address form. Validation runs on save; once a save has been tried,
 * errors update as the person edits.
 */
export function BillingAddressForm({ initialValue, onSave }: BillingAddressFormProps) {
  const [draft, setDraft] = useState<BillingAddress>(initialValue ?? EMPTY_BILLING_ADDRESS);
  const [hasTriedSave, setHasTriedSave] = useState(false);
  const countryId = useId();
  const countryErrorId = useId();

  const errors = hasTriedSave ? validateBillingAddress(draft) : {};

  function update<K extends keyof BillingAddress>(key: K, value: BillingAddress[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasTriedSave(true);
    const problems = validateBillingAddress(draft);
    if (Object.keys(problems).length > 0) {
      return;
    }
    onSave(normalizeBillingAddress(draft));
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="lg">
        <TextField
          label="Company name"
          isRequired
          validationBehavior="aria"
          value={draft.companyName}
          onChange={(value) => update("companyName", value)}
          isInvalid={errors.companyName !== undefined}
          errorMessage={errors.companyName}
        />

        <TextField
          label="City"
          isRequired
          validationBehavior="aria"
          value={draft.city}
          onChange={(value) => update("city", value)}
          isInvalid={errors.city !== undefined}
          errorMessage={errors.city}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--base-space-1)" }}>
          <label htmlFor={countryId} style={labelStyle}>
            Country <span aria-hidden="true">*</span>
          </label>
          <select
            id={countryId}
            required
            aria-required="true"
            aria-invalid={errors.country !== undefined}
            aria-describedby={errors.country !== undefined ? countryErrorId : undefined}
            value={draft.country}
            onChange={(event) => update("country", event.target.value)}
            style={selectStyle(errors.country !== undefined)}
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
          {errors.country !== undefined && (
            <Text id={countryErrorId} size="sm" tone="danger">
              {errors.country}
            </Text>
          )}
        </div>

        <div>
          <Button type="submit" variant="primary">
            Save billing address
          </Button>
        </div>
      </Stack>
    </form>
  );
}
