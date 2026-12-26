import { useId, type Ref, type SelectHTMLAttributes } from "react";
import { Text } from "@jwrighty/cedar-react";
import "./SelectField.css";

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "value" | "onChange"> {
  label: string;
  /** Shown while nothing is chosen. It cannot be picked. */
  placeholder: string;
  options: readonly string[];
  /** The chosen option, or "" for none. */
  value: string;
  onChange: (value: string) => void;
  errorMessage?: string;
  ref?: Ref<HTMLSelectElement>;
}

/**
 * Cedar has no select component, so this is a native `<select>` styled with
 * Cedar tokens to match `TextField`.
 */
export function SelectField({
  label,
  placeholder,
  options,
  value,
  onChange,
  errorMessage,
  ...props
}: SelectFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="select-field">
      <label className="select-field__label" htmlFor={id}>
        {label}
      </label>
      <select
        {...props}
        id={id}
        className="select-field__control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={errorMessage ? true : undefined}
        aria-describedby={errorMessage ? errorId : undefined}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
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
