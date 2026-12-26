import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Card, Heading, Stack, Text, TextField } from "@jwrighty/cedar-react";
import { CountryField } from "./CountryField";
import "./App.css";

interface BillingAddress {
  company: string;
  city: string;
  country: string;
}

type Errors = Partial<Record<keyof BillingAddress, string>>;

const EMPTY: BillingAddress = { company: "", city: "", country: "" };

function validate({ company, city, country }: BillingAddress): Errors {
  const errors: Errors = {};
  if (!company) errors.company = "Enter a company name.";
  if (!city) errors.city = "Enter a city.";
  if (!country) errors.country = "Select a country.";
  return errors;
}

export default function App() {
  const [draft, setDraft] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState<BillingAddress | null>(null);
  const [isEditing, setIsEditing] = useState(true);

  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);
  const savedHeadingRef = useRef<HTMLHeadingElement>(null);
  const wasEditing = useRef(isEditing);

  // Move focus along with the view, but leave it alone on first load.
  useEffect(() => {
    if (wasEditing.current === isEditing) return;
    wasEditing.current = isEditing;
    (isEditing ? companyRef : savedHeadingRef).current?.focus();
  }, [isEditing]);

  function update(field: keyof BillingAddress, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const address: BillingAddress = {
      company: draft.company.trim(),
      city: draft.city.trim(),
      country: draft.country,
    };
    const found = validate(address);
    setErrors(found);

    if (found.company) companyRef.current?.focus();
    else if (found.city) cityRef.current?.focus();
    else if (found.country) countryRef.current?.focus();
    else {
      setDraft(address);
      setSaved(address);
      setIsEditing(false);
    }
  }

  return (
    <main className="page">
      <Card padding="lg">
        {isEditing || !saved ? (
          <Stack as="form" gap="lg" noValidate onSubmit={save}>
            <Heading level={1}>Billing address</Heading>
            <Text tone="muted">We need this before we can send invoices. All fields are required.</Text>
            <TextField
              ref={companyRef}
              label="Company name"
              name="company"
              autoComplete="organization"
              isRequired
              validationBehavior="aria"
              value={draft.company}
              onChange={(value) => update("company", value)}
              isInvalid={Boolean(errors.company)}
              errorMessage={errors.company}
            />
            <TextField
              ref={cityRef}
              label="City"
              name="city"
              autoComplete="address-level2"
              isRequired
              validationBehavior="aria"
              value={draft.city}
              onChange={(value) => update("city", value)}
              isInvalid={Boolean(errors.city)}
              errorMessage={errors.city}
            />
            <CountryField
              ref={countryRef}
              value={draft.country}
              onChange={(value) => update("country", value)}
              errorMessage={errors.country}
            />
            <Button type="submit">Save address</Button>
          </Stack>
        ) : (
          <Stack gap="lg">
            <Heading level={1} ref={savedHeadingRef} tabIndex={-1}>
              Billing address saved
            </Heading>
            <address className="saved-address">
              <Text as="span" weight="semibold">
                {saved.company}
              </Text>
              <Text as="span">{saved.city}</Text>
              <Text as="span">{saved.country}</Text>
            </address>
            <Button variant="secondary" onPress={() => setIsEditing(true)}>
              Edit address
            </Button>
          </Stack>
        )}
      </Card>
    </main>
  );
}
