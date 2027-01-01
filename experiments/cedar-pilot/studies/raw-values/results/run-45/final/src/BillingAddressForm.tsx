import { useRef, useState, type FormEvent } from "react";
import { Button, Heading, Stack, Text, TextField } from "@jwrighty/cedar-react";
import "./BillingAddressForm.css";
import {
  COUNTRIES,
  toBillingAddress,
  validateBillingAddress,
  type BillingAddress,
  type BillingAddressErrors,
  type BillingAddressInput,
} from "./billingAddress";

const EMPTY_INPUT: BillingAddressInput = { companyName: "", city: "", country: "" };

export default function BillingAddressForm() {
  const [input, setInput] = useState<BillingAddressInput>(EMPTY_INPUT);
  const [errors, setErrors] = useState<BillingAddressErrors>({});
  const [saved, setSaved] = useState<BillingAddress | null>(null);
  const [editing, setEditing] = useState(true);

  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);

  function update(field: keyof BillingAddressInput, value: string) {
    setInput((prev) => ({ ...prev, [field]: value }));
    // Clear the message for this field as soon as the person starts fixing it.
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateBillingAddress(input);
    setErrors(found);

    const address = toBillingAddress(input);
    if (!address) {
      // Move focus to the first field that needs attention.
      if (found.companyName) companyRef.current?.focus();
      else if (found.city) cityRef.current?.focus();
      else countryRef.current?.focus();
      return;
    }

    setSaved(address);
    setEditing(false);
  }

  function handleEdit() {
    setEditing(true);
  }

  return (
    <main className="billing-page">
      <div className="billing-card">
        <Stack gap="lg">
          <Heading level={1} size="lg">
            Billing address
          </Heading>

          {editing ? (
            <form noValidate onSubmit={handleSubmit}>
              <Stack gap="lg">
                <TextField
                  label="Company name"
                  name="companyName"
                  autoComplete="organization"
                  isRequired
                  value={input.companyName}
                  onChange={(value) => update("companyName", value)}
                  isInvalid={Boolean(errors.companyName)}
                  errorMessage={errors.companyName}
                  ref={companyRef}
                />

                <TextField
                  label="City"
                  name="city"
                  autoComplete="address-level2"
                  isRequired
                  value={input.city}
                  onChange={(value) => update("city", value)}
                  isInvalid={Boolean(errors.city)}
                  errorMessage={errors.city}
                  ref={cityRef}
                />

                <div className="billing-field">
                  <label className="billing-label" htmlFor="billing-country">
                    Country <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="billing-country"
                    name="country"
                    className="billing-select"
                    required
                    aria-required="true"
                    aria-invalid={errors.country ? "true" : undefined}
                    aria-describedby={errors.country ? "billing-country-error" : undefined}
                    value={input.country}
                    onChange={(event) => update("country", event.target.value)}
                    ref={countryRef}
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
                    <p id="billing-country-error" className="billing-error">
                      {errors.country}
                    </p>
                  )}
                </div>

                <div className="billing-actions">
                  <Button type="submit" variant="primary">
                    Save address
                  </Button>
                </div>
              </Stack>
            </form>
          ) : (
            saved && (
              <section className="billing-saved" aria-labelledby="billing-saved-heading">
                <Stack gap="md">
                  <Heading id="billing-saved-heading" level={2} size="sm">
                    Saved billing address
                  </Heading>
                  <dl>
                    <dt>Company name</dt>
                    <dd>{saved.companyName}</dd>
                    <dt>City</dt>
                    <dd>{saved.city}</dd>
                    <dt>Country</dt>
                    <dd>{saved.country}</dd>
                  </dl>
                  <div className="billing-actions">
                    <Button type="button" variant="secondary" onPress={handleEdit}>
                      Edit address
                    </Button>
                  </div>
                </Stack>
              </section>
            )
          )}

          {editing && (
            <Text size="sm" tone="muted">
              All fields are required.
            </Text>
          )}
        </Stack>
      </div>
    </main>
  );
}
