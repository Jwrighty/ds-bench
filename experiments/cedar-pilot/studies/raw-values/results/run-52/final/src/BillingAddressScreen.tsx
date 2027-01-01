import { useRef, useState, type FormEvent } from "react";
import { Button, Card, CardBody, Heading, Stack, TextField } from "@jwrighty/cedar-react";
import {
  COUNTRIES,
  validateBillingAddress,
  type BillingAddress,
  type BillingAddressDraft,
  type BillingAddressErrors,
} from "./billingAddress";
import "./BillingAddressScreen.css";

const EMPTY_DRAFT: BillingAddressDraft = { companyName: "", city: "", country: "" };

/**
 * Collects a billing address. The address is kept in component state only;
 * there is no backend yet.
 */
export default function BillingAddressScreen() {
  const [draft, setDraft] = useState<BillingAddressDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<BillingAddressErrors>({});
  const [saved, setSaved] = useState<BillingAddress | null>(null);

  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);

  function update(field: keyof BillingAddressDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    // Clear a field's message once the person starts fixing it.
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateBillingAddress(draft);

    if (!result.ok) {
      setErrors(result.errors);
      // Move focus to the first field that needs fixing.
      if (result.errors.companyName) companyRef.current?.focus();
      else if (result.errors.city) cityRef.current?.focus();
      else countryRef.current?.focus();
      return;
    }

    setErrors({});
    setSaved(result.address);
  }

  function editSaved() {
    if (!saved) return;
    setDraft({ companyName: saved.companyName, city: saved.city, country: saved.country });
    setErrors({});
    setSaved(null);
  }

  if (saved) {
    return (
      <main className="billing-screen">
        <Stack gap="lg">
          <Heading level={1} size="lg">
            Billing address saved
          </Heading>
          <Card padding="lg">
            <CardBody>
              <section className="saved-address" aria-label="Saved billing address">
                <dl>
                  <dt>Company</dt>
                  <dd>{saved.companyName}</dd>
                  <dt>City</dt>
                  <dd>{saved.city}</dd>
                  <dt>Country</dt>
                  <dd>{saved.country}</dd>
                </dl>
              </section>
            </CardBody>
          </Card>
          <div>
            <Button variant="secondary" onPress={editSaved}>
              Edit address
            </Button>
          </div>
        </Stack>
      </main>
    );
  }

  return (
    <main className="billing-screen">
      <form noValidate onSubmit={handleSubmit}>
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1} size="lg">
              Billing address
            </Heading>
            <Heading level={2} size="sm" weight="regular" tone="muted">
              All fields are required.
            </Heading>
          </Stack>

          <TextField
            ref={companyRef}
            label="Company name"
            value={draft.companyName}
            onChange={(value) => update("companyName", value)}
            isRequired
            isInvalid={!!errors.companyName}
            errorMessage={errors.companyName}
          />

          <TextField
            ref={cityRef}
            label="City"
            value={draft.city}
            onChange={(value) => update("city", value)}
            isRequired
            isInvalid={!!errors.city}
            errorMessage={errors.city}
          />

          <div className="field">
            <label className="field-label" htmlFor="billing-country">
              Country
            </label>
            <select
              id="billing-country"
              ref={countryRef}
              className="field-select"
              value={draft.country}
              onChange={(event) => update("country", event.target.value)}
              required
              aria-invalid={!!errors.country}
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
              <p id="billing-country-error" className="field-error">
                {errors.country}
              </p>
            )}
          </div>

          <div>
            <Button type="submit" variant="primary">
              Save address
            </Button>
          </div>
        </Stack>
      </form>
    </main>
  );
}
