export const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

export async function api(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;
  const res = await fetch(`${API}${path}`, {
    method,
    credentials: "include",
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export const HOURS = Array.from({ length: 24 }, (_, h) => ({
  value: `${String(h).padStart(2, "0")}:00`,
  label: `${h % 12 || 12}:00 ${h < 12 ? "AM" : "PM"}`,
}));

export const formatWhen = (d) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

// query string for the chosen period, empty until both dates are picked
export const tripQuery = (t) => (t.start && t.end ? `?start=${t.start}T${t.startTime}&end=${t.end}T${t.endTime}` : "");

// local calendar date as YYYY-MM-DD (toISOString would give the UTC date)
export const localToday = () => new Date().toLocaleDateString("en-CA");