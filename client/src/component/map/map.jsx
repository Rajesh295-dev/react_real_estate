import { useEffect } from "react";
import "./map.scss";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import Pin from "../pin/pin";

const defaultCenter = [37.0902, -95.7129];

function validCoordinate(value, limit) {
  return (typeof value === "number" || (typeof value === "string" && value.trim() !== "")) &&
    Number.isFinite(Number(value)) && Math.abs(Number(value)) <= limit;
}

function FitResults({ positions }) {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    const points = JSON.parse(positions);
    const fit = () => {
      if (!container.clientWidth || !container.clientHeight) return;
      map.invalidateSize({ animate: false, pan: false });
      if (points.length) {
        map.fitBounds(points, { padding: [40, 56], maxZoom: 14, animate: false });
      } else {
        map.setView(defaultCenter, 4, { animate: false });
      }
    };
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    fit();
    return () => observer.disconnect();
  }, [map, positions]);
  return null;
}

function Map({ items }) {
  const listings = items.filter((item) =>
    validCoordinate(item.latitude, 90) && validCoordinate(item.longitude, 180)
  );
  const points = listings.map((item) => [Number(item.latitude), Number(item.longitude)]);

  return (
    <MapContainer
      className="map"
      center={points[0] || defaultCenter}
      zoom={points.length === 1 ? 14 : 4}
      scrollWheelZoom={false}
    >
      <FitResults positions={JSON.stringify(points)} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {listings.map((item) => (
        <Pin item={item} key={item.id} />
      ))}
    </MapContainer>
  );
}

export default Map;
