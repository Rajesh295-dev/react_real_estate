import { useContext, useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useNotificationStore } from "../../library/notificationStore";
import { SocketContext } from "../../context/SocketContext";
import NotificationBell from "./NotificationBell";
import "./navbar.scss";

const propertyLinks = [
  { label: "Buy", to: "/list?type=buy" },
  { label: "Rent", to: "/list?type=rent" },
  { label: "Explore", to: "/list" },
];

const resourceLinks = [
  { label: "Browse apartments", to: "/list?property=apartment" },
  { label: "Browse houses", to: "/list?property=house" },
  { label: "Browse condos", to: "/list?property=condo" },
  { label: "Browse land", to: "/list?property=land" },
];

function Navbar() {
  const [open, setOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const { currentUser } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const refresh = useNotificationStore((state) => state.fetch);
  const userId = currentUser?.id;

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    const update = () => { void refresh(controller.signal); };
    const onFocus = () => { if (!document.hidden) update(); };
    socket?.on("getMessage", update);
    socket?.on("connect", update);
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(onFocus, 30000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      socket?.off("getMessage", update);
      socket?.off("connect", update);
    };
  }, [userId, socket, refresh]);
  const location = useLocation();
  const resourcesRef = useRef(null);
  const resourcesButtonRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    setOpen(false);
    setResourcesOpen(false);
  }, [location]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        resourcesRef.current &&
        !resourcesRef.current.contains(event.target)
      ) {
        setResourcesOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key !== "Escape") return;

      if (resourcesOpen) {
        setResourcesOpen(false);
        resourcesButtonRef.current?.focus();
      }

      if (open) {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, resourcesOpen]);

  const closeMenus = () => {
    setOpen(false);
    setResourcesOpen(false);
  };

  const accountLinks = currentUser && (
    <>
      <Link to="/profile" className="profileLink" aria-label="My dashboard" onClick={closeMenus}>
        <img src={currentUser.avatar || "/noavatar.jpg"} alt="" />
      </Link>
      <NotificationBell key={currentUser.id} userId={currentUser.id} closeMenus={closeMenus} />
    </>
  );

  return (
    <nav className="nav" aria-label="Main navigation">
      <Link to="/" className="logo" onClick={closeMenus}>
        ReactEstate
      </Link>

      <div className="primaryNavigation">
        {propertyLinks.map(({ label, to }) => (
          <Link
            key={label}
            to={to}
            className="navLink"
            aria-current={
              location.pathname + location.search === to
                ? "page"
                : undefined
            }
          >
            {label}
          </Link>
        ))}

        <div className="resources" ref={resourcesRef}>
          <button
            ref={resourcesButtonRef}
            type="button"
            className="resourcesButton"
            aria-expanded={resourcesOpen}
            aria-controls="estate-resources"
            onClick={() => setResourcesOpen((prev) => !prev)}
          >
            Resources
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <div
            id="estate-resources"
            className="resourcesDropdown"
            hidden={!resourcesOpen}
          >
            <span className="dropdownHeading">
              Explore property types
            </span>

            {resourceLinks.map(({ label, to }) => (
              <Link key={label} to={to} onClick={closeMenus}>
                {label}
              </Link>
            ))}

            {!currentUser && (
              <Link to="/register" onClick={closeMenus}>
                Create an account
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="accountNavigation">
        {accountLinks || (
          <Link to="/login" className="navLink">
            Sign In
          </Link>
        )}

        <Link to="/add" className="listingButton">
          List a Property
        </Link>
      </div>

      <div className="mobileControls">
        {accountLinks}

        <button
          ref={menuButtonRef}
          type="button"
          className="mobileMenuButton"
          aria-expanded={open}
          aria-controls="estate-menu"
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <div id="estate-menu" className="mobileMenu" hidden={!open}>
        {propertyLinks.map(({ label, to }) => (
          <Link key={label} to={to} onClick={closeMenus}>
            {label}
          </Link>
        ))}

        <details>
          <summary>Resources</summary>
          {resourceLinks.map(({ label, to }) => (
            <Link key={label} to={to} onClick={closeMenus}>
              {label}
            </Link>
          ))}
        </details>

        {currentUser ? (
          <Link to="/profile" onClick={closeMenus}>
            Profile
          </Link>
        ) : (
          <>
            <Link to="/login" onClick={closeMenus}>
              Sign In
            </Link>
            <Link to="/register" onClick={closeMenus}>
              Create an account
            </Link>
          </>
        )}

        <Link
          to="/add"
          className="listingButton"
          onClick={closeMenus}
        >
          List a Property
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
