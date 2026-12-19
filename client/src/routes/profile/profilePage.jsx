import Chat from "../../component/chat/chat";

import "./profilePage.scss";
import apiRequest from "../../library/apiRequest";
import { Await, Link, useNavigate, useLoaderData } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { Suspense, useState, useContext } from "react";
import List from "../../component/list/list";

function ProfilePage() {
  const data = useLoaderData();
  // console.log("chatResponse data:", data.chatResponse);

  // console.log("data from profile", data);

  const { currentUser, updateUser, session, authBusy } = useContext(AuthContext);
  const navigate = useNavigate();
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
  return (
    <div className="profilePage">
      <div className="details">
        <div className="wrapper">
          <div className="title">
            <h1>User Information</h1>
            <Link className="profileAction" to="/profile/update">Update profile</Link>
          </div>
          <div className="info">
            <span>
              Avatar:
              <img src={currentUser.avatar || "/noavatar.jpg"} alt="" />
            </span>
            <span>
              Username:<b>{currentUser.username}</b>
            </span>
            <span>
              Email:<b>{currentUser.email}</b>
            </span>
            <button disabled={loggingOut} onClick={handleLogout}>{loggingOut ? "Signing out…" : "Sign out"}</button>
            {logoutError && <p role="alert">{logoutError}</p>}
          </div>
          <div className="title">
            <h1>My listings</h1>
            <Link className="profileAction" to="/add">Create listing</Link>
          </div>

          <Suspense fallback={<p>Loading your posts...</p>}>
            <Await
              resolve={data.postResponse}
              errorElement={<p>Error loading posts!</p>}
            >
              {(postResponse) => {
                // Ensure postResponse.data.userPosts exists and is an array
                const userPosts = Array.isArray(postResponse.data.userPosts)
                  ? postResponse.data.userPosts.filter(
                      (post) => post.userId === currentUser.id
                    )
                  : [];

                if (!userPosts.length) {
                  return <p>You have not created any posts yet.</p>;
                }

                return <List posts={userPosts} />;
              }}
            </Await>
          </Suspense>

          <div className="title">
            <h1>Saved properties</h1>
          </div>

          <Suspense fallback={<p>Loading....</p>}>
            <Await
              resolve={data.postResponse}
              errorElement={<p>Error loading posts!</p>}
            >
              {(postResponse) => <List posts={postResponse.data.savedPosts} />}
            </Await>
          </Suspense>
        </div>
      </div>

      <div className="chatContainer">
        <div className="wrapper">
          <Suspense fallback={<p>Loading....</p>}>
            <Await
              resolve={data.chatResponse}
              errorElement={<p>Error loading chats!</p>}
            >
              {(chatResponse) => <Chat key={`${currentUser.id}:${session.current}`} chats={chatResponse.data} />}
            </Await>
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
