import { useState } from "react";
import { Link } from "react-router-dom";
import "./card.scss";
import { useSavedProperty } from "../../library/useSavedProperty";

function Card({ item }) {
  return <PropertyCard key={item.id} item={item} />;
}

function PropertyCard({ item }) {
  const { saved, saving, unknown, feedback, handleSave } = useSavedProperty(item);
  const [failedImage, setFailedImage] = useState(null);
  const imageUrl = Array.isArray(item.images) ? item.images[0] : item.images;

  return (
    <div className="card">
      <Link
        to={`/${item.id}`}
        state={{ post: item }}
        className="imageContainer"
      >
        {imageUrl && imageUrl !== failedImage ? (
          <img
            src={imageUrl}
            alt={item.title || "Property listing"}
            onError={() => setFailedImage(imageUrl)}
          />
        ) : (
          <p>No image available</p>
        )}
      </Link>

      <div className="textContainer">
        <h2 className="title">
          <Link to={`/${item.id}`} state={{ post: item }}>
            {" "}
            {item.title}
          </Link>
        </h2>
        <p className="address">
          <img src="./pin.png" alt=""></img>
          <span>{item.address}</span>
        </p>
        <p className="price">${item.price}</p>

        <div className="bottom">
          <div className="features">
            <div className="feature">
              <img src="./bed.png" alt=""></img>
              <span>{item.bedroom} bedroom</span>
            </div>
            <div className="feature">
              <img src="./bath.png" alt=""></img>
              <span>{item.bathroom} bathroom</span>
            </div>
          </div>
          <div className="icons">
            <button
              type="button"
              disabled={saving || !item.id}
              aria-label={`${unknown ? "Refresh saved status" : saved ? "Remove saved property" : "Save property"}: ${item.title}`}
              aria-pressed={unknown ? "mixed" : saved}
              className="icon"
              style={{
                backgroundColor: saved && !unknown ? "#0F766E" : "white",
                color: saved && !unknown ? "white" : "inherit",
              }}
              onClick={handleSave}
            >
              <img src="/save.png" alt="" />
            </button>

          </div>
        </div>
        {feedback && <p role="status">{feedback}</p>}
      </div>
    </div>
  );
}

export default Card;
