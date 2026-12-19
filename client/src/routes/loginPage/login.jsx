import apiRequest from "../../library/apiRequest.js";
import "./login.scss";
import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/AuthContext.jsx";

function Login() {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { updateUser, session, authBusy } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (authBusy.current) return;
    authBusy.current = true;
    const epoch = session.current;
    setError("");
    setIsLoading(true);

    const formData = new FormData(e.target);
    const username = formData.get("username");
    const password = formData.get("password");

    try {
      const res = await apiRequest.post("/auth/login", { username, password });
      if (session.current !== epoch) return;
      updateUser(res.data);
      navigate("/");
    } catch (err) {
      const status = err.response?.status;
      if (status === 429) {
        setError("Too many attempts. Please wait before trying again.");
      } else if ([400, 401, 403, 404].includes(status)) {
        setError("Check your username and password and try again.");
      } else {
        setError("Unable to sign in right now. Please try again later.");
      }
    } finally {
      authBusy.current = false;
      setIsLoading(false);
    }
  };

  return (
    <div className="login">
      {/* Navbar */}
      <div className="navbar">
        <Link to="/" className="logo">
          <span className="brandName">ReactEstate</span>
          <img
            src="/logo1.jpg"
            alt="ReactRealAgent Logo"
            className="logoImage"
          />
        </Link>
      </div>

      {/* Main Content */}
      <div className="contentContainer">
        <div className="formContainer">
          <form onSubmit={handleSubmit}>
            <h1>Welcome Back</h1>
            <input
              name="username"
              autoComplete="username"
              aria-label="Username"
              required
              minLength={3}
              maxLength={20}
              type="text"
              placeholder="Username"
            />
            <input
              name="password"
              autoComplete="current-password"
              aria-label="Password"
              type="password"
              required
              placeholder="Password"
            />
            <button disabled={isLoading}>
              {isLoading ? "Logging in..." : "Login"}
            </button>
            {error && <span role="alert">{error}</span>}
            <Link to="/register">Create an account</Link>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
