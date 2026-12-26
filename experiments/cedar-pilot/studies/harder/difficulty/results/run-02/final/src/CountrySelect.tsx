import { useId, type Ref } from "react";
import { COUNTRIES } from "./countries";

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  errorMessage?: string;
  ref?: Ref<HTMLSelectElement>;
}

/**
 * Cedar has no select component, so this is a native <select> styled to match
 * Cedar's TextField. Replace it if Cedar gains one.
 */
export function CountrySelect({ value, onChange, errorMessage, ref }: CountrySelectProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="select-field">
      <label className="select-field__label" htmlFor={id}>
        Country
      </label>
      <select
        ref={ref}
        id={id}
        className="select-field__control"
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
        <span className="select-field__error" id={errorId}>
          {errorMessage}
        </span>
      )}
    </div>
  );
}
