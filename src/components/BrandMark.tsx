export function BrandMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="currentColor" fillOpacity="0.12" />
      <circle cx="18" cy="7.5" r="2.2" fill="currentColor" />
      <circle cx="25.4" cy="10.6" r="1.5" fill="currentColor" fillOpacity="0.85" />
      <circle cx="28.5" cy="18" r="1.5" fill="currentColor" fillOpacity="0.85" />
      <circle cx="25.4" cy="25.4" r="1.5" fill="currentColor" fillOpacity="0.85" />
      <circle cx="18" cy="28.5" r="1.5" fill="currentColor" fillOpacity="0.85" />
      <circle cx="10.6" cy="25.4" r="1.5" fill="currentColor" fillOpacity="0.85" />
      <circle cx="7.5" cy="18" r="1.5" fill="currentColor" fillOpacity="0.85" />
      <circle cx="10.6" cy="10.6" r="1.5" fill="currentColor" fillOpacity="0.85" />
      <path d="M18 13.5v9M13.5 18h9" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}
