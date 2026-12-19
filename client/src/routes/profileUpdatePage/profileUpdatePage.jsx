import { useContext, useRef, useState } from "react";
import "./profileUpdatePage.scss";
import { AuthContext } from "../../context/AuthContext";
import apiRequest from "../../library/apiRequest";
import { useNavigate } from "react-router-dom";
import UploadWidget from "../../component/uploadWidget/uploadWidget";

function ProfileUpdatePage() {
  const { currentUser, updateUser, session } = useContext(AuthContext);
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [avatar, setAvatar] = useState([]);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true;
    const epoch = session.current;
    setPending(true);
    setError("");
    const formData = new FormData(e.target);

    const { username, email, password } = Object.fromEntries(formData);

    try {
      const res = await apiRequest.put(`/users/${currentUser.id}`, {
        username,
        email,
        password,
        avatar: avatar[0],
      });
      if (session.current !== epoch) return;
      updateUser(res.data);
      navigate("/profile");
    } catch {
      if (session.current === epoch) setError("Unable to update profile. Please retry.");
    } finally {
      lock.current = false;
      setPending(false);
    }
  };

  return (
    <div className="profileUpdatePage">
      <div className="formContainer">
        <form onSubmit={handleSubmit}>
          <h1>Update Profile</h1>
          <div className="item">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              defaultValue={currentUser.username}
            />
          </div>
          <div className="item">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue={currentUser.email}
            />
          </div>
          <div className="item">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="new-password" />
          </div>
          <button disabled={pending}>{pending ? "Saving…" : "Save changes"}</button>
          {error && <span role="alert">{error}</span>}
        </form>
      </div>
      <div className="sideContainer">
        <img
          src={avatar[0] || currentUser.avatar || "/noavatar.jpg"}
          alt=""
          className="avatar"
        />
        <UploadWidget
          uwConfig={{
            cloudName: "dx3vungqy",
            uploadPreset: "reactEstate",
            multiple: false,
            maxImageFileSize: 2000000,
            folder: "avatars",
          }}
          setState={setAvatar}
        />
      </div>
    </div>
  );
}

export default ProfileUpdatePage;
