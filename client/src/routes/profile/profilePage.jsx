import Chat from "../../component/chat/chat";

import "./profilePage.scss";
import apiRequest from "../../library/apiRequest";
import { Await, Link, useNavigate, useLoaderData, useSearchParams } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { Suspense, useState, useContext } from "react";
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

  // useEffect(() => {
  //   if (!currentUser) {
  //     navigate("/login");
  //   }
  // }, [currentUser, navigate]);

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
              disabled={loggingOut}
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

                        {properties.length > 0 ? (
                          <div className="dashboardProperties">
                            <List posts={properties} />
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
