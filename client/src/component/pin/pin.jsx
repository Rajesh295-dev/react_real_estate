import { Marker, Popup } from "react-leaflet";
import { icon } from "leaflet";
import { Link } from "react-router-dom";
import "./pin.scss";



const customIcon = icon({
  iconUrl: "/marker-icon-2x.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [0, -41],
});

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function Pin({ item }) {
  const selectedImage = Array.isArray(item.images) ? item.images[0] : item.images;

  const handleImageError = (event) => {
    const image = event.currentTarget;

    image.hidden = true;
  };

  return (
    <Marker
      position={[item.latitude, item.longitude]}
      icon={customIcon}
      alt={item.title || item.address || "Property location"}
    >
      <Popup className="popup" autoPan={false}>
        <div className="popupContainer">
          {selectedImage && <img
            key={selectedImage}
            src={selectedImage}
            alt={item.title || "Property listing"}
            onError={handleImageError}
          />}

          <div className="textContainer">
            <Link to={`/${item.id}`}>
              {item.title}
            </Link>

            <span>
              {item.bedroom} {item.bedroom === 1 ? "bedroom" : "bedrooms"}
            </span>

            <b>{priceFormatter.format(item.price)}</b>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

export default Pin;