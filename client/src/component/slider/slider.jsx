import { useState } from "react";
import "./slider.scss";

function Gallery({ images }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const current = Math.min(index, images.length - 1);
  const move = (step) => { setIndex((current + step + images.length) % images.length); setFailed(false); };
  return <section className="estateGallery" aria-label="Property photos">
    {failed ? <p role="status">Photo unavailable</p> : <img key={current} src={images[current]} alt={`Property photo ${current + 1}`} onError={() => setFailed(true)} />}
    {images.length > 1 && <div className="galleryControls"><button type="button" onClick={() => move(-1)}>Previous photo</button><span aria-live="polite">{current + 1} / {images.length}</span><button type="button" onClick={() => move(1)}>Next photo</button></div>}
  </section>;
}
export default function Slider({ images }) {
  const list = (Array.isArray(images) ? images : [images]).filter(value => typeof value === "string" && value.trim());
  return list.length ? <Gallery key={JSON.stringify(list)} images={list} /> : <p className="estateGallery" role="status">No property photos available.</p>;
}
