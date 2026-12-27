import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../appContext";

function PhoneVerify() {
  const { user, setUser } = useApp();
  const [phone, setPhone] = useState(user.contact || "");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const run = async (fn) => {
    setError("");
    try { await fn(); } catch (e) { setError(e.message); }
  };
  const send = (e) => {
    e.preventDefault();
    run(async () => {
      const r = await api("/phone/request-otp", { method: "POST", body: { phone } });
      setNote(r.message);
      setSent(true);
    });
  };
  const verify = (e) => {
    e.preventDefault();
    run(async () => setUser((await api("/phone/verify-otp", { method: "POST", body: { code } })).user));
  };

  return (
    <div className="panel">
      <h2>Verify your phone number</h2>
      <form onSubmit={send} className="row">
        <input className="search-input" placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button className="btn-gold">{sent ? "Resend code" : "Send code"}</button>
      </form>
      {sent && (
        <form onSubmit={verify} className="row">
          <input className="search-input" inputMode="numeric" maxLength={6} placeholder="6-digit code" value={code} onChange={(e) => setCode(e.target.value)} />
          <button className="btn-gold">Verify</button>
        </form>
      )}
      {note && <p className="muted">{note}</p>}
      {error && <p className="msg-error">{error}</p>}
    </div>
  );
}

const CITIES = ["Hyderabad", "Delhi", "Mumbai", "Bangalore", "Chennai"];
const TYPES = ["Hatchback", "Sedan", "SUV", "MPV", "Luxury", "Electric"];
const FUELS = ["Petrol", "Diesel", "Hybrid", "Electric"];

export default function ListCarPage() {
  const { user } = useApp();
  const [form, setForm] = useState({ name: "", city: CITIES[0], type: TYPES[0], fuelType: FUELS[0], seats: 5, pricePerDay: "" });
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const field = (key, props) => ({ className: "search-input", value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), ...props });
  const select = (key, options) => <select {...field(key)}>{options.map((o) => <option key={o}>{o}</option>)}</select>;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!files.length || files.length > 4) return setError("Add 1 to 4 photos");
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    files.forEach((f) => body.append("images", f));
    setSaving(true);
    try {
      await api("/host/cars", { method: "POST", body });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page panel-page">
      <h1>List your car</h1>
      {!user.phoneVerified ? <PhoneVerify /> : (
        <form onSubmit={submit} className="panel form-stack">
          <p className="muted">Phone {user.contact} is verified. Your car appears once an admin approves it.</p>
          <label>Car name<input {...field("name", { required: true, placeholder: "Maruti Swift" })} /></label>
          <label>City{select("city", CITIES)}</label>
          <label>Type{select("type", TYPES)}</label>
          <label>Fuel{select("fuelType", FUELS)}</label>
          <label>Seats<input {...field("seats", { type: "number", min: 2, max: 12, required: true })} /></label>
          <label>Price per day (₹)<input {...field("pricePerDay", { type: "number", min: 100, required: true })} /></label>
          <label>Photos (up to 4, 5 MB each)<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setFiles([...e.target.files])} /></label>
          {error && <p className="msg-error">{error}</p>}
          <button className="btn-gold" disabled={saving}>{saving ? "Submitting…" : "Submit for approval"}</button>
        </form>
      )}
    </div>
  );
}
