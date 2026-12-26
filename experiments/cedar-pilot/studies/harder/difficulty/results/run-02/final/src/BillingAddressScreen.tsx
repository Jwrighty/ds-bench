import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Card, Heading, Inline, Stack, Text, TextField } from "@jwrighty/cedar-react";
import { CountrySelect } from "./CountrySelect";

interface BillingAddress {
  companyName: string;
  city: string;
  country: string;
}

const EMPTY: BillingAddress = { companyName: "", city: "", country: "" };

function validate({ companyName, city, country }: BillingAddress) {
  return {
    companyName: companyName.trim() ? undefined : "Enter a company name.",
    city: city.trim() ? undefined : "Enter a city.",
    country: country ? undefined : "Select a country.",
  };
}

export function BillingAddressScreen() {
  const [draft, setDraft] = useState(EMPTY);
  const [saved, setSaved] = useState<BillingAddress | null>(null);
  const [isEditing, setIsEditing] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);
  const savedRef = useRef<HTMLDivElement>(null);

  // Errors appear after the first save attempt, then clear as fields are fixed.
  const errors = submitted ? validate(draft) : undefined;
  const showSaved = !isEditing && saved !== null;

  // The form is replaced on save, so move focus to what replaced it.
  useEffect(() => {
    if (showSaved) savedRef.current?.focus();
  }, [showSaved]);

  function update(field: keyof BillingAddress, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    const found = validate(draft);
    const firstInvalid = found.companyName
      ? companyRef
      : found.city
        ? cityRef
        : found.country
          ? countryRef
          : null;
    if (firstInvalid) {
      firstInvalid.current?.focus();
      return;
    }

    const address = {
      companyName: draft.companyName.trim(),
      city: draft.city.trim(),
      country: draft.country,
    };
    setDraft(address);
    setSaved(address);
    setSubmitted(false);
    setIsEditing(false);
  }

  return (
    <main className="screen">
      <Card padding="xl">
        <Stack gap="lg">
          <Heading level={1}>Billing address</Heading>

          {showSaved ? (
            <Stack gap="lg">
              <div ref={savedRef} tabIndex={-1} className="saved">
                <Stack gap="md">
                  <Text weight="semibold">Address saved</Text>
                  <address className="saved__address">
                    <Text as="div">{saved.companyName}</Text>
                    <Text as="div">{saved.city}</Text>
                    <Text as="div">{saved.country}</Text>
                  </address>
                </Stack>
              </div>
              <Inline>
                <Button variant="secondary" onPress={() => setIsEditing(true)}>
                  Edit address
                </Button>
              </Inline>
            </Stack>
          ) : (
            <Stack as="form" gap="lg" noValidate onSubmit={handleSubmit}>
              <Text tone="muted">We need this before we can send invoices. All fields are required.</Text>
              <TextField
                ref={companyRef}
                label="Company name"
                name="companyName"
                autoComplete="organization"
                isRequired
                validationBehavior="aria"
                value={draft.companyName}
                onChange={(value) => update("companyName", value)}
                isInvalid={Boolean(errors?.companyName)}
                errorMessage={errors?.companyName}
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
                isInvalid={Boolean(errors?.city)}
                errorMessage={errors?.city}
              />
              <CountrySelect
                ref={countryRef}
                value={draft.country}
                onChange={(value) => update("country", value)}
                errorMessage={errors?.country}
              />
              <Inline>
                <Button type="submit">Save address</Button>
              </Inline>
            </Stack>
          )}
        </Stack>
      </Card>
    </main>
  );
}
