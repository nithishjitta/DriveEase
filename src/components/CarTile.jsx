export default function CarTile({ car, children, onClick }) {
  return (
    <div className="car-card" onClick={onClick}>
      <img className="car-card-img" src={car.images?.[0]} alt={car.name} />
      <div className="car-card-body">
        <div className="car-card-cat">{car.type} · {car.city}</div>
        <div className="car-card-name">{car.name}</div>
        <div className="car-card-price">₹{car.pricePerDay.toLocaleString("en-IN")}<span>/day</span></div>
        {children}
      </div>
    </div>
  );
}
