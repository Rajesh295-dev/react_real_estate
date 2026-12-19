import Chat from "../../component/chat/chat";

import "./profilePage.scss";
import apiRequest from "../../library/apiRequest";
import { Await, Link, useNavigate, useLoaderData, useRevalidator, useSearchParams } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { Suspense, useRef, useState, useContext } from "react";
import List from "../../component/list/list";

function ProfilePage() {
  const data = useLoaderData();
  // console.log("chatResponse data:", data.chatResponse);

  // console.log("data from profile", data);

  const { currentUser, updateUser, session, authBusy } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSection = searchParams.get("section");
  const validSections = ["overview", "saved", "listings", "messages", "account"];

  const activeSection = validSections.includes(requestedSection)
    ? requestedSection
    : "overview";

  const setActiveSection = (section) => {
    if (!validSections.includes(section)) return;

    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (section === "overview") {
        next.delete("section");
      } else {
        next.set("section", section);
      }

      return next;
    }, { preventScrollReset: true });
  };
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const { revalidate } = useRevalidator();
  const deleteLock = useRef(false);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState(null);

  async function deleteListing(post) {
    if (activeSection !== "listings" || !post.id || !currentUser?.id ||
        post.userId !== currentUser.id || deleteLock.current || authBusy.current) return;

    const epoch = session.current;
    const label = [post.title, post.address, post.city].filter(Boolean).join(" — ");
    if (!window.confirm(
      `Delete “${label}”?\n\nThis permanently removes the listing and its saved bookmarks. This cannot be undone.`
    )) return;

    deleteLock.current = true;
    setDeleting(post.id);
    setNotice(null);
    try {
      await apiRequest.delete("/posts/" + encodeURIComponent(post.id));
      if (session.current !== epoch) return;
      setNotice({ text: `Deleted “${post.title}”.` });
      revalidate();
    } catch (err) {
      if (session.current !== epoch) return;
      const status = err.response?.status;
      const messages = {
        401: "Please sign in again to delete a listing.",
        403: "Only the listing owner can delete this property.",
        404: "This listing is no longer available.",
      };
      setNotice({
        error: true,
        text: messages[status] || "Deletion could not be confirmed. Refresh before trying again.",
      });
      if (status === 404) revalidate();
    } finally {
      deleteLock.current = false;
      setDeleting(null);
    }
  }

  function renderListingActions(post) {
    if (!post.id || post.userId !== currentUser.id) return null;
    return (
      <>
        <button
          type="button"
          className="editListing"
          aria-label={`Edit listing: ${post.title}, ${post.address}`}
          disabled={loggingOut || deleting !== null}
          onClick={() => navigate("/edit/" + encodeURIComponent(post.id))}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4" />
          </svg>
          Edit
        </button>
        <button
          type="button"
          className="deleteListing"
          aria-label={`Delete listing: ${post.title}, ${post.address}`}
          disabled={loggingOut || deleting !== null}
          onClick={() => deleteListing(post)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
          </svg>
          {deleting === post.id ? "Deleting…" : "Delete"}
        </button>
      </>
    );
  }

  const handleLogout = async () => {
    if (authBusy.current) return;
    authBusy.current = true;
    setLoggingOut(true);
    setLogoutError("");
    const epoch = session.current;
    try {
      await apiRequest.post("/auth/logout");
      if (session.current !== epoch) return;
      try {
        await navigate("/", { replace: true, flushSync: true });
      } finally {
        if (session.current === epoch) updateUser(null);
      }
    } catch {
      if (session.current === epoch) setLogoutError("Unable to sign out. Please retry.");
    } finally {
      authBusy.current = false;
      setLoggingOut(false);
    }
  };
  const sections = [
    { id: "overview", label: "Overview" },
    { id: "saved", label: "Saved properties" },
    { id: "listings", label: "My listings" },
    { id: "account", label: "Account settings" },
  ];

  return (
    <main className="profilePage">
      <header className="dashboardHeader">
        <div>
          <span className="dashboardEyebrow">YOUR WORKSPACE</span>
          <h1>My Dashboard</h1>
          <p>Manage your properties, conversations and account.</p>
        </div>
        <div className="dashboardHeaderActions">
          <button
            type="button"
            className={`dashboardMessageButton ${
              activeSection === "messages" ? "active" : ""
            }`}
            aria-pressed={activeSection === "messages"}
            onClick={() =>
              setActiveSection(
                activeSection === "messages" ? "overview" : "messages"
              )
            }
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.8-4.2A8.5 8.5 0 1 1 21 11.5Z" />
            </svg>
            Messages
          </button>

          <Link className="profileAction" to="/add">
            + Create listing
          </Link>
        </div>
      </header>

      <div className="dashboardLayout">
        <aside className="dashboardSidebar">
          <div className="dashboardIdentity">
            <img
              src={currentUser.avatar || "/noavatar.jpg"}
              alt=""
            />
            <div>
              <strong>{currentUser.username}</strong>
              <span>Personal account</span>
            </div>
          </div>

          <nav aria-label="Dashboard navigation">
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                aria-current={
                  activeSection === section.id ? "page" : undefined
                }
                className={
                  activeSection === section.id ? "active" : ""
                }
                onClick={() => setActiveSection(section.id)}
              >
                {section.label}
              </button>
            ))}
          </nav>

          <div className="dashboardLogout">
            <button
              type="button"
              disabled={loggingOut || deleting !== null}
              onClick={handleLogout}
            >
              {loggingOut ? "Signing out…" : "Sign out"}
            </button>
            {logoutError && <p role="alert">{logoutError}</p>}
          </div>
        </aside>

        <div className="dashboardContent">
          {["overview", "saved", "listings"].includes(activeSection) && (
            <Suspense fallback={<p role="status">Loading properties…</p>}>
              <Await
                resolve={data.postResponse}
                errorElement={<p role="alert">Unable to load properties.</p>}
              >
                {(response) => {
                  const listings = Array.isArray(response.data.userPosts)
                    ? response.data.userPosts.filter(
                        (post) => post.userId === currentUser.id
                      )
                    : [];

                  const saved = Array.isArray(response.data.savedPosts)
                    ? response.data.savedPosts
                    : [];

                  const showListings = activeSection === "listings";
                  const properties = showListings ? listings : saved;

                  return (
                    <>
                      {activeSection === "overview" && (
                        <div className="dashboardStats">
                          <button onClick={() => setActiveSection("saved")}>
                            <span>Saved properties</span>
                            <strong>{saved.length}</strong>
                            <small>View shortlist</small>
                          </button>

                          <button onClick={() => setActiveSection("listings")}>
                            <span>My listings</span>
                            <strong>{listings.length}</strong>
                            <small>Manage listings</small>
                          </button>

                          <button onClick={() => setActiveSection("messages")}>
                            <span>Conversations</span>
                            <Suspense fallback={<strong>…</strong>}>
                              <Await
                                resolve={data.chatResponse}
                                errorElement={<strong>—</strong>}
                              >
                                {(response) => (
                                  <strong>
                                    {Array.isArray(response.data)
                                      ? response.data.length
                                      : "—"}
                                  </strong>
                                )}
                              </Await>
                            </Suspense>
                            <small>Open messages</small>
                          </button>
                        </div>
                      )}

                      <section className="dashboardPanel">
                        <div className="dashboardSectionHeader">
                          <div>
                            <h2>
                              {showListings ? "My listings" : "Saved properties"}
                            </h2>
                            <p>
                              {showListings
                                ? "Manage your published properties."
                                : "Your personal property shortlist."}
                            </p>
                          </div>
                          <Link
                            className="dashboardSecondary"
                            to={showListings ? "/add" : "/list"}
                          >
                            {showListings ? "Create listing" : "Explore properties"}
                          </Link>
                        </div>

                        {showListings && notice && (
                          <p className="listingNotice" role={notice.error ? "alert" : "status"}>
                            {notice.text}
                          </p>
                        )}
                        {properties.length > 0 ? (
                          <div className="dashboardProperties">
                            <List
                              posts={properties}
                              renderAction={showListings ? renderListingActions : undefined}
                            />
                          </div>
                        ) : (
                          <div className="dashboardEmpty">
                            <h3>
                              {showListings
                                ? "No listings yet"
                                : "No saved properties yet"}
                            </h3>
                            <p>
                              {showListings
                                ? "Create your first property listing."
                                : "Save properties you love while exploring."}
                            </p>
                            <Link
                              className="profileAction"
                              to={showListings ? "/add" : "/list"}
                            >
                              {showListings ? "Create listing" : "Explore properties"}
                            </Link>
                          </div>
                        )}
                      </section>
                    </>
                  );
                }}
              </Await>
            </Suspense>
          )}

          <section
            className="dashboardPanel dashboardMessages"
            hidden={activeSection !== "messages"}
          >
            <Suspense fallback={<p role="status">Loading conversations…</p>}>
              <Await
                resolve={data.chatResponse}
                errorElement={<p role="alert">Unable to load conversations.</p>}
              >
                {(response) => (
                  <Chat
                    key={`${currentUser.id}:${session.current}`}
                    chats={response.data}
                  />
                )}
              </Await>
            </Suspense>
          </section>

          {activeSection === "account" && (
            <section className="dashboardPanel">
              <div className="dashboardSectionHeader">
                <div>
                  <h2>Account settings</h2>
                  <p>Manage your personal information.</p>
                </div>
                <Link className="profileAction" to="/profile/update">
                  Update profile
                </Link>
              </div>

              <div className="dashboardAccount">
                <img
                  src={currentUser.avatar || "/noavatar.jpg"}
                  alt="Profile avatar"
                />
                <dl>
                  <dt>Username</dt>
                  <dd>{currentUser.username}</dd>
                  <dt>Email address</dt>
                  <dd>{currentUser.email}</dd>
                </dl>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export default ProfilePage;
