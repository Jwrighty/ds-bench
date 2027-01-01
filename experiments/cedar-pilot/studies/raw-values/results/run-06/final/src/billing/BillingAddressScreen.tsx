import { useState, type FormEvent } from "react";
import {
  Button,
  Card,
  CardBody,
  Heading,
  Stack,
  Text,
  TextField,
} from "@jwrighty/cedar-react";
import { CountrySelect } from "./CountrySelect";
import {
  EMPTY_DRAFT,
  toBillingAddress,
  validateBillingAddress,
  type BillingAddress,
  type BillingAddressDraft,
  type BillingAddressErrors,
} from "./address";
import styles from "./billing.module.css";

const FIELD_IDS: Record<keyof BillingAddressDraft, string> = {
  company: "billing-company",
  city: "billing-city",
  country: "billing-country",
};

export function BillingAddressScreen() {
  const [draft, setDraft] = useState<BillingAddressDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<BillingAddressErrors>({});
  const [saved, setSaved] = useState<BillingAddress | null>(null);

  function updateDraft<K extends keyof BillingAddressDraft>(
    key: K,
    value: BillingAddressDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    // Clear a field's error as soon as the person fixes it.
    setErrors((current) => {
      if (current[key] === undefined) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateBillingAddress(draft);
    setErrors(nextErrors);

    const firstInvalid = (
      Object.keys(FIELD_IDS) as (keyof BillingAddressDraft)[]
    ).find((key) => nextErrors[key] !== undefined);

    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    setSaved(toBillingAddress(draft));
  }

  if (saved) {
    return (
      <Card>
        <CardBody>
          <Stack gap="md">
            <Heading>Billing address saved</Heading>
            <dl className={styles.summary}>
              <dt>Company</dt>
              <dd>{saved.company}</dd>
              <dt>City</dt>
              <dd>{saved.city}</dd>
              <dt>Country</dt>
              <dd>{saved.country}</dd>
            </dl>
            <div>
              <Button variant="secondary" onPress={() => setSaved(null)}>
                Edit address
              </Button>
            </div>
          </Stack>
        </CardBody>
      </Card>
    );
  }

  return (
    <Stack as="form" gap="md" noValidate onSubmit={handleSubmit}>
      <Heading>Billing address</Heading>
      <Text>We need this to send your invoices.</Text>

      <TextField
        id={FIELD_IDS.company}
        label="Company name"
        isRequired
        validationBehavior="aria"
        value={draft.company}
        onChange={(value) => updateDraft("company", value)}
        isInvalid={errors.company !== undefined}
        errorMessage={errors.company}
      />

      <TextField
        id={FIELD_IDS.city}
        label="City"
        isRequired
        validationBehavior="aria"
        value={draft.city}
        onChange={(value) => updateDraft("city", value)}
        isInvalid={errors.city !== undefined}
        errorMessage={errors.city}
      />

      <CountrySelect
        id={FIELD_IDS.country}
        label="Country"
        isRequired
        value={draft.country}
        onChange={(value) => updateDraft("country", value)}
        errorMessage={errors.country}
      />

      <div>
        <Button type="submit" variant="primary">
          Save address
        </Button>
      </div>
    </Stack>
  );
}
