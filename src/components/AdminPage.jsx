import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

const FILTERS = ["pending", "approved", "rejected"];

export default function AdminPage() {
  const [cars, setCars] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [error, setError] = useState("");

  const load = useCallback(() => api("/admin/cars").then(setCars).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const act = async (id, method, body) => {
    setError("");
    try { await api(`/admin/cars/${id}`, { method, body }); } catch (e) { setError(e.message); }
    load();
  };

  const shown = cars.filter((c) => c.status === filter);

  return (
    <div className="page panel-page">
      <h1>Admin: vehicle listings</h1>
      <div className="row">
        {FILTERS.map((f) => (
          <button key={f} className={f === filter ? "btn-gold" : "btn-ghost"} onClick={() => setFilter(f)}>
            {f} ({cars.filter((c) => c.status === f).length})
          </button>
        ))}
      </div>
      {error && <p className="msg-error">{error}</p>}
      {!shown.length && <p className="muted">No {filter} listings.</p>}
      {shown.map((c) => (
        <div key={c._id} className="panel admin-row">
          <img src={c.images[0]} alt={c.name} />
          <div className="grow">
            <strong>{c.name}</strong>
            <div className="muted">{c.type} · {c.city} · {c.seats} seats · {c.fuelType} · ₹{c.pricePerDay}/day{!c.listed && " · unlisted"}</div>
            <div className="muted">{c.hostId ? `Host: ${c.hostId.firstname}, ${c.hostId.email}, ${c.hostId.contact}` : "DriveEase fleet"}</div>
          </div>
          {c.status !== "approved" && <button className="btn-gold" onClick={() => act(c._id, "PATCH", { status: "approved" })}>Approve</button>}
          {c.status !== "rejected" && <button className="btn-ghost" onClick={() => act(c._id, "PATCH", { status: "rejected" })}>Reject</button>}
          {c.status === "approved" && <button className="btn-ghost" onClick={() => act(c._id, "PATCH", { listed: !c.listed })}>{c.listed ? "Unlist" : "List"}</button>}
          <button className="btn-ghost" onClick={() => {
            const price = window.prompt(`New price per day for ${c.name}`, c.pricePerDay);
            if (price) act(c._id, "PATCH", { pricePerDay: Number(price) });
          }}>Price</button>
          <button className="btn-ghost" onClick={() => window.confirm(`Delete ${c.name} permanently?`) && act(c._id, "DELETE")}>Delete</button>
        </div>
      ))}
    </div>
  );
}
