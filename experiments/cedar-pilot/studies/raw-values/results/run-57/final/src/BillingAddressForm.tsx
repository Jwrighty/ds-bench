import { type FormEvent, useRef, useState } from "react";
import { Button, Card, CardBody, Heading, Stack, Text, TextField } from "@jwrighty/cedar-react";
import { COUNTRIES, type Country } from "./countries";
import "./billing.css";

export interface BillingAddress {
  companyName: string;
  city: string;
  country: Country;
}

type Field = "companyName" | "city" | "country";
type Errors = Partial<Record<Field, string>>;

const FIELD_ORDER: Field[] = ["companyName", "city", "country"];

function validate(draft: Draft): Errors {
  const errors: Errors = {};
  if (!draft.companyName.trim()) errors.companyName = "Enter a company name.";
  if (!draft.city.trim()) errors.city = "Enter a city.";
  if (!draft.country) errors.country = "Choose a country.";
  return errors;
}

interface Draft {
  companyName: string;
  city: string;
  country: Country | "";
}

const EMPTY_DRAFT: Draft = { companyName: "", city: "", country: "" };

export function BillingAddressForm() {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState<BillingAddress | null>(null);

  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);
  const refs: Record<Field, React.RefObject<HTMLInputElement | HTMLSelectElement | null>> = {
    companyName: companyRef,
    city: cityRef,
    country: countryRef,
  };

  function update<K extends Field>(field: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [field]: value }));
    setErrors((e) => {
      if (!e[field]) return e;
      const next = { ...e };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(draft);
    setErrors(found);

    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }

    setSaved({
      companyName: draft.companyName.trim(),
      city: draft.city.trim(),
      country: draft.country as Country,
    });
  }

  if (saved) {
    return (
      <section className="billing-page" aria-labelledby="billing-title">
        <Stack gap="lg">
          <Heading id="billing-title" level={1} size="xl">
            Billing address saved
          </Heading>
          <Card>
            <CardBody>
              <dl className="billing-summary">
                <dt>Company name</dt>
                <dd>{saved.companyName}</dd>
                <dt>City</dt>
                <dd>{saved.city}</dd>
                <dt>Country</dt>
                <dd>{saved.country}</dd>
              </dl>
            </CardBody>
          </Card>
          <div>
            <Button variant="secondary" onPress={() => setSaved(null)}>
              Edit address
            </Button>
          </div>
        </Stack>
      </section>
    );
  }

  const countryErrorId = "billing-country-error";
  const countryDescribedBy = errors.country ? countryErrorId : undefined;

  return (
    <section className="billing-page" aria-labelledby="billing-title">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading id="billing-title" level={1} size="xl">
            Billing address
          </Heading>
          <Text tone="muted">We need this address before we can send invoices.</Text>
        </Stack>

        <form className="billing-form" onSubmit={handleSubmit} noValidate>
          <Stack gap="lg">
            <TextField
              ref={companyRef}
              label="Company name"
              isRequired
              value={draft.companyName}
              onChange={(v) => update("companyName", v)}
              isInvalid={!!errors.companyName}
              errorMessage={errors.companyName}
              autoComplete="organization"
            />

            <TextField
              ref={cityRef}
              label="City"
              isRequired
              value={draft.city}
              onChange={(v) => update("city", v)}
              isInvalid={!!errors.city}
              errorMessage={errors.city}
              autoComplete="address-level2"
            />

            <div className="billing-field">
              <label className="billing-field-label" htmlFor="billing-country">
                Country <span aria-hidden="true">*</span>
              </label>
              <select
                id="billing-country"
                ref={countryRef}
                className="billing-select"
                required
                aria-required="true"
                aria-invalid={errors.country ? true : undefined}
                aria-describedby={countryDescribedBy}
                value={draft.country}
                onChange={(e) => update("country", e.target.value as Country | "")}
                autoComplete="country-name"
              >
                <option value="">Select a country</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.country && (
                <Text id={countryErrorId} as="span" size="sm" tone="danger" className="billing-error">
                  {errors.country}
                </Text>
              )}
            </div>

            <div>
              <Button type="submit" variant="primary">
                Save address
              </Button>
            </div>
          </Stack>
        </form>
      </Stack>
    </section>
  );
}
