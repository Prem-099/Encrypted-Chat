import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import s from "../styles/Login.module.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("chat_token") && localStorage.getItem("chat_user")) {
      navigate("/chat");
    }
  }, [navigate]);

  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setFeedback("");

    if (!username || !password) {
      setFeedback("Both fields are required.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await axios.post(
        "http://127.0.0.1:8000/auth/login",
        new URLSearchParams({
          username,
          password,
        }),
        {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        }
      );

      const data = res.data;
      localStorage.setItem("chat_token", data.access_token);
      localStorage.setItem("chat_user", data.username);

      setFeedback("Login successful! Redirecting...");
      setTimeout(() => navigate("/chat"), 800);
    } catch (err) {
      let msg;
      if (err.response) {
        msg = err.response.data?.detail || "Login failed. Please try again.";
      } else if (err.request) {
        msg = "Server is not reachable. Please try again later.";
        console.error("Network error:", err.message);
      } else {
        msg = `Error: ${err.message}`;
      }
      setFeedback(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={s.container}>
      <div className={s.loginContainer}>
        <h2 className={s.title}>Encrypted Chat Login</h2>

        <form className={s.form} onSubmit={handleLogin}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="off"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="off"
            required
          />

          <div className={s.passwordCont}>
            <p className={s.forgotPass}>
              <Link to="/forgot-pwd">Forgot Password?</Link>
            </p>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={togglePassword}
              id="showPassword"
            />
            <label htmlFor="showPassword" className={s.showPass}>
              Show Password
            </label>
          </div>

          <button type="submit" className={s.submitBtn} disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
        </form>

        {feedback && (
          <p className={`${s.feedback} ${feedback.includes("successful") ? s.success : s.error}`}>
            {feedback}
          </p>
        )}

        <p className={s.redirect}>
          Don’t have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;