export function OptimumLogo({ className = 'w-8 h-5', color = '#202631' }) {
  return (
    <svg
      viewBox="0 0 80 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Optimum logo"
    >
      <path
        d="M23 7C12.5 7 5 14.6 5 24s7.5 17 18 17c6.2 0 11.1-3.2 17-3.2S50.8 41 57 41c10.5 0 18-7.6 18-17S67.5 7 57 7c-6.2 0-11.1 3.2-17 3.2S29.2 7 23 7Z"
        stroke={color}
        strokeWidth="9.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}
