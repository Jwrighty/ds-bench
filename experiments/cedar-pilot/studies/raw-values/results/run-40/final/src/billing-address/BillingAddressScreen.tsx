import { useId, useRef, useState, type FormEvent } from "react";
import { Button, Card, Heading, Stack, Text, TextField } from "@jwrighty/cedar-react";
import { COUNTRIES } from "./countries";
import {
  EMPTY_ADDRESS,
  validateBillingAddress,
  type BillingAddress,
  type BillingAddressErrors,
} from "./validate";
import "./billing-address.css";

export function BillingAddressScreen() {
  const [draft, setDraft] = useState<BillingAddress>(EMPTY_ADDRESS);
  const [saved, setSaved] = useState<BillingAddress | null>(null);
  // Errors only appear after the first save attempt, then update live as the person fixes them.
  const [attempted, setAttempted] = useState(false);

  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);
  const countryId = useId();
  const countryErrorId = useId();

  const errors: BillingAddressErrors = attempted ? validateBillingAddress(draft) : {};

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);

    const found = validateBillingAddress(draft);
    if (found.companyName) {
      companyRef.current?.focus();
    } else if (found.city) {
      cityRef.current?.focus();
    } else if (found.country) {
      countryRef.current?.focus();
    }
    if (Object.keys(found).length > 0) return;

    setSaved({
      companyName: draft.companyName.trim(),
      city: draft.city.trim(),
      country: draft.country,
    });
  }

  function handleEdit() {
    setAttempted(false);
    setSaved(null);
  }

  if (saved) {
    return (
      <main className="billing-page">
        <div className="billing-page__inner">
          <Heading level={1} size="xl">
            Billing address
          </Heading>
          <Card padding="lg" className="billing-panel">
            <Stack gap="md">
              <Heading level={2} size="sm">
                Saved billing address
              </Heading>
              <dl className="billing-summary">
                <dt>Company name</dt>
                <dd>{saved.companyName}</dd>
                <dt>City</dt>
                <dd>{saved.city}</dd>
                <dt>Country</dt>
                <dd>{saved.country}</dd>
              </dl>
              <div>
                <Button variant="ghost" size="md" onPress={handleEdit}>
                  Edit address
                </Button>
              </div>
            </Stack>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="billing-page">
      <div className="billing-page__inner">
        <Heading level={1} size="xl">
          Billing address
        </Heading>
        <Card padding="lg" className="billing-panel">
          <form className="billing-form" onSubmit={handleSubmit} noValidate>
            <Stack gap="lg">
              <TextField
                ref={companyRef}
                label="Company name"
                value={draft.companyName}
                onChange={(companyName) => setDraft((d) => ({ ...d, companyName }))}
                isRequired
                validationBehavior="aria"
                isInvalid={Boolean(errors.companyName)}
                errorMessage={errors.companyName}
              />

              <TextField
                ref={cityRef}
                label="City"
                value={draft.city}
                onChange={(city) => setDraft((d) => ({ ...d, city }))}
                isRequired
                validationBehavior="aria"
                isInvalid={Boolean(errors.city)}
                errorMessage={errors.city}
              />

              <div className="billing-select">
                <label className="billing-select__label" htmlFor={countryId}>
                  Country
                </label>
                <select
                  id={countryId}
                  ref={countryRef}
                  className="billing-select__control"
                  value={draft.country}
                  onChange={(event) =>
                    setDraft((d) => ({
                      ...d,
                      country: event.target.value as BillingAddress["country"],
                    }))
                  }
                  aria-required="true"
                  aria-invalid={errors.country ? true : undefined}
                  aria-describedby={errors.country ? countryErrorId : undefined}
                  data-invalid={errors.country ? "" : undefined}
                >
                  <option value="">Select a country</option>
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                {errors.country && (
                  <Text as="p" size="sm" tone="danger" id={countryErrorId} className="billing-select__error">
                    {errors.country}
                  </Text>
                )}
              </div>

              <div>
                <Button type="submit" variant="primary" size="md">
                  Save address
                </Button>
              </div>
            </Stack>
          </form>
        </Card>
      </div>
    </main>
  );
}
