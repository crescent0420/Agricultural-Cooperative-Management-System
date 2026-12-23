/** "Uwase Aline" gives UA, "demo.admin" gives DA, "uwase" gives U. */
function initials(name) {
  const parts = name.split(/[\s._-]+/).filter(Boolean)
  const letters = parts.length > 1 ? [parts[0], parts.at(-1)] : parts
  return letters.map((part) => [...part][0].toUpperCase()).join('')
}

/** A green circle with the first letters of the name. Decoration: the name itself always stands beside it. */
export function Avatar({ name, className = 'size-8 text-xs' }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-brand-700 font-bold text-white ${className}`}
    >
      {initials(name)}
    </span>
  )
}
