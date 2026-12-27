const HOUR = 3600000;
const MAX_DAYS = 30;

// All booking times are Indian time, on the hour: "2027-01-16T10:00"
const toDate = (s) => new Date(`${s}:00+05:30`);
const slotOf = (date) => new Date(date.getTime() + 5.5 * HOUR).toISOString().slice(0, 13);

function isStamp(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:00$/.test(s)) return false;
    const d = toDate(s);
    return !Number.isNaN(d.getTime()) && slotOf(d) === s.slice(0, 13); // rejects 31 February
}

// one entry per hour from pickup up to, not including, return
function slotsBetween(from, to) {
    const slots = [];
    for (let t = from.getTime(); t < to.getTime(); t += HOUR) slots.push(slotOf(new Date(t)));
    return slots;
}

function rentalPeriod(pickup, ret) {
    if (!isStamp(pickup) || !isStamp(ret)) return { error: "Select pickup and return date and time" };
    const from = toDate(pickup);
    const to = toDate(ret);
    if (from < new Date()) return { error: "Pickup time cannot be in the past" };
    if (to <= from) return { error: "Return must be after pickup" };
    const days = Math.ceil((to - from) / (24 * HOUR)); // billed per started 24 hours
    if (days > MAX_DAYS) return { error: `Bookings are limited to ${MAX_DAYS} days` };
    return { from, to, days, slots: slotsBetween(from, to) };
}

module.exports = { slotOf, slotsBetween, rentalPeriod };