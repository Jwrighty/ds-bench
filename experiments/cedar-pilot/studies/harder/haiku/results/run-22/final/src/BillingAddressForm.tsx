import { useState, type FormEvent, type CSSProperties } from "react";
import { Button, Heading, Stack, Text, TextField } from "@jwrighty/cedar-react";
import { COUNTRIES } from "./countries";

export interface BillingAddress {
  companyName: string;
  city: string;
  country: string;
}

type Draft = BillingAddress;
type Field = keyof Draft;
type Errors = Partial<Record<Field, string>>;

const EMPTY_DRAFT: Draft = { companyName: "", city: "", country: "" };

const MESSAGES: Record<Field, string> = {
  companyName: "Enter a company name.",
  city: "Enter a city.",
  country: "Choose a country.",
};

function validate(draft: Draft): Errors {
  const errors: Errors = {};
  (Object.keys(MESSAGES) as Field[]).forEach((field) => {
    if (draft[field].trim() === "") errors[field] = MESSAGES[field];
  });
  return errors;
}

const selectStyle: CSSProperties = {
  width: "100%",
  font: "inherit",
  fontSize: "var(--semantic-font-body-size)",
  color: "var(--semantic-color-text-default)",
  background: "var(--semantic-color-surface-raised)",
  border: "var(--semantic-border-width) solid var(--semantic-color-border-default)",
  borderRadius: "var(--semantic-radius-control)",
  padding: "var(--base-space-2) var(--base-space-3)",
  minHeight: "var(--base-size-control-md)",
  boxSizing: "border-box",
};

const labelStyle: CSSProperties = {
  display: "block",
  fontSize: "var(--semantic-font-label-size)",
  fontWeight: "var(--semantic-font-label-weight)",
  color: "var(--semantic-color-text-default)",
  marginBottom: "var(--base-space-1)",
};

export function BillingAddressForm({
  onSave,
}: {
  onSave: (address: BillingAddress) => void;
}) {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  // Errors only appear after the first save attempt, then track live edits.
  const [submitted, setSubmitted] = useState(false);

  const currentErrors = validate(draft);
  const errors: Errors = submitted ? currentErrors : {};
  const hasErrors = Object.keys(currentErrors).length > 0;

  function update(field: Field, value: string) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors) return;
    onSave({
      companyName: draft.companyName.trim(),
      city: draft.city.trim(),
      country: draft.country,
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby="billing-form-title">
      <Stack gap="lg">
        <Heading id="billing-form-title" level={2} size="sm">
          Billing address
        </Heading>

        <TextField
          label="Company name"
          isRequired
          validationBehavior="aria"
          value={draft.companyName}
          onChange={(value) => update("companyName", value)}
          isInvalid={Boolean(errors.companyName)}
          errorMessage={errors.companyName}
        />

        <TextField
          label="City"
          isRequired
          validationBehavior="aria"
          value={draft.city}
          onChange={(value) => update("city", value)}
          isInvalid={Boolean(errors.city)}
          errorMessage={errors.city}
        />

        <div>
          <label htmlFor="billing-country" style={labelStyle}>
            Country <span aria-hidden="true">*</span>
          </label>
          <select
            id="billing-country"
            value={draft.country}
            required
            aria-required="true"
            aria-invalid={Boolean(errors.country)}
            aria-describedby={errors.country ? "billing-country-error" : undefined}
            onChange={(event) => update("country", event.target.value)}
            style={{
              ...selectStyle,
              borderColor: errors.country
                ? "var(--semantic-color-danger-rest)"
                : undefined,
            }}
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
            <Text
              id="billing-country-error"
              as="p"
              size="sm"
              tone="danger"
              style={{ marginTop: "var(--base-space-1)" }}
            >
              {errors.country}
            </Text>
          )}
        </div>

        <div>
          <Button type="submit" variant="primary" size="md">
            Save billing address
          </Button>
        </div>
      </Stack>
    </form>
  );
}
