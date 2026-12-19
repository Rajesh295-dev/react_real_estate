import "./filter.scss";
import { useSearchParams } from "react-router-dom";

export default function Filter() {
  const [params, setParams] = useSearchParams();
  const submit = (event) => {
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (value.trim()) next.set(key, value.trim());
    }
    setParams(next);
  };
  return <div className="filter">
    <h1>{params.get("city") ? `Properties in ${params.get("city")}` : "Explore properties"}</h1>
    <form key={params.toString()} className="bottom" onSubmit={submit}>
      <div className="item"><label htmlFor="city">City</label><input id="city" name="city" defaultValue={params.get("city") || ""} /></div>
      <div className="item"><label htmlFor="type">Listing type</label><select id="type" name="type" defaultValue={params.get("type") || ""}><option value="">Any</option><option value="buy">Buy</option><option value="rent">Rent</option></select></div>
      <div className="item"><label htmlFor="property">Property type</label><select id="property" name="property" defaultValue={params.get("property") || ""}><option value="">Any</option>{["apartment", "house", "condo", "land"].map(value => <option key={value} value={value}>{value}</option>)}</select></div>
      {[ ["minPrice", "Minimum price"], ["maxPrice", "Maximum price"], ["bedroom", "Bedrooms"] ].map(([name, label]) => <div className="item" key={name}><label htmlFor={name}>{label}</label><input id={name} name={name} type="number" min="0" defaultValue={params.get(name) || ""} /></div>)}
      <button type="submit" className="button">Apply filters</button>
      <button type="button" onClick={() => setParams({})}>Clear filters</button>
    </form>
  </div>;
}
