import { useId, useState, type FormEvent, type CSSProperties } from "react";
import { Button, Card, CardBody, Heading, Stack, Text, TextField } from "@jwrighty/cedar-react";
import {
  COUNTRIES,
  validateBillingAddress,
  type BillingAddress,
  type BillingAddressErrors,
} from "./billingAddress";

const EMPTY: BillingAddress = { companyName: "", city: "", country: "" };

const selectStyle: CSSProperties = {
  height: "var(--component-textfield-height)",
  padding: "0 var(--component-textfield-padding-inline)",
  fontFamily: "inherit",
  fontSize: "var(--component-textfield-font-size)",
  color: "var(--semantic-color-text-default)",
  background: "var(--semantic-color-surface-raised)",
  border: "var(--semantic-border-width) solid var(--semantic-color-border-default)",
  borderRadius: "var(--base-radius-md)",
  width: "100%",
};

const errorStyle: CSSProperties = {
  color: "var(--semantic-color-text-danger)",
  fontSize: "var(--component-text-font-size-sm)",
  margin: 0,
};

interface BillingAddressFormProps {
  initial?: BillingAddress;
  onSave: (address: BillingAddress) => void;
  onCancel?: () => void;
}

export function BillingAddressForm({ initial = EMPTY, onSave, onCancel }: BillingAddressFormProps) {
  const [values, setValues] = useState<BillingAddress>(initial);
  const [errors, setErrors] = useState<BillingAddressErrors>({});
  const countryId = useId();
  const countryErrorId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateBillingAddress(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSave({
      companyName: values.companyName.trim(),
      city: values.city.trim(),
      country: values.country,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Billing address">
      <Stack gap="md">
        <TextField
          label="Company name"
          isRequired
          isInvalid={!!errors.companyName}
          errorMessage={errors.companyName}
          value={values.companyName}
          onChange={(companyName) => setValues((v) => ({ ...v, companyName }))}
          autoComplete="organization"
        />
        <TextField
          label="City"
          isRequired
          isInvalid={!!errors.city}
          errorMessage={errors.city}
          value={values.city}
          onChange={(city) => setValues((v) => ({ ...v, city }))}
          autoComplete="address-level2"
        />
        <Stack gap="sm">
          <label htmlFor={countryId}>
            <Text as="span" size="sm" tone="default">
              Country <span aria-hidden="true">*</span>
            </Text>
          </label>
          <select
            id={countryId}
            name="country"
            required
            aria-required="true"
            aria-invalid={errors.country ? true : undefined}
            aria-describedby={errors.country ? countryErrorId : undefined}
            style={selectStyle}
            value={values.country}
            onChange={(event) => setValues((v) => ({ ...v, country: event.target.value }))}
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
            <p id={countryErrorId} style={errorStyle}>
              {errors.country}
            </p>
          )}
        </Stack>
        <Stack gap="sm" as="div">
          <Button type="submit" variant="primary">
            Save address
          </Button>
          {onCancel && (
            <Button type="button" variant="ghost" onPress={onCancel}>
              Cancel
            </Button>
          )}
        </Stack>
      </Stack>
    </form>
  );
}

export function SavedBillingAddress({
  address,
  onEdit,
}: {
  address: BillingAddress;
  onEdit: () => void;
}) {
  return (
    <Stack gap="md">
      <Heading level={2}>Billing address saved</Heading>
      <Card>
        <CardBody>
          <Stack gap="sm">
            <Text as="p">{address.companyName}</Text>
            <Text as="p">{address.city}</Text>
            <Text as="p">{address.country}</Text>
          </Stack>
        </CardBody>
      </Card>
      <div>
        <Button type="button" variant="secondary" onPress={onEdit}>
          Edit address
        </Button>
      </div>
    </Stack>
  );
}
