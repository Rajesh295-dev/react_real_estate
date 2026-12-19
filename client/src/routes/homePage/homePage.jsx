import { Link } from "react-router-dom";
import SearchBar from "../../component/searchBar/SearchBar";
import "./homePage.scss";

export default function HomePage() {
  return (
    <main className="homePage">
      <section className="estateVideoHero">
        <video
          className="estateBackgroundVideo"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/feature3.webp"
          aria-hidden="true"
        >
          <source src="/video1.mp4" type="video/mp4" />
        </video>

        <div className="estateVideoOverlay" />

        <div className="estateHeroContent">
          <p className="estateEyebrow">
            REACTESTATE · BUY OR RENT
          </p>

          <h1>Find a place that feels like home.</h1>

          <p className="estateHeroDescription">
            Discover your next home. Explore properties,
            compare locations and connect with property owners.
          </p>

          <SearchBar />
        </div>
      </section>
    
      <section className="estateCategories">
        <div className="estateSectionHeading">
          <p className="estateSectionLabel">EXPLORE YOUR OPTIONS</p>
          <h2>Find your kind of home</h2>
          <p>Explore properties that fit your lifestyle.</p>
        </div>

        <div className="estateCategoryGrid">
          {[
            ["Apartments", "apartment", "Modern spaces for everyday living."],
            ["Houses", "house", "More space to make your own."],
            ["Condos", "condo", "Comfort and convenience combined."],
            ["Land", "land", "Build something of your own."],
          ].map(([title, type, description]) => (
            <Link
              key={type}
              to={`/list?property=${type}`}
              className={`estateCategoryCard ${type}`}
            >
              <div className="estateCategoryContent">
                <h3>{title}</h3>
                <p>{description}</p>
                <span>Explore {title.toLowerCase()} →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="estateJourney">
        <div className="estateSectionHeading">
          <p className="estateSectionLabel">YOUR NEXT MOVE</p>
          <h2>Real estate, made simpler.</h2>
          <p>Find your next home or connect with prospective buyers.</p>
        </div>

        <div className="estateJourneyGrid">
          <article>
            <span className="estateSectionLabel">FOR BUYERS & RENTERS</span>
            <h3>Find a property</h3>
            <p>
              Discover listings, compare locations, save favorites
              and connect directly with property owners.
            </p>
            <Link to="/list" className="estateAction">
              Explore properties →
            </Link>
          </article>

          <article>
            <span className="estateSectionLabel">FOR PROPERTY OWNERS</span>
            <h3>List your property</h3>
            <p>
              Publish listings, manage your properties and
              communicate with prospective buyers and renters.
            </p>
            <Link to="/add" className="estateAction secondary">
              Create a listing →
            </Link>
          </article>
        </div>
      </section>

    </main>
  );
}
