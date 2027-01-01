import { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Heading,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";
import { CountrySelect } from "./CountrySelect";

export interface BillingAddress {
  companyName: string;
  city: string;
  country: string;
}

type BillingErrors = Partial<Record<keyof BillingAddress, string>>;

const EMPTY_DRAFT: BillingAddress = { companyName: "", city: "", country: "" };

function validate(draft: BillingAddress): BillingErrors {
  const errors: BillingErrors = {};
  if (!draft.companyName.trim()) errors.companyName = "Company name is required.";
  if (!draft.city.trim()) errors.city = "City is required.";
  if (!draft.country) errors.country = "Country is required.";
  return errors;
}

export default function BillingAddressScreen() {
  const [draft, setDraft] = useState<BillingAddress>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<BillingErrors>({});
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);
  const [savedAddress, setSavedAddress] = useState<BillingAddress | null>(null);

  function updateField<K extends keyof BillingAddress>(key: K, value: string) {
    const next = { ...draft, [key]: value };
    setDraft(next);
    // After a failed save, keep error messages in step with the fields.
    if (hasAttemptedSave) setErrors(validate(next));
  }

  function handleSave() {
    setHasAttemptedSave(true);
    const found = validate(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setSavedAddress(null);
      return;
    }
    setSavedAddress({
      companyName: draft.companyName.trim(),
      city: draft.city.trim(),
      country: draft.country,
    });
  }

  return (
    <main className="billing-page">
      <div className="billing-page__content">
        <Card>
          <CardHeader>
            <Heading level={1} size="lg">
              Billing address
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack gap="md">
              <TextField
                label="Company name"
                isRequired
                value={draft.companyName}
                onChange={(value) => updateField("companyName", value)}
                isInvalid={Boolean(errors.companyName)}
                errorMessage={errors.companyName}
              />
              <TextField
                label="City"
                isRequired
                value={draft.city}
                onChange={(value) => updateField("city", value)}
                isInvalid={Boolean(errors.city)}
                errorMessage={errors.city}
              />
              <CountrySelect
                label="Country"
                value={draft.country}
                onChange={(value) => updateField("country", value)}
                errorMessage={errors.country}
              />
            </Stack>
          </CardBody>
          <CardFooter>
            <Button variant="primary" onPress={handleSave}>
              Save address
            </Button>
          </CardFooter>
        </Card>

        {savedAddress && (
          <Card>
            <CardHeader>
              <Heading level={2} size="sm">
                Saved billing address
              </Heading>
            </CardHeader>
            <CardBody>
              <Stack gap="sm">
                <Text>{savedAddress.companyName}</Text>
                <Text>{savedAddress.city}</Text>
                <Text>{savedAddress.country}</Text>
              </Stack>
            </CardBody>
          </Card>
        )}
      </div>
    </main>
  );
}
