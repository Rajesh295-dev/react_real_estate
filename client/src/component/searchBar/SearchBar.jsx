import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./searchBar.scss";

export default function SearchBar() {
  const [type, setType] = useState("buy");
  const navigate = useNavigate();
  const search = (event) => {
    event.preventDefault();
    const params = new URLSearchParams({ type });
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (value.trim()) params.set(key, value.trim());
    }
    navigate(`/list?${params}`);
  };
  return <div className="searchBar">
    <div className="type">{["buy", "rent"].map(value => <button type="button" key={value} aria-pressed={type === value} className={type === value ? "active" : ""} onClick={() => setType(value)}>{value}</button>)}</div>
    <form onSubmit={search}>
      <input name="city" aria-label="City" placeholder="City" />
      <input type="number" name="minPrice" min="0" aria-label="Minimum price" placeholder="Min price" />
      <input type="number" name="maxPrice" min="0" aria-label="Maximum price" placeholder="Max price" />
      <button type="submit">Search</button>
    </form>
  </div>;
}
