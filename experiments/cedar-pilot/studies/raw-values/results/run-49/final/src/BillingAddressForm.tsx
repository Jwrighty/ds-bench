import { useRef, useState, type FormEvent } from "react";
import { Button, Heading, Text, TextField } from "@jwrighty/cedar-react";
import {
  COUNTRIES,
  EMPTY_DRAFT,
  validateBillingAddress,
  type BillingAddress,
  type BillingAddressDraft,
  type BillingAddressErrors,
} from "./billingAddress";

export function BillingAddressForm() {
  const [draft, setDraft] = useState<BillingAddressDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<BillingAddressErrors>({});
  const [saved, setSaved] = useState<BillingAddress | null>(null);

  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);

  function update(field: keyof BillingAddressDraft, value: string) {
    setDraft((prev) => ({ ...prev, [field]: value }));
    // Clear this field's message as soon as the person starts fixing it.
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateBillingAddress(draft);

    if (!result.ok) {
      setErrors(result.errors);
      if (result.errors.companyName) companyRef.current?.focus();
      else if (result.errors.city) cityRef.current?.focus();
      else countryRef.current?.focus();
      return;
    }

    setErrors({});
    setSaved(result.address);
  }

  return (
    <div className="billing-page">
      <form className="billing-form" onSubmit={handleSubmit} noValidate>
        <div className="billing-form__header">
          <Heading level={1} size="xl">Billing address</Heading>
          <Text tone="muted">We use this address on your invoices. All fields are required.</Text>
        </div>

        <TextField
          ref={companyRef}
          label="Company name"
          isRequired
          validationBehavior="aria"
          isInvalid={Boolean(errors.companyName)}
          errorMessage={errors.companyName}
          value={draft.companyName}
          onChange={(value) => update("companyName", value)}
        />

        <TextField
          ref={cityRef}
          label="City"
          isRequired
          validationBehavior="aria"
          isInvalid={Boolean(errors.city)}
          errorMessage={errors.city}
          value={draft.city}
          onChange={(value) => update("city", value)}
        />

        <div className="billing-field">
          <label className="billing-field__label" htmlFor="billing-country">
            Country
          </label>
          <select
            id="billing-country"
            ref={countryRef}
            className="billing-field__select"
            value={draft.country}
            required
            aria-required="true"
            aria-invalid={errors.country ? true : undefined}
            aria-describedby={errors.country ? "billing-country-error" : undefined}
            data-invalid={errors.country ? "" : undefined}
            onChange={(event) => update("country", event.target.value)}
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
          {errors.country ? (
            <span id="billing-country-error" className="billing-field__error">
              {errors.country}
            </span>
          ) : null}
        </div>

        <div className="billing-form__actions">
          <Button type="submit" variant="primary">
            Save address
          </Button>
        </div>
      </form>

      {saved ? (
        <section className="billing-saved" role="status" aria-labelledby="billing-saved-heading">
          <Heading id="billing-saved-heading" level={2} size="sm">
            Saved billing address
          </Heading>
          <dl className="billing-saved__list">
            <div>
              <dt>Company name</dt>
              <dd>{saved.companyName}</dd>
            </div>
            <div>
              <dt>City</dt>
              <dd>{saved.city}</dd>
            </div>
            <div>
              <dt>Country</dt>
              <dd>{saved.country}</dd>
            </div>
          </dl>
        </section>
      ) : null}
    </div>
  );
}
