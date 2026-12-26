import { useRef, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  Heading,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";
import { CountrySelect } from "./CountrySelect";

interface Address {
  company: string;
  city: string;
  country: string;
}

type Errors = Partial<Record<keyof Address, string>>;

const EMPTY: Address = { company: "", city: "", country: "" };

function validate(address: Address): Errors {
  const errors: Errors = {};
  if (!address.company) errors.company = "Enter a company name.";
  if (!address.city) errors.city = "Enter a city.";
  if (!address.country) errors.country = "Choose a country.";
  return errors;
}

export default function App() {
  const [draft, setDraft] = useState<Address>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState<Address | null>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);

  function update(field: keyof Address, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    // Clear the field's error as soon as it is edited.
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address: Address = {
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
    }
  }

  return (
    <main style={{ maxWidth: "28rem", margin: "0 auto", padding: "var(--semantic-space-inset-xl)" }}>
      <Stack gap="lg">
        <Heading level={1}>Billing address</Heading>

        <Card padding="lg">
          <form noValidate onSubmit={handleSubmit}>
            <Stack gap="lg">
              <TextField
                ref={companyRef}
                label="Company name"
                name="company"
                autoComplete="organization"
                value={draft.company}
                onChange={(value) => update("company", value)}
                isRequired
                validationBehavior="aria"
                isInvalid={Boolean(errors.company)}
                errorMessage={errors.company}
              />
              <TextField
                ref={cityRef}
                label="City"
                name="city"
                autoComplete="address-level2"
                value={draft.city}
                onChange={(value) => update("city", value)}
                isRequired
                validationBehavior="aria"
                isInvalid={Boolean(errors.city)}
                errorMessage={errors.city}
              />
              <CountrySelect
                ref={countryRef}
                value={draft.country}
                onChange={(value) => update("country", value)}
                errorMessage={errors.country}
              />
              <Button type="submit">Save address</Button>
            </Stack>
          </form>
        </Card>

        {/* The live region stays mounted so that the first save is announced. */}
        <div role="status">
          {saved && (
            <Card padding="lg">
              <Stack gap="sm">
                <Heading level={2} size="md">Saved address</Heading>
                <Text>{saved.company}</Text>
                <Text>{saved.city}</Text>
                <Text>{saved.country}</Text>
              </Stack>
            </Card>
          )}
        </div>
      </Stack>
    </main>
  );
}
