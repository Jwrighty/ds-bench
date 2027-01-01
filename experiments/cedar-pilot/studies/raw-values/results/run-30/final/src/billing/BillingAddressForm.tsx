import { useId, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Heading,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";
import { COUNTRIES, type Country } from "./countries";
import "./billing.css";

export type BillingAddress = {
  companyName: string;
  city: string;
  country: Country;
};

type FormValues = {
  companyName: string;
  city: string;
  country: Country | "";
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const EMPTY_VALUES: FormValues = { companyName: "", city: "", country: "" };

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.companyName.trim()) {
    errors.companyName = "Enter a company name.";
  }
  if (!values.city.trim()) {
    errors.city = "Enter a city.";
  }
  if (!values.country) {
    errors.country = "Choose a country.";
  }
  return errors;
}

export default function BillingAddressForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saved, setSaved] = useState<BillingAddress | null>(null);
  const countryId = useId();
  const countryErrorId = useId();

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !values.country) {
      setSaved(null);
      return;
    }
    setSaved({
      companyName: values.companyName.trim(),
      city: values.city.trim(),
      country: values.country,
    });
  }

  return (
    <main className="billing-page">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="lg">
            Billing address
          </Heading>
          <Text tone="muted">
            We use this address to send your invoices.
          </Text>
        </Stack>

        <form className="billing-form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Company name"
            value={values.companyName}
            onChange={(value) => update("companyName", value)}
            isRequired
            isInvalid={Boolean(errors.companyName)}
            errorMessage={errors.companyName}
            autoComplete="organization"
          />

          <TextField
            label="City"
            value={values.city}
            onChange={(value) => update("city", value)}
            isRequired
            isInvalid={Boolean(errors.city)}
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
              required
              aria-required="true"
              aria-invalid={errors.country ? "true" : undefined}
              aria-describedby={errors.country ? countryErrorId : undefined}
              autoComplete="country-name"
              onChange={(event) =>
                update("country", event.currentTarget.value as Country | "")
              }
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
              <span id={countryErrorId} className="billing-field-error">
                {errors.country}
              </span>
            )}
          </div>

          <div className="billing-actions">
            <Button type="submit" variant="primary">
              Save address
            </Button>
          </div>
        </form>

        {saved && (
          <Card className="billing-saved">
            <CardHeader>
              <Heading level={2} size="sm">
                Saved billing address
              </Heading>
            </CardHeader>
            <CardBody>
              <dl>
                <dt>Company name</dt>
                <dd>{saved.companyName}</dd>
                <dt>City</dt>
                <dd>{saved.city}</dd>
                <dt>Country</dt>
                <dd>{saved.country}</dd>
              </dl>
            </CardBody>
          </Card>
        )}
      </Stack>
    </main>
  );
}
