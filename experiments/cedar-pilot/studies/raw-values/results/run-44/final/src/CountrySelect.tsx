import { useId } from "react";
import { COUNTRIES } from "./countries";
import "./billing.css";

interface CountrySelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  errorMessage?: string;
}

// App-local wrapper: Cedar's public catalog has no Select, so this uses a
// native <select> (closed by default, so the list never takes over the screen)
// styled with Cedar tokens.
export function CountrySelect({ label, value, onChange, errorMessage }: CountrySelectProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="country-select">
      <label className="country-select__label" htmlFor={id}>
        {label} <span aria-hidden="true">*</span>
      </label>
      <select
        id={id}
        className="country-select__control"
        value={value}
        required
        aria-required="true"
        aria-invalid={errorMessage ? true : undefined}
        aria-describedby={errorMessage ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Select a country</option>
        {COUNTRIES.map((country) => (
          <option key={country} value={country}>
            {country}
          </option>
        ))}
      </select>
      {errorMessage && (
        <p id={errorId} className="country-select__error">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
