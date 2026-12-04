function FieldShell({ id, label, error, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-xs text-muted">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextField({ id, label, error, className, ...input }) {
  return (
    <FieldShell id={id} label={label} error={error} className={className}>
      <input id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...input} />
    </FieldShell>
  )
}

export function SelectField({ id, label, error, className, children, ...select }) {
  return (
    <FieldShell id={id} label={label} error={error} className={className}>
      <select id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...select}>
        {children}
      </select>
    </FieldShell>
  )
}
