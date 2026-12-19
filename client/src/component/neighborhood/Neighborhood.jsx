import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Circle,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Pin from "../pin/pin";
import apiRequest from "../../library/apiRequest";
import "./neighborhood.scss";

const categories = [
  { id: "education", label: "Education", color: "#7c3aed" },
  { id: "transportation", label: "Transit", color: "#0284c7" },
  { id: "dining", label: "Dining", color: "#ea580c" },
  { id: "shopping", label: "Shopping", color: "#b45309" },
  { id: "healthcare", label: "Healthcare", color: "#dc2626" },
  { id: "recreation", label: "Parks", color: "#15803d" },
];

function formatDistance(value) {
  return value >= 1000
    ? `${(value / 1000).toFixed(1)} km`
    : `${value} m`;
}

function Neighborhood({ post }) {
  const latitude = Number(post.latitude);
  const longitude = Number(post.longitude);

  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState("idle");
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState(
    categories.map((category) => category.id)
  );

  useEffect(() => {
    if (attempt === 0) return;

    const controller = new AbortController();

    apiRequest.get("/neighborhood", {
      params: { lat: latitude, lon: longitude },
      signal: controller.signal,
      timeout: 18000,
    })
      .then(({ data }) => {
        if (controller.signal.aborted) return;

        if (!Array.isArray(data.places)) {
          throw new Error("Invalid neighborhood response");
        }

        setPlaces(data.places);
        setStatus("success");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      });

    return () => controller.abort();
  }, [latitude, longitude, attempt]);

  function loadPlaces() {
    setStatus("loading");
    setAttempt((previous) => previous + 1);
  }

  function toggleCategory(id) {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id]
    );
  }

  const visiblePlaces = places.filter(
    (place) => selected.includes(place.category)
  );

  return (
    <div className="neighborhood">
      <div className="neighborhoodFilters">
        {categories.map((category) => (
          <button
            type="button"
            key={category.id}
            aria-pressed={selected.includes(category.id)}
            onClick={() => toggleCategory(category.id)}
          >
            <span
              className="categoryDot"
              style={{ backgroundColor: category.color }}
              aria-hidden="true"
            />
            {category.label}
          </button>
        ))}
      </div>

      <MapContainer
        className="neighborhoodMap"
        center={[latitude, longitude]}
        zoom={13}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Pin item={post} />

        <Circle
          center={[latitude, longitude]}
          radius={2000}
          pathOptions={{
            color: "#0f766e",
            weight: 1,
            fillOpacity: 0.03,
            dashArray: "5 5",
          }}
          interactive={false}
        />

        {visiblePlaces.map((place) => {
          const category = categories.find(
            (item) => item.id === place.category
          );

          if (!category) return null;

          return (
            <CircleMarker
              key={place.id}
              center={[place.latitude, place.longitude]}
              radius={7}
              pathOptions={{
                color: "#ffffff",
                weight: 2,
                fillColor: category.color,
                fillOpacity: 1,
              }}
            >
              <Popup>
                <strong>{place.name || category.label}</strong>
                <p>{category.label}</p>
                <p>{formatDistance(place.distance)} from property</p>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      <div className="neighborhoodStatus" role="status">
        {status === "idle" && (
          <p>Discover nearby places within 2 km.</p>
        )}

        {status === "loading" && (
          <p>Discovering nearby places…</p>
        )}

        {status === "error" && (
          <p>Nearby places are temporarily unavailable.</p>
        )}

        {status === "success" && (
          <p>
            {visiblePlaces.length} nearby places displayed.
            {" "}Distances are straight-line estimates.
          </p>
        )}
      </div>

      {(status === "idle" || status === "error") && (
        <button
          type="button"
          className="discoverButton"
          onClick={loadPlaces}
        >
          {status === "error" ? "Try again" : "Discover nearby places"}
        </button>
      )}

      {status === "success" && (
        <div className="nearbyResults">
          {categories
            .filter((category) => selected.includes(category.id))
            .map((category) => {
              const matches = places.filter(
                (place) => place.category === category.id
              );

              return (
                <div className="nearbyResult" key={category.id}>
                  <span
                    className="categoryDot"
                    style={{ backgroundColor: category.color }}
                    aria-hidden="true"
                  />
                  <div>
                    <strong>{category.label}</strong>
                    <p>
                      {matches.length
                        ? matches[0].name || "Unnamed location"
                        : "No mapped places found"}
                    </p>
                  </div>
                  {matches.length > 0 && (
                    <strong>
                      {formatDistance(matches[0].distance)}
                    </strong>
                  )}
                </div>
              );
            })}
        </div>
      )}

      <p className="neighborhoodAttribution">
        Places powered by{" "}
        <a href="https://www.geoapify.com/">Geoapify</a>.
        {" "}Geographic data ©{" "}
        <a href="https://www.openstreetmap.org/copyright">
          OpenStreetMap contributors
        </a>.
        Coverage and accuracy may vary.
      </p>
    </div>
  );
}

export default Neighborhood;
