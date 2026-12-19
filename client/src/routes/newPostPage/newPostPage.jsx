import { useContext, useRef, useState } from "react";
import "./newPostPage.scss";
import { AuthContext } from "../../context/AuthContext";
import Quill from "quill";
import DOMPurify from "dompurify";
import "quill/dist/quill.snow.css";
import { useEffect } from "react";
import apiRequest from "../../library/apiRequest";
import UploadWidget from "../../component/uploadWidget/uploadWidget";
import { useNavigate } from "react-router-dom";

function DescriptionEditor({ editorRef }) {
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
    editorRef.current = editor;
    const node = host.current;
    return () => {
      if (editorRef.current === editor) editorRef.current = null;
      node.replaceChildren();
    };
  }, [editorRef]);
  return <div ref={host} />;
}

function NewPostPage() {
  const { session } = useContext(AuthContext);
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const editorRef = useRef(null);
  const [images, setImages] = useState([]);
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

      const res = await apiRequest.post("/posts", {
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
          desc: description,
          utilities: inputs.utilities,
          pet: inputs.pet,
          income: inputs.income,
          size: parseInt(inputs.size),
        },
      });
      if (session.current === epoch) navigate("/" + res.data.id);
    } catch {
      if (session.current === epoch) setError("Could not confirm listing creation. Check your listings before retrying.");
    } finally {
      lock.current = false;
      setPending(false);
    }
  };

  return (
    <main className="newPostPage">
      <header className="listingHeader">
        <span className="eyebrow">PROPERTY MANAGEMENT</span>
        <h1>Create a property listing</h1>
        <p>Showcase your property to potential buyers and renters.</p>
      </header>

      <div className="listingLayout">
        <form className="listingForm" onSubmit={handleSubmit}>
          <section className="listingSection">
            <h2>Property information</h2>
            <p>Provide the essential details about your property.</p>

            <div className="fieldGrid">
              <div className="item fullWidth">
                <label htmlFor="title">Listing title</label>
                <input id="title" name="title" type="text"
                  placeholder="Modern apartment in downtown" required />
              </div>

              <div className="item">
                <label htmlFor="type">Listing type</label>
                <select id="type" name="type">
                  <option value="rent">For rent</option>
                  <option value="buy">For sale</option>
                </select>
              </div>

              <div className="item">
                <label htmlFor="property">Property type</label>
                <select id="property" name="property">
                  <option value="apartment">Apartment</option>
                  <option value="house">House</option>
                  <option value="condo">Condo</option>
                  <option value="land">Land</option>
                </select>
              </div>

              <div className="item">
                <label htmlFor="price">Price ($)</label>
                <input id="price" name="price" type="number"
                  min="1" step="1" placeholder="2500" required />
              </div>

              <div className="item">
                <label htmlFor="size">Total area (sqft)</label>
                <input id="size" name="size" type="number"
                  min="0" step="1" placeholder="1200" required />
              </div>

              <div className="item">
                <label htmlFor="bedroom">Bedrooms</label>
                <input id="bedroom" name="bedroom" type="number"
                  min="0" step="1" placeholder="3" required />
              </div>

              <div className="item">
                <label htmlFor="bathroom">Bathrooms</label>
                <input id="bathroom" name="bathroom" type="number"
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
                <input id="address" name="address" type="text"
                  placeholder="123 Main Street" required />
              </div>

              <div className="item fullWidth">
                <label htmlFor="city">City</label>
                <input id="city" name="city" type="text"
                  placeholder="Baltimore" required />
              </div>

              <div className="item">
                <label htmlFor="latitude">Latitude</label>
                <input id="latitude" name="latitude" type="number"
                  min="-90" max="90" step="any"
                  placeholder="39.2904" required />
              </div>

              <div className="item">
                <label htmlFor="longitude">Longitude</label>
                <input id="longitude" name="longitude" type="number"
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
              <DescriptionEditor editorRef={editorRef} />
            </div>
          </section>

          <section className="listingSection">
            <h2>Property policies</h2>
            <p>Communicate expectations to prospective occupants.</p>

            <div className="fieldGrid">
              <div className="item">
                <label htmlFor="utilities">Utilities</label>
                <select id="utilities" name="utilities">
                  <option value="owner">Owner is responsible</option>
                  <option value="tenant">Tenant is responsible</option>
                  <option value="shared">Shared</option>
                </select>
              </div>

              <div className="item">
                <label htmlFor="pet">Pet policy</label>
                <select id="pet" name="pet">
                  <option value="allowed">Pets allowed</option>
                  <option value="not-allowed">Pets not allowed</option>
                </select>
              </div>

              <div className="item fullWidth">
                <label htmlFor="income">Income requirements (optional)</label>
                <input id="income" name="income" type="text"
                  placeholder="Specify any applicable requirements" />
              </div>
            </div>
          </section>

          <div className="listingActions">
            <p>Review your property information before publishing.</p>
            {error && <div className="listingError" role="alert">{error}</div>}
            <button className="sendButton" disabled={pending}>
              {pending ? "Publishing…" : "Publish listing"}
            </button>
          </div>
        </form>

        <aside className="listingSidebar">
          <section className="listingSection">
            <h2>Property photos</h2>
            <p>Make a great first impression with quality images.</p>

            <div className="uploadArea">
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
            </div>

            <p className="photoCount" aria-live="polite">
              {images.length} photos added
            </p>

            <div className="photoGrid">
              {images.map((image, index) => (
                <div className="photoPreview" key={index}>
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
