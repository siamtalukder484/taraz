export default function QuantitySelect({
  value,
  max,
  onChange,
  label,
  disabled,
}: {
  value: number;
  max: number;
  onChange: (quantity: number) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
      className="rounded-md border border-line bg-surface px-3 py-2.5 text-sm tabular-nums disabled:opacity-60"
    >
      {Array.from({ length: Math.max(max, value) }, (_, i) => (
        <option key={i} value={i + 1} disabled={i + 1 > max}>
          {i + 1}
        </option>
      ))}
    </select>
  );
}
