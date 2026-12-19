import { Link } from "react-router-dom";
import "./footer.scss";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footerContainer">
        <div className="footerBrand">
          <Link to="/" className="footerLogo">
            ReactEstate
          </Link>
          <p>
            Discover your next home. Explore properties,
            compare locations and connect with property owners.
          </p>
        </div>

        <div className="footerSection">
          <h3>Explore</h3>
          <Link to="/list">All properties</Link>
          <Link to="/list?type=buy">Buy a property</Link>
          <Link to="/list?type=rent">Rent a property</Link>
          <Link to="/add">List your property</Link>
        </div>

        <div className="footerSection">
          <h3>Your account</h3>
          <Link to="/profile">My profile</Link>
          <Link to="/login">Sign in</Link>
          <Link to="/register">Create an account</Link>
        </div>

        <div className="footerSection">
          <h3>Property types</h3>
          <Link to="/list?property=apartment">Apartments</Link>
          <Link to="/list?property=house">Houses</Link>
          <Link to="/list?property=condo">Condos</Link>
          <Link to="/list?property=land">Land</Link>
        </div>
      </div>

      <div className="footerBottom">
        <p>
          &copy; {new Date().getFullYear()} ReactEstate.
          All rights reserved.
        </p>
        <p>Discover. Explore. Connect.</p>
      </div>
    </footer>
  );
}
