import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  rightAdornment?: ReactNode;
  containerClassName?: string;
}

export function Input({
  label,
  hint,
  error,
  rightAdornment,
  containerClassName,
  className,
  id,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div
      className={
        containerClassName ? `ui-field ${containerClassName}` : 'ui-field'
      }
    >
      {label ? (
        <label className="ui-label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <div className={error ? 'ui-input-wrap has-error' : 'ui-input-wrap'}>
        <input
          id={inputId}
          className={className ? `ui-input ${className}` : 'ui-input'}
          aria-invalid={Boolean(error)}
          {...rest}
        />
        {rightAdornment ? (
          <div className="ui-input-adornment">{rightAdornment}</div>
        ) : null}
      </div>
      {error ? (
        <span className="ui-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="ui-hint">{hint}</span>
      ) : null}
    </div>
  );
}
