import { useContext, useRef, useState } from "react";
import "./newPostPage.scss";
import { AuthContext } from "../../context/AuthContext";
import Quill from "quill";
import DOMPurify from "dompurify";
import "quill/dist/quill.snow.css";
import { useEffect } from "react";
import apiRequest from "../../library/apiRequest";
import UploadWidget from "../../component/uploadWidget/uploadWidget";
import { Link, useLoaderData, useNavigate, useParams } from "react-router-dom";

function DescriptionEditor({ editorRef, initialHTML, dirty }) {
  const host = useRef(null);
  useEffect(() => {
    const container = document.createElement("div");
    host.current.appendChild(container);
    const editor = new Quill(container, {
      theme: "snow",
      modules: { toolbar: [[{ header: [1, 2, false] }], ["bold", "italic", "underline", "strike"], [{ list: "ordered" }, { list: "bullet" }], ["link"], ["clean"]] },
    });
    editor.root.setAttribute("aria-labelledby", "desc-label");
    editor.root.setAttribute("role", "textbox");
    editor.root.setAttribute("aria-multiline", "true");
    if (initialHTML) {
      const html = DOMPurify.sanitize(initialHTML);
      editor.setContents(editor.clipboard.convert({ html }), "silent");
    }
    editor.on("text-change", () => { dirty.current = true; });
    editorRef.current = editor;
    const node = host.current;
    return () => {
      if (editorRef.current === editor) editorRef.current = null;
      node.replaceChildren();
    };
  }, [editorRef, initialHTML, dirty]);
  return <div ref={host} />;
}

function NewPostPage() {
  const { currentUser } = useContext(AuthContext);
  const { id } = useParams();
  const listing = useLoaderData();
  if (id && (!currentUser?.id || listing?.id !== id || listing?.userId !== currentUser.id)) {
    return (
      <main className="newPostPage">
        <p role="alert">Only the owner can edit this listing.</p>
        <Link to="/profile?section=listings">Back to My listings</Link>
      </main>
    );
  }
  return <ListingForm key={id || "create"} listing={id ? listing : null} />;
}

