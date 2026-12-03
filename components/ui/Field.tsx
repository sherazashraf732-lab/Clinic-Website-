import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

function FieldShell({
  inputId,
  label,
  error,
  hint,
  required,
  children,
}: {
  inputId: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={inputId} className="field-label">
        {label}
        {required ? (
          <span className="ml-1 text-accent-text" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${inputId}-hint`} className="field-hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field-error" id={`${inputId}-error`} role="alert">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

type CommonProps = {
  label: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
};

export const Input = forwardRef<
  HTMLInputElement,
  CommonProps & InputHTMLAttributes<HTMLInputElement>
>(function Input(
  { label, error, hint, containerClassName, id, required, className, ...props },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <div className={containerClassName}>
      <FieldShell
        inputId={inputId}
        label={label}
        error={error}
        hint={hint}
        required={required}
      >
        <input
          ref={ref}
          id={inputId}
          className={cn("field-input", className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
          }
          required={required}
          {...props}
        />
      </FieldShell>
    </div>
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  CommonProps & TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea(
  { label, error, hint, containerClassName, id, required, className, rows = 5, ...props },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <div className={containerClassName}>
      <FieldShell
        inputId={inputId}
        label={label}
        error={error}
        hint={hint}
        required={required}
      >
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          className={cn("field-input resize-y", className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
          }
          required={required}
          {...props}
        />
      </FieldShell>
    </div>
  );
});

export const Select = forwardRef<
  HTMLSelectElement,
  CommonProps & SelectHTMLAttributes<HTMLSelectElement>
>(function Select(
  { label, error, hint, containerClassName, id, required, className, children, ...props },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <div className={containerClassName}>
      <FieldShell
        inputId={inputId}
        label={label}
        error={error}
        hint={hint}
        required={required}
      >
        <select
          ref={ref}
          id={inputId}
          className={cn("field-input appearance-none pr-10", className)}
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230F1A17' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 12px center",
            backgroundSize: "14px",
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
          }
          required={required}
          {...props}
        >
          {children}
        </select>
      </FieldShell>
    </div>
  );
});

export const Checkbox = forwardRef<
  HTMLInputElement,
  { label: ReactNode; error?: string } & InputHTMLAttributes<HTMLInputElement>
>(function Checkbox({ label, error, id, className, ...props }, ref) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          className={cn(
            "mt-0.5 h-5 w-5 shrink-0 cursor-pointer appearance-none rounded-xs border border-ink/30 bg-paper checked:border-accent checked:bg-accent",
            "checked:bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23F4F3EC' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6L9 17l-5-5'/%3E%3C/svg%3E\")] checked:bg-[length:14px] checked:bg-center checked:bg-no-repeat",
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        <label htmlFor={inputId} className="text-small text-ink-soft">
          {label}
        </label>
      </div>
      {error ? (
        <p className="field-error" id={`${inputId}-error`} role="alert">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
});
