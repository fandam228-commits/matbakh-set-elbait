export function BrandMark({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="14" fill="#B84A2B" />
      {/* Warm gentle steam lines */}
      <path
        d="M19.5 14C19.5 12.2 21 11.4 21 9.5M24 13C24 11 25.5 10.2 25.5 8.5M28.5 14C28.5 12.2 30 11.4 30 9.5"
        stroke="#E9A13B"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Clay tagine / Egyptian pot lid */}
      <path
        d="M13 24.5C13.8 19.6 18.4 16.5 24 16.5C29.6 16.5 34.2 19.6 35 24.5H13Z"
        fill="#FFF8EE"
      />
      <circle cx="24" cy="15.5" r="2.2" fill="#E9A13B" />
      {/* Pot body */}
      <path
        d="M11.5 27.5H36.5C36.1 33.4 31.3 37.5 24 37.5C16.7 37.5 11.9 33.4 11.5 27.5Z"
        fill="#FFF8EE"
      />
      {/* Pot handles */}
      <path
        d="M9 28.5H12M36 28.5H39"
        stroke="#E9A13B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}