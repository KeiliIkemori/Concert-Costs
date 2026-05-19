/** Two-column row: fixed-width label, aligned input (login + forms). */
export function FormRow({
  label,
  htmlFor,
  hint,
  children,
  required,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[11rem_1fr] gap-1 sm:gap-4 sm:items-start">
      <label htmlFor={htmlFor} className="label py-1 sm:pt-3 sm:justify-end sm:text-right">
        <span>
          {label}
          {required && <span className="text-error"> *</span>}
        </span>
      </label>
      <div>
        {children}
        {hint && <p className="text-xs text-base-content/60 mt-1">{hint}</p>}
      </div>
    </div>
  );
}
