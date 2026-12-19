import { useContext, useState } from "react";
import "./navbar.scss";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useNotificationStore } from "../../library/notificationStore";

function Navbar() {
  const [open, setOpen] = useState(false);
  const { currentUser } = useContext(AuthContext);
  const number = useNotificationStore((state) => state.number);
  // Function to close the menu
  const handleCloseMenu = () => {
    setOpen(false);
  };
  // const user = true;
  return (
    <nav className="nav">
      <div className="left">
        <Link to="/" className="logo" aria-label="ReactEstate home">
          <span> ReactEstate </span>

        </Link>
        <Link to="">Home</Link>
        <Link to="/list">Explore properties</Link>

      </div>

      <div className="right">
        {currentUser ? (
          <div className="user">
            <Link to="/profile" aria-label="View profile">
              <img src={currentUser.avatar || "/noavatar.jpg"} alt="" />
            </Link>
            <span>{currentUser.username}</span>
            <Link to="/profile" className="profile">
              {number > 0 && <div className="notification">{number}</div>}
              <span>Profile</span>
            </Link>
          </div>
        ) : (
          <>
            <a href="/login">Sign In</a>
            <a href="/register" className="signUp">
              Sign Up
            </a>
          </>
        )}

        <div className="menuIcon">
          {currentUser ? (
            <Link to="/profile">
              <img
                src={currentUser.avatar || "/noavatar.jpg"} // Fallback to "noavatar.jpg" if no avatar
                alt="profile"
                className="profileIcon"
              />
            </Link>
          ) : (
            <Link to="/login">
              <img
                src="/noavatar.jpg" // Show "noavatar.jpg" if no user
                alt="no-user"
                className="profileIcon"
              />
            </Link>
          )}
          <button type="button" aria-expanded={open} aria-controls="estate-menu" aria-label="Toggle navigation" onClick={() => setOpen(prev => !prev)}>Menu</button>
        </div>

        {/* <div className={open ? "menu active " : "menu"}>
          <Link to="">Home</Link>
          <a href="">About</a>
          <Link to="/list">Explore properties</Link>
          <a to="/list">Explore properties</a>
          <a href="">Agents</a>
          <a href="/login">Sign In</a>
          <a href="/register">Sign Up</a>
        </div> */}

        <div id="estate-menu" hidden={!open} className={open ? "menu active " : "menu"}>
          <Link to="/" onClick={handleCloseMenu}>
            Home
          </Link>
          <Link to="/list" onClick={handleCloseMenu}>
            Explore properties
          </Link>
          <a href="/login">Sign In</a>
          <a href="/register">Sign Up</a>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
