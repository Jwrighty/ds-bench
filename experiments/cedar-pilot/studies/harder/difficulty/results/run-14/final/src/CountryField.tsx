import { useId, type Ref } from "react";
import { Text } from "@jwrighty/cedar-react";
import { COUNTRIES } from "./countries";

interface CountryFieldProps {
  value: string;
  onChange: (value: string) => void;
  errorMessage?: string;
  ref?: Ref<HTMLSelectElement>;
}

// Cedar has no select component, so this is a native <select> styled with
// Cedar tokens to match TextField.
export function CountryField({ value, onChange, errorMessage, ref }: CountryFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="country-field">
      <label className="country-field__label" htmlFor={id}>
        Country
      </label>
      <select
        ref={ref}
        id={id}
        className="country-field__select"
        name="country"
        autoComplete="country-name"
        required
        aria-invalid={errorMessage ? true : undefined}
        aria-describedby={errorMessage ? errorId : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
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
      {errorMessage && (
        <Text as="span" id={errorId} size="sm" tone="danger">
          {errorMessage}
        </Text>
      )}
    </div>
  );
}
