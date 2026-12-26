import { useRef, useState, type FormEvent } from "react";
import { Button, Heading, Stack, TextField } from "@jwrighty/cedar-react";
import { COUNTRIES } from "./countries";
import { SelectField } from "./SelectField";

export interface BillingAddress {
  companyName: string;
  city: string;
  country: string;
}

const EMPTY: BillingAddress = { companyName: "", city: "", country: "" };

function validate({ companyName, city, country }: BillingAddress) {
  return {
    companyName: companyName.trim() ? undefined : "Enter the company name.",
    city: city.trim() ? undefined : "Enter the city.",
    country: country ? undefined : "Choose a country.",
  };
}

interface BillingAddressFormProps {
  /** The previously saved address, when editing. */
  initialAddress?: BillingAddress;
  onSave: (address: BillingAddress) => void;
}

export function BillingAddressForm({
  initialAddress = EMPTY,
  onSave,
}: BillingAddressFormProps) {
  const [address, setAddress] = useState(initialAddress);
  const [hasTriedToSave, setHasTriedToSave] = useState(false);
  const companyNameRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const countryRef = useRef<HTMLSelectElement>(null);

  // Errors appear on the first save attempt, then clear as each field is fixed.
  const errors: Partial<ReturnType<typeof validate>> = hasTriedToSave
    ? validate(address)
    : {};

  const update = (field: keyof BillingAddress) => (value: string) =>
    setAddress((current) => ({ ...current, [field]: value }));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(address);
    setHasTriedToSave(true);

    if (found.companyName) companyNameRef.current?.focus();
    else if (found.city) cityRef.current?.focus();
    else if (found.country) countryRef.current?.focus();
    else {
      onSave({
        companyName: address.companyName.trim(),
        city: address.city.trim(),
        country: address.country,
      });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Stack gap="lg">
        <Heading level={1}>Billing address</Heading>
        <TextField
          ref={companyNameRef}
          label="Company name"
          name="companyName"
          autoComplete="organization"
          isRequired
          validationBehavior="aria"
          value={address.companyName}
          onChange={update("companyName")}
          isInvalid={Boolean(errors.companyName)}
          errorMessage={errors.companyName}
        />
        <TextField
          ref={cityRef}
          label="City"
          name="city"
          autoComplete="address-level2"
          isRequired
          validationBehavior="aria"
          value={address.city}
          onChange={update("city")}
          isInvalid={Boolean(errors.city)}
          errorMessage={errors.city}
        />
        <SelectField
          ref={countryRef}
          label="Country"
          name="country"
          autoComplete="country-name"
          required
          placeholder="Choose a country"
          options={COUNTRIES}
          value={address.country}
          onChange={update("country")}
          errorMessage={errors.country}
        />
        <Button type="submit">Save address</Button>
      </Stack>
    </form>
  );
}
