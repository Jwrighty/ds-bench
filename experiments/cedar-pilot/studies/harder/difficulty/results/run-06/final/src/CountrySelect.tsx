import { useId, type Ref } from "react";
import { Text } from "@jwrighty/cedar-react";
import "./CountrySelect.css";

const COUNTRIES = [
  "Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Chile",
  "Colombia", "Czechia", "Denmark", "Estonia", "Finland", "France", "Germany",
  "Greece", "Hungary", "Iceland", "India", "Ireland", "Italy", "Japan", "Kenya",
  "Latvia", "Lithuania", "Mexico", "Netherlands", "New Zealand", "Norway",
  "Poland", "Portugal", "Romania", "Singapore", "Slovakia", "Slovenia",
  "South Africa", "South Korea", "Spain", "Sweden", "Switzerland",
  "United Kingdom",
];

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  errorMessage?: string;
  ref?: Ref<HTMLSelectElement>;
}

// Cedar has no select component, so this is a native <select> styled with
// Cedar tokens to match TextField.
export function CountrySelect({ value, onChange, errorMessage, ref }: CountrySelectProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="country-field">
      <label htmlFor={id} className="country-field__label">
        Country
      </label>
      <select
        ref={ref}
        id={id}
        name="country"
        autoComplete="country-name"
        className="country-field__select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-required="true"
        aria-invalid={errorMessage ? true : undefined}
        aria-describedby={errorMessage ? errorId : undefined}
      >
        <option value="" disabled>
          Choose a country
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
    </div>
  );
}