function ListingForm({ listing }) {
  const { session } = useContext(AuthContext);
  const editing = Boolean(listing);
  const details = listing?.postDetail || {};
  const descriptionDirty = useRef(false);
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const editorRef = useRef(null);
  const [images, setImages] = useState(() => listing?.images || []);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true;
    const epoch = session.current;
    setPending(true);
    setError("");
    const formData = new FormData(e.target);
    const inputs = Object.fromEntries(formData);

    try {
      const editor = editorRef.current;
      if (!editor) throw new Error("Description editor unavailable");
      editor.update();
      const description = DOMPurify.sanitize(editor.getSemanticHTML());

      const payload = {
        postData: {
          title: inputs.title,
          price: parseInt(inputs.price),
          address: inputs.address,
          city: inputs.city,
          bedroom: parseInt(inputs.bedroom),
          bathroom: parseInt(inputs.bathroom),
          type: inputs.type,
          property: inputs.property,
          latitude: inputs.latitude,
          longitude: inputs.longitude,
          images: images,
        },

        postDetail: {
          ...(!editing || descriptionDirty.current ? { desc: description } : {}),
          utilities: inputs.utilities,
          pet: inputs.pet,
          income: inputs.income,
          size: inputs.size === "" ? null : parseInt(inputs.size),
        },
      };

      if (editing) {
        // Only send changed fields so an image edit preserves other listing data.
        for (const [fields, original] of [[payload.postData, listing], [payload.postDetail, details]]) {
          for (const [name, value] of Object.entries(fields)) {
            if (JSON.stringify(value ?? "") === JSON.stringify(original[name] ?? "")) {
              delete fields[name];
            }
          }
        }
        if (!Object.keys(payload.postDetail).length) delete payload.postDetail;
        if (Object.keys(payload.postData).length || payload.postDetail) {
          await apiRequest.put("/posts/" + encodeURIComponent(listing.id), payload);
        }
        if (session.current === epoch) navigate("/profile?section=listings", { replace: true });
      } else {
        const res = await apiRequest.post("/posts", payload);
        if (session.current === epoch) navigate("/" + res.data.id);
      }
    } catch (err) {
      if (session.current !== epoch) return;
      if (!editing) setError("Could not confirm listing creation. Check your listings before retrying.");
      else if (err.response?.status === 403) setError("Only the owner can edit this listing.");
      else if (err.response?.status === 404) setError("This listing is no longer available.");
      else setError("Could not confirm your changes. Your draft is still here. Please try again.");
    } finally {
      lock.current = false;
      setPending(false);
    }
  };

  return (
    <main className="newPostPage">
      <header className="listingHeader">
        <span className="eyebrow">PROPERTY MANAGEMENT</span>
        <h1>{editing ? "Edit listing" : "Create a property listing"}</h1>
        <p>{editing ? "Update your property details and photos." : "Showcase your property to potential buyers and renters."}</p>
      </header>

      <div className="listingLayout">
        <form className="listingForm" onSubmit={handleSubmit}>
          <section className="listingSection">
            <h2>Property information</h2>
            <p>Provide the essential details about your property.</p>

            <div className="fieldGrid">
              <div className="item fullWidth">
                <label htmlFor="title">Listing title</label>
                <input id="title" name="title" defaultValue={listing?.title ?? ""} type="text"
                  placeholder="Modern apartment in downtown" required />
              </div>

              <div className="item">
                <label htmlFor="type">Listing type</label>
                <select id="type" name="type" defaultValue={listing?.type ?? ""}>
                  <option value="rent">For rent</option>
                  <option value="buy">For sale</option>
                </select>
              </div>

              <div className="item">
                <label htmlFor="property">Property type</label>
                <select id="property" name="property" defaultValue={listing?.property ?? ""}>
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="condo">Condo</option>
                  <option value="land">Land</option>
                </select>
              </div>

              <div className="item">
                <label htmlFor="price">Price ($)</label>
                <input id="price" name="price" defaultValue={listing?.price ?? ""} type="number"
                  min="1" step="1" placeholder="2500" required />
              </div>

              <div className="item">
                <label htmlFor="size">Total area (sqft)</label>
                <input id="size" name="size" defaultValue={details.size ?? ""} type="number"
                  min="0" step="1" placeholder="1200" required={!editing || details.size != null} />
              </div>

              <div className="item">
                <label htmlFor="bedroom">Bedrooms</label>
                <input id="bedroom" name="bedroom" defaultValue={listing?.bedroom ?? ""} type="number"
                  min="0" step="1" placeholder="3" required />
              </div>

              <div className="item">
                <label htmlFor="bathroom">Bathrooms</label>
                <input id="bathroom" name="bathroom" defaultValue={listing?.bathroom ?? ""} type="number"
                  min="0" step="1" placeholder="2" required />
              </div>
            </div>
          </section>

          <section className="listingSection">
            <h2>Property location</h2>
            <p>Help buyers find your property and nearby amenities.</p>

            <div className="fieldGrid">
              <div className="item fullWidth">
                <label htmlFor="address">Street address</label>
                <input id="address" name="address" defaultValue={listing?.address ?? ""} type="text"
                  placeholder="123 Main Street" required />
              </div>

              <div className="item fullWidth">
                <label htmlFor="city">City</label>
                <input id="city" name="city" defaultValue={listing?.city ?? ""} type="text"
                  placeholder="Baltimore" required />
              </div>

              <div className="item">
                <label htmlFor="latitude">Latitude</label>
                <input id="latitude" name="latitude" defaultValue={listing?.latitude ?? ""} type="number"
                  min="-90" max="90" step="any"
                  placeholder="39.2904" required />
              </div>

              <div className="item">
                <label htmlFor="longitude">Longitude</label>
                <input id="longitude" name="longitude" defaultValue={listing?.longitude ?? ""} type="number"
                  min="-180" max="180" step="any"
                  placeholder="-76.6122" required />
              </div>
            </div>

            <p className="fieldHint">
              Find your property on Google Maps and right-click
              its location to copy the coordinates.
            </p>
          </section>

          <section className="listingSection">
            <h2 id="desc-label">Property description</h2>
            <p>Highlight features, improvements and unique selling points.</p>
            <div className="description">
              <DescriptionEditor editorRef={editorRef} initialHTML={details.desc} dirty={descriptionDirty} />
            </div>
          </section>

          <section className="listingSection">
            <h2>Property policies</h2>
            <p>Communicate expectations to prospective occupants.</p>

            <div className="fieldGrid">
              <div className="item">
                <label htmlFor="utilities">Utilities</label>
                <select id="utilities" name="utilities" defaultValue={details.utilities ?? ""}>
                  {editing && !["owner", "tenant", "shared"].includes(details.utilities) && (
                    <option value={details.utilities ?? ""}>{details.utilities || "Not specified"}</option>
                  )}
                  <option value="owner">Owner is responsible</option>
                  <option value="tenant">Tenant is responsible</option>
                  <option value="shared">Shared</option>
                </select>
              </div>

              <div className="item">
                <label htmlFor="pet">Pet policy</label>
                <select id="pet" name="pet" defaultValue={details.pet ?? ""}>
                  {editing && !["allowed", "not-allowed"].includes(details.pet) && (
                    <option value={details.pet ?? ""}>{details.pet || "Not specified"}</option>
                  )}
                  <option value="allowed">Pets allowed</option>
                  <option value="not-allowed">Pets not allowed</option>
                </select>
              </div>

              <div className="item fullWidth">
                <label htmlFor="income">Income requirements (optional)</label>
                <input id="income" name="income" defaultValue={details.income ?? ""} type="text"
                  placeholder="Specify any applicable requirements" />
              </div>
            </div>
          </section>

          <div className="listingActions">
            <p>{editing ? "Changes apply when you save." : "Review your property information before publishing."}</p>
            {error && <div className="listingError" role="alert">{error}</div>}
            <div className="listingButtons">
              {editing && (
                <button type="button" className="cancelListing" disabled={pending}
                  onClick={() => navigate("/profile?section=listings", { replace: true })}>
                  Cancel
                </button>
              )}
              <button className="sendButton" disabled={pending}>
                {editing ? (pending ? "Saving…" : "Save changes") : (pending ? "Publishing…" : "Publish listing")}
              </button>
            </div>
          </div>
        </form>

        <aside className="listingSidebar">
          <section className="listingSection">
            <h2>Property photos</h2>
            <p>Make a great first impression with quality images.</p>

            <fieldset className="uploadArea" disabled={pending}>
              <svg width="38" height="38" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.5"
                aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
              <strong>Add property photos</strong>
              <span>Select images from your device.</span>

              <UploadWidget
                uwConfig={{
                  multiple: true,
                  cloudName: "dx3vungqy",
                  uploadPreset: "reactEstate",
                  folder: "posts",
                }}
                setState={setImages}
              />
            </fieldset>

            <p className="photoCount" aria-live="polite">
              {images.length} {images.length === 1 ? "photo" : "photos"}
            </p>

            <div className="photoGrid">
              {images.map((image, index) => (
                <div key={index}>
                  <div className="photoPreview">
                    <img src={image} alt={`Property photo ${index + 1}`} />
                    {index === 0 && <span className="coverLabel">Cover</span>}
                    <button
                      type="button"
                      disabled={pending}
                      aria-label={`Remove photo ${index + 1}`}
                      onClick={() => setImages(prev =>
                        prev.filter((_, i) => i !== index))}
                    >×</button>
                  </div>
                  {index > 0 && (
                    <button type="button" className="chooseCover" disabled={pending}
                      aria-label={`Make photo ${index + 1} the cover`}
                      onClick={() => setImages(prev => [prev[index], ...prev.filter((_, i) => i !== index)])}>
                      Make cover
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="listingSection listingTips">
            <h2>Listing tips</h2>
            <ul>
              <li>Use clear, well-lit property photos.</li>
              <li>Make your first photo the strongest.</li>
              <li>Provide accurate pricing and dimensions.</li>
              <li>Verify the property location.</li>
              <li>Describe important features honestly.</li>
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}

export default NewPostPage;
