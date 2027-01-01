import { type FormEvent, useState } from "react";
import { Button, Stack, TextField } from "@jwrighty/cedar-react";
import "./BillingAddressForm.css";
import {
  COUNTRIES,
  type BillingAddress,
  type BillingAddressDraft,
  type BillingAddressErrors,
  validateBillingAddress,
} from "./billingAddress";

interface BillingAddressFormProps {
  onSave: (address: BillingAddress) => void;
}

const EMPTY_DRAFT: BillingAddressDraft = {
  companyName: "",
  city: "",
  country: "",
};

export default function BillingAddressForm({ onSave }: BillingAddressFormProps) {
  const [draft, setDraft] = useState<BillingAddressDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<BillingAddressErrors>({});
  // Once the person has tried to save, errors update as they edit.
  const [attempted, setAttempted] = useState(false);

  function update(next: BillingAddressDraft) {
    setDraft(next);
    if (attempted) {
      setErrors(validateBillingAddress(next));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    const found = validateBillingAddress(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }
    onSave({
      companyName: draft.companyName.trim(),
      city: draft.city.trim(),
      country: draft.country as BillingAddress["country"],
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap="md">
        <TextField
          label="Company name"
          value={draft.companyName}
          onChange={(companyName) => update({ ...draft, companyName })}
          isRequired
          isInvalid={errors.companyName !== undefined}
          errorMessage={errors.companyName}
          autoComplete="organization"
        />
        <TextField
          label="City"
          value={draft.city}
          onChange={(city) => update({ ...draft, city })}
          isRequired
          isInvalid={errors.city !== undefined}
          errorMessage={errors.city}
          autoComplete="address-level2"
        />
        <div className="country-field">
          <label className="country-field__label" htmlFor="billing-country">
            Country <span aria-hidden="true">*</span>
          </label>
          <select
            id="billing-country"
            className="country-field__select"
            value={draft.country}
            required
            aria-required="true"
            aria-invalid={errors.country !== undefined}
            aria-describedby={
              errors.country !== undefined ? "billing-country-error" : undefined
            }
            autoComplete="country-name"
            onChange={(event) =>
              update({ ...draft, country: event.target.value })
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
          {errors.country !== undefined && (
            <p id="billing-country-error" className="country-field__error">
              {errors.country}
            </p>
          )}
        </div>
        <div>
          <Button type="submit" variant="primary">
            Save billing address
          </Button>
        </div>
      </Stack>
    </form>
  );
}
