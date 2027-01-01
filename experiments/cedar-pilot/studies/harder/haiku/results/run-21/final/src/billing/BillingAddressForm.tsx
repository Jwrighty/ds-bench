import { useRef, useState, type FormEvent } from "react";
import { Button, Heading, Stack, TextField } from "@jwrighty/cedar-react";
import { COUNTRIES } from "./countries";
import {
  validateBillingAddress,
  type BillingAddress,
  type BillingAddressErrors,
  type BillingAddressField,
} from "./billingAddress";
import "./billing.css";

const EMPTY_DRAFT: BillingAddress = { companyName: "", city: "", country: "" };

export function BillingAddressForm() {
  const [draft, setDraft] = useState<BillingAddress>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<BillingAddressErrors>({});
  const [saved, setSaved] = useState<BillingAddress | null>(null);
  const [status, setStatus] = useState<string>("");

  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);

  function updateField(field: BillingAddressField, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    // Drop the message for a field once the person starts correcting it.
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found = validateBillingAddress(draft);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setStatus("");
      const firstInvalid = found.companyName
        ? companyRef.current
        : found.city
          ? cityRef.current
          : countryRef.current;
      firstInvalid?.focus();
      return;
    }

    setSaved({
      companyName: draft.companyName.trim(),
      city: draft.city.trim(),
      country: draft.country,
    });
    setStatus("Billing address saved.");
  }

  return (
    <Stack gap="lg">
      <form noValidate onSubmit={handleSubmit}>
        <Stack gap="md">
          <TextField
            ref={companyRef}
            label="Company name"
            value={draft.companyName}
            onChange={(value) => updateField("companyName", value)}
            isRequired
            validationBehavior="aria"
            isInvalid={Boolean(errors.companyName)}
            errorMessage={errors.companyName}
            autoComplete="organization"
          />

          <TextField
            ref={cityRef}
            label="City"
            value={draft.city}
            onChange={(value) => updateField("city", value)}
            isRequired
            validationBehavior="aria"
            isInvalid={Boolean(errors.city)}
            errorMessage={errors.city}
            autoComplete="address-level2"
          />

          <div className="billing-field">
            <label htmlFor="billing-country" className="billing-label">
              Country
            </label>
            <select
              id="billing-country"
              ref={countryRef}
              className="billing-select"
              value={draft.country}
              onChange={(event) => updateField("country", event.target.value)}
              aria-required="true"
              aria-invalid={Boolean(errors.country)}
              aria-describedby={errors.country ? "billing-country-error" : undefined}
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
              <p id="billing-country-error" className="billing-error">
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

      {status && (
        <p role="status" className="billing-status">
          {status}
        </p>
      )}

      {saved && (
        <section className="billing-saved" aria-labelledby="saved-billing-address">
          <Heading id="saved-billing-address" level={2} size="sm">
            Saved billing address
          </Heading>
          <dl>
            <dt>Company</dt>
            <dd>{saved.companyName}</dd>
            <dt>City</dt>
            <dd>{saved.city}</dd>
            <dt>Country</dt>
            <dd>{saved.country}</dd>
          </dl>
        </section>
      )}
    </Stack>
  );
}
