interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  label?: string;
  description?: string;
}

export function Switch({ checked, onChange, id, label, description }: SwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      {(label || description) && (
        <label htmlFor={id} className="cursor-pointer flex-1 min-w-0">
          {label && <div className="text-sm font-medium text-foreground">{label}</div>}
          {description && (
            <div className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
              {description}
            </div>
          )}
        </label>
      )}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          checked
            ? 'border-primary bg-primary'
            : 'border-border bg-muted'
        }`}
      >
        <span
          className={`pointer-events-none block h-4 w-4 rounded-full shadow-sm transition-transform ${
            checked
              ? 'translate-x-6 rtl:-translate-x-6 bg-primary-foreground'
              : 'translate-x-1 rtl:-translate-x-1 bg-foreground/80'
          }`}
        />
      </button>
    </div>
  );
}
