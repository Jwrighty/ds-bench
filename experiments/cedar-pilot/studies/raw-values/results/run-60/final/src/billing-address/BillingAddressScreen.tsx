import { useRef, useState, type FormEvent } from "react";
import { Button, Heading, Text, TextField } from "@jwrighty/cedar-react";
import {
  COUNTRIES,
  EMPTY_DRAFT,
  validateBillingAddress,
  type BillingAddress,
  type BillingAddressDraft,
  type BillingAddressErrors,
} from "./billing-address";
import "./billing-address.css";

type Field = keyof BillingAddressDraft;

export function BillingAddressScreen() {
  const [draft, setDraft] = useState<BillingAddressDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<BillingAddressErrors>({});
  // Held in memory only; there is no backend.
  const [saved, setSaved] = useState<BillingAddress | null>(null);

  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);

  function updateField(field: Field, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    // Drop the message for a field as soon as the person edits it.
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateBillingAddress(draft);
    setErrors(result.errors);

    if (result.address === null) {
      // Move focus to the first field that needs fixing.
      if (result.errors.companyName) companyRef.current?.focus();
      else if (result.errors.city) cityRef.current?.focus();
      else countryRef.current?.focus();
      return;
    }

    setSaved(result.address);
  }

  if (saved) {
    return (
      <main className="billing-screen">
        <section className="billing-panel" aria-labelledby="billing-saved-heading">
          <Heading id="billing-saved-heading" level={2} size="sm">
            Billing address saved
          </Heading>
          <dl className="billing-summary">
            <div className="billing-summary-row">
              <dt>Company name</dt>
              <dd>{saved.companyName}</dd>
            </div>
            <div className="billing-summary-row">
              <dt>City</dt>
              <dd>{saved.city}</dd>
            </div>
            <div className="billing-summary-row">
              <dt>Country</dt>
              <dd>{saved.country}</dd>
            </div>
          </dl>
          <div className="billing-actions">
            <Button variant="secondary" size="md" onPress={() => setSaved(null)}>
              Edit address
            </Button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="billing-screen">
      <section className="billing-panel">
        <Heading level={1} size="lg">
          Billing address
        </Heading>
        <Text tone="muted" size="sm">
          We need this address before we can send invoices. All fields are required.
        </Text>

        <form className="billing-form" onSubmit={handleSubmit} noValidate>
          <TextField
            ref={companyRef}
            label="Company name"
            value={draft.companyName}
            onChange={(value) => updateField("companyName", value)}
            isRequired
            isInvalid={Boolean(errors.companyName)}
            errorMessage={errors.companyName}
            validationBehavior="aria"
          />

          <TextField
            ref={cityRef}
            label="City"
            value={draft.city}
            onChange={(value) => updateField("city", value)}
            isRequired
            isInvalid={Boolean(errors.city)}
            errorMessage={errors.city}
            validationBehavior="aria"
          />

          <div className="billing-field">
            <label className="billing-field-label" htmlFor="billing-country">
              Country
            </label>
            <select
              id="billing-country"
              ref={countryRef}
              className="billing-select"
              value={draft.country}
              onChange={(event) => updateField("country", event.target.value)}
              aria-required="true"
              aria-invalid={errors.country ? true : undefined}
              aria-describedby={errors.country ? "billing-country-error" : undefined}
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
              <Text id="billing-country-error" as="span" size="sm" tone="danger" className="billing-error">
                {errors.country}
              </Text>
            )}
          </div>

          <div className="billing-actions">
            <Button type="submit" variant="primary" size="md">
              Save billing address
            </Button>
          </div>
        </form>
      </section>
    </main>
  );
}
