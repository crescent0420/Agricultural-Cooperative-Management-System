/** The ACMS sign: a leaf on a green square (the drawing of public/favicon.svg); on a green background, on white. */
export function Logo({ className = 'size-8', onGreen = false }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill={onGreen ? '#fff' : '#0a7a4f'} />
      <path
        d="M9 23c0-8 5-13 14-14-1 9-6 14-14 14zm0 0 7-7"
        fill="none"
        stroke={onGreen ? '#0a7a4f' : '#fff'}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
