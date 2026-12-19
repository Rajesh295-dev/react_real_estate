import SearchBar from "../../component/searchBar/SearchBar";
import "./homePage.scss";

export default function HomePage() {
  return <main className="homePage">
    <section className="estateHero">
      <div><p className="eyebrow">REACTESTATE · BUY OR RENT</p><h1>Find a place that feels like home.</h1><p>Explore properties, compare details and save your favorites.</p><SearchBar /></div>
      <img src="/feature3.webp" alt="" />
    </section>
    <section className="estateSteps" aria-label="Explore ReactEstate">
      <h2>Make your next move</h2>
      <div>{[["Discover", "Search by city, price and property type."], ["Compare", "Explore listing details and locations."], ["Save", "Keep your favorite properties in your account."]].map(([title, description]) => <article key={title}><h3>{title}</h3><p>{description}</p></article>)}</div>
    </section>
  </main>;
}
