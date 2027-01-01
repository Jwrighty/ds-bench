import "./billing.css";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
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
import { countries } from "./countries";

export type BillingAddress = {
  companyName: string;
  city: string;
  country: string;
};

type Errors = Partial<Record<keyof BillingAddress, string>>;

const emptyAddress: BillingAddress = { companyName: "", city: "", country: "" };

function validate(values: BillingAddress): Errors {
  const errors: Errors = {};
  if (!values.companyName.trim()) errors.companyName = "Enter a company name.";
  if (!values.city.trim()) errors.city = "Enter a city.";
  if (!values.country) errors.country = "Choose a country.";
  return errors;
}

export function BillingAddressForm() {
  const [values, setValues] = useState<BillingAddress>(emptyAddress);
  const [saved, setSaved] = useState<BillingAddress | null>(null);
  // Errors are only shown after a save attempt, then update live as the person fixes them.
  const [submitCount, setSubmitCount] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const countryId = useId();
  const countryErrorId = `${countryId}-error`;

  const errors = submitCount > 0 ? validate(values) : {};

  // After a failed save, move focus to the first field that needs fixing.
  useEffect(() => {
    if (submitCount === 0) return;
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [submitCount]);

  function setField(field: keyof BillingAddress, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitCount((count) => count + 1);
    if (Object.keys(validate(values)).length > 0) return;
    setSaved({
      companyName: values.companyName.trim(),
      city: values.city.trim(),
      country: values.country,
    });
  }

  return (
    <Stack gap="lg">
      <Card padding="lg">
        {/* noValidate: our inline messages handle validation, not the browser's popups. */}
        <form ref={formRef} noValidate onSubmit={handleSubmit}>
          <Stack gap="lg">
            <TextField
              label="Company name"
              isRequired
              validationBehavior="aria"
              value={values.companyName}
              onChange={(value) => setField("companyName", value)}
              isInvalid={Boolean(errors.companyName)}
              errorMessage={errors.companyName}
            />
            <TextField
              label="City"
              isRequired
              validationBehavior="aria"
              value={values.city}
              onChange={(value) => setField("city", value)}
              isInvalid={Boolean(errors.city)}
              errorMessage={errors.city}
            />
            <div className="billing-select-field">
              <label className="billing-select-label" htmlFor={countryId}>
                Country
              </label>
              <select
                id={countryId}
                className="billing-select"
                required
                value={values.country}
                aria-invalid={errors.country ? true : undefined}
                aria-describedby={errors.country ? countryErrorId : undefined}
                onChange={(event) => setField("country", event.target.value)}
              >
                <option value="">Select a country</option>
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
              {errors.country && (
                <Text id={countryErrorId} as="p" size="sm" tone="danger">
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
      </Card>

      {saved && (
        <Card padding="lg" role="status">
          <CardHeader>
            <Heading level={2} size="sm">
              Saved billing address
            </Heading>
          </CardHeader>
          <CardBody>
            <dl className="billing-summary">
              <dt>Company</dt>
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
  );
}
