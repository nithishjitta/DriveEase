import { formatWhen } from "./api";

export function bookingView(b) {
  const now = new Date();
  return {
    id: b.bookingId,
    carId: b.carId,
    car: b.carName,
    image: b.carImage,
    location: b.city,
    pickup: formatWhen(b.pickupDate),
    returnD: formatWhen(b.returnDate),
    days: b.days,
    total: b.totalAmount,
    status: b.status === "Confirmed" && new Date(b.returnDate) <= now ? "Completed" : b.status,
    canCancel: b.status === "Confirmed" && new Date(b.pickupDate) > now,
  };
}