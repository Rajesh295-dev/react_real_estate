import { useContext, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import apiRequest from "../../library/apiRequest";
import "./card.scss";
import { useSavedProperty } from "../../library/useSavedProperty";

function Card({ item, children }) {
  return <PropertyCard key={item.id} item={item}>{children}</PropertyCard>;
}

function PropertyCard({ item, children }) {
  const { saved, saving, unknown, feedback, handleSave } = useSavedProperty(item);
  const [failedImage, setFailedImage] = useState(null);
  const { currentUser, session } = useContext(AuthContext);
  const navigate = useNavigate();
  const [chatting, setChatting] = useState(false);
  const [chatError, setChatError] = useState("");
  const chatLock = useRef(false);
  const ownerId = item.userId || item.user?.id;
  const isOwner = Boolean(ownerId && currentUser?.id === ownerId);

  const handleChat = async () => {
    if (!currentUser) return navigate("/login");
    if (isOwner || chatLock.current || !item.id) return;

    const epoch = session.current;
    chatLock.current = true;
    setChatting(true);
    setChatError("");

    try {
      const { data: property } = await apiRequest.get(
        `/posts/${encodeURIComponent(item.id)}`
      );

      if (session.current !== epoch) return;

      const receiverId = property.userId;

      if (!receiverId) {
        setChatError("Property owner is unavailable.");
        return;
      }

      if (receiverId === currentUser.id) {
        setChatError("You cannot message yourself.");
        return;
      }

      const { data: chats } = await apiRequest.get("/chats");

      if (session.current !== epoch) return;

      const existing = chats.find(
        (chat) => chat.receiver?.id === receiverId
      );

      if (!existing) {
        await apiRequest.post("/chats", { receiverId });
      }

      if (session.current === epoch) navigate("/profile?section=messages");
    } catch (error) {
      if (session.current !== epoch) return;

      if (error.response?.status === 401) {
        navigate("/login");
      } else {
        setChatError("Unable to open conversation. Please try again.");
      }
    } finally {
      chatLock.current = false;
      setChatting(false);
    }
  };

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
            {children}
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
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill={saved && !unknown ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 3h12v18l-6-4-6 4V3z" />
              </svg>
            </button>

            {!isOwner && (
              <button
                type="button"
                className="icon"
                aria-label={`Contact owner: ${item.title}`}
                title="Contact owner"
                disabled={chatting || !item.id}
                onClick={handleChat}
              >
                <img src="/chat.png" alt="" />
              </button>
            )}

          </div>
        </div>
        <p className="saveFeedback" role="status">
          {feedback || ""}
        </p>
        {chatError && <p role="alert">{chatError}</p>}
      </div>
    </div>
  );
}

export default Card;
