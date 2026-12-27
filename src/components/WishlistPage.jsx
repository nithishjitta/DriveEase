import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../appContext";
import CarTile from "./CarTile";

export default function WishlistPage() {
  const { user, toggleWish } = useApp();
  const [cars, setCars] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api("/wishlist").then(setCars).catch((e) => setError(e.message));
  }, []);

  const shown = (cars || []).filter((c) => user.wishlist.includes(c._id));

  return (
    <div className="page panel-page">
      <h1>Wishlist</h1>
      {error && <p className="msg-error">{error}</p>}
      {cars && !shown.length && <p className="muted">No saved cars yet. <Link to="/cars" className="gold">Browse cars</Link></p>}
      <div className="cars-grid">
        {shown.map((c) => (
          <CarTile key={c._id} car={c} onClick={() => navigate(`/details/${c._id}`)}>
            <button className="btn-ghost" onClick={(e) => { e.stopPropagation(); toggleWish(c._id); }}>Remove</button>
          </CarTile>
        ))}
      </div>
    </div>
  );
}
