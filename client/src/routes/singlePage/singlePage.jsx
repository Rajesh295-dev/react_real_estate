import "./singlePage.scss";
import Slider from "../../component/slider/slider";
import Neighborhood from "../../component/neighborhood/Neighborhood";

import { useLoaderData } from "react-router-dom";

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
              <div className="user">
                <img src={post.user?.avatar || "/noavatar.jpg"} alt="" />
                <span>Posted by {post.user?.username || "Unknown owner"}</span>
              </div>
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
