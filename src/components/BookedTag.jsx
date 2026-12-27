import { formatWhen } from "../api";

export default function BookedTag({ car }) {
  const next = car.nextBooking;
  if (!car.booked && !next) return null;
  const now = next && new Date(next.from) <= new Date();
  return (
    <div className={`booked-tag${car.booked ? " taken" : ""}`}>
      Booked
      {next && ` · ${now ? "till " + formatWhen(next.to) : "from " + formatWhen(next.from)}`}
    </div>
  );
}