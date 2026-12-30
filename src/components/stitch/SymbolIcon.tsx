export function SymbolIcon({
  name,
  size = 20,
  filled = false,
}: {
  name: string
  size?: number
  filled?: boolean
}) {
  return (
    <span
      aria-hidden="true"
      className="s-icon"
      style={{ fontSize: size, fontVariationSettings: filled ? "'FILL' 1" : undefined }}
    >
      {name}
    </span>
  )
}
