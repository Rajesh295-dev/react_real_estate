import "./singlePage.scss";
import Slider from "../../component/slider/slider";
import Neighborhood from "../../component/neighborhood/Neighborhood";

import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import apiRequest from "../../library/apiRequest";
import { useLoaderData, useNavigate } from "react-router-dom";

import DOMPurify from "dompurify";
import { useSavedProperty } from "../../library/useSavedProperty";

function validCoordinate(value, limit) {
  return (
    (typeof value === "number" ||
      (typeof value === "string" && value.trim() !== "")) &&
    Number.isFinite(Number(value)) &&
    Math.abs(Number(value)) <= limit
  );
}

function OwnerCard({ post }) {
  const { currentUser, session } = useContext(AuthContext);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef(null);
  const receiverId = post.userId || post.user?.id;

  const isOwner = Boolean(receiverId && currentUser?.id === receiverId);

  useEffect(() => () => { request.current = null; }, []);

  async function messageOwner() {
    if (!currentUser) return navigate("/login");
    if (isOwner) return;
    if (request.current || !receiverId) return;
    const epoch = session.current;
    const token = {};
    request.current = token;
    const valid = () => request.current === token && session.current === epoch;
    setBusy(true);
    setError("");
    try {
      const { data } = await apiRequest.get("/chats");
      if (!valid()) return;
      if (!data.some((chat) => chat.receiver?.id === receiverId)) {
        await apiRequest.post("/chats", { receiverId });
      }
      if (valid()) navigate("/profile?section=messages", { state: { receiverId } });
    } catch (err) {
      if (!valid()) return;
      if (err.response?.status === 401) navigate("/login");
      else setError("Could not open messages. Please try again.");
    } finally {
      if (request.current === token) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <div className="ownerCard">
      <div className="ownerIdentity">
        <img src={post.user?.avatar || "/noavatar.jpg"} alt="" />
        <div>
          <small>Posted by</small>
          <strong>{post.user?.username || "Unknown owner"}</strong>
        </div>
      </div>
      {!isOwner && (
        <button
          type="button"
          onClick={messageOwner}
          disabled={busy || !receiverId}
          title={!receiverId ? "Owner unavailable" : "Chat with owner"}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 18H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-9l-5 4z" />
          </svg>
          {busy ? "Opening…" : "Chat"}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

function SinglePage() {
  const post = useLoaderData();

  const hasLocation =
    validCoordinate(post.latitude, 90) &&
    validCoordinate(post.longitude, 180);

  const directionsUrl = hasLocation
    ? `https://www.google.com/maps/dir/?api=1&destination=${Number(post.latitude)},${Number(post.longitude)}`
    : null;

  const { saved, saving, unknown, feedback, handleSave } = useSavedProperty(post);
  return (
    <div className="singlePage">
      <div className="details">
        {/* <div className="editPost">Edit Post</div> */}
        <div className="wrapper">
          <Slider images={post.images} />
          <div className="info">
            <div className="top">
              <div className="post">
                <h1>{post.title}</h1>
                <div className="address">
                  <img src="/pin.png" alt="" />
                  <span>{post.address}</span>
                </div>
                <div className="price">$ {post.price}</div>
              </div>
              <OwnerCard key={post.id} post={post} />
            </div>
            <div
              className="bottom"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(post.postDetail?.desc || ""),
              }}
            ></div>
          </div>
        </div>
      </div>
      <div className="features">
        <div className="wrapper">
          <p className="title">General</p>
          <div className="listVertical">
            <div className="feature">
              <img src="/utility.png" alt="" />
              <div className="featureText">
                <span>Utilities</span>
                {post.postDetail?.utilities === "owner" ? (
                  <p>Owner is responsible</p>
                ) : (
                  <p>Tenant is responsible</p>
                )}
              </div>
            </div>
            <div className="feature">
              <img src="/pet.png" alt="" />
              <div className="featureText">
                <span>Pet Policy</span>
                {post.postDetail?.pet === "allowed" ? (
                  <p>Pets Allowed</p>
                ) : (
                  <p>Pets not Allowed</p>
                )}
              </div>
            </div>
            <div className="feature">
              <img src="/fee.png" alt="" />
              <div className="featureText">
                <span>Income Policy</span>
                <p>{post.postDetail?.income || "Not specified"}</p>
              </div>
            </div>
          </div>
          <p className="title">Sizes</p>
          <div className="sizes">
            <div className="size">
              <img src="/size.png" alt="" />
              <span>{post.postDetail?.size} sqft</span>
            </div>
            <div className="size">
              <img src="/bed.png" alt="" />
              <span>{post.bedroom} beds</span>
            </div>
            <div className="size">
              <img src="/bath.png" alt="" />
              <span>{post.bathroom} bathroom</span>
            </div>
          </div>
          <section
            className="locationAmenities"
            aria-labelledby="location-heading"
          >
            <header className="locationHeader">
              <h2 id="location-heading">Location &amp; Amenities</h2>
              <p>Explore the neighborhood around this property.</p>
            </header>

            {hasLocation ? (
              <>
                <Neighborhood key={post.id} post={post} />

                <div className="locationActions">
                  <span>
                    <img src="/pin.png" alt="" />
                    Property location
                  </span>

                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="directionsLink"
                  >
                    Get directions ↗
                  </a>
                </div>
              </>
            ) : (
              <p className="locationUnavailable">
                Map location is not available for this property.
              </p>
            )}

          </section>

          <div className="buttons">


            <button
              disabled={saving}
              aria-pressed={unknown ? "mixed" : saved}
              onClick={handleSave}
              style={{
                backgroundColor: saved && !unknown ? "#0F766E" : "white",
                color: saved && !unknown ? "white" : "inherit",
              }}
            >
              <img src="/save.png" alt="" />
              {saving ? "Checking status…" : unknown ? "Refresh saved status" : saved ? "Place Saved" : "Save the Place"}
            </button>
          </div>
          {feedback && <p role="status">{feedback}</p>}
        </div>
      </div>
    </div>
  );
}

export default SinglePage;
