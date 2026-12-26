import { forwardRef, useId } from "react";
import { Stack, Text } from "@jwrighty/cedar-react";
import { COUNTRIES } from "./countries";

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  errorMessage?: string;
}

// Cedar has no select component yet, so this is a native <select> styled with
// Cedar tokens to sit alongside TextField.
export const CountrySelect = forwardRef<HTMLSelectElement, CountrySelectProps>(
  function CountrySelect({ value, onChange, errorMessage }, ref) {
    const id = useId();
    const errorId = `${id}-error`;

    return (
      <Stack gap="sm">
        <label className="country-label" htmlFor={id}>
          Country
        </label>
        <select
          ref={ref}
          id={id}
          className="country-select"
          name="country"
          autoComplete="country-name"
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={errorMessage ? true : undefined}
          aria-describedby={errorMessage ? errorId : undefined}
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
          <Text as="span" size="sm" tone="danger" id={errorId}>
            {errorMessage}
          </Text>
        )}
      </Stack>
    );
  },
);
