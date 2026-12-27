import { HOURS } from "../api";

export default function TimeSelect({ value, onChange, label, className = "search-input" }) {
  return (
    <select className={className} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {HOURS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
    </select>
  );
}