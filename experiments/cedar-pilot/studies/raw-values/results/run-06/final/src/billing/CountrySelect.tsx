import { COUNTRIES, type Country } from "./address";
import styles from "./billing.module.css";

type CountrySelectProps = {
  id: string;
  label: string;
  value: Country | "";
  onChange: (value: Country | "") => void;
  errorMessage?: string;
  isRequired?: boolean;
};

/**
 * Native select styled with Cedar textfield tokens. Cedar's catalog has no
 * Select, and Popover/Menu defer to Select for fixed lists, so this is the
 * app-local fallback. The native control opens its own list and does not
 * take over the page.
 */
export function CountrySelect({
  id,
  label,
  value,
  onChange,
  errorMessage,
  isRequired,
}: CountrySelectProps) {
  const errorId = `${id}-error`;
  const isInvalid = errorMessage !== undefined;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {isRequired ? <span aria-hidden="true"> *</span> : null}
      </label>
      <select
        id={id}
        className={styles.select}
        value={value}
        required={isRequired}
        aria-required={isRequired || undefined}
        aria-invalid={isInvalid || undefined}
        aria-describedby={isInvalid ? errorId : undefined}
        data-invalid={isInvalid || undefined}
        onChange={(event) => onChange(event.target.value as Country | "")}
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
      {isInvalid ? (
        <p id={errorId} className={styles.error}>
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
