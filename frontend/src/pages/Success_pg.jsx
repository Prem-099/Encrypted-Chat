import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import s from "../styles/success.module.css";

const SuccessPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [statusMessage, setStatusMessage] = useState("Validating reset...");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");

    const cameFromResetPage = location.state?.from === "reset-pwd";

    if (cameFromResetPage && token) {
      setStatusMessage("Password reset successful. Redirecting to login...");

      axios
        .get(`http://127.0.0.1:8000/api/token-cleaner?token=${token}`)
        .then((res) => {
          console.log("Token cleanup:", res.data);
        })
        .catch((err) => {
          console.error("Token cleanup failed:", err);
        });

      const timer = setTimeout(() => {
        navigate("/login");
      }, 2000);

      return () => clearTimeout(timer);
    } else {
      setStatusMessage("Invalid access. Redirecting...");
      setTimeout(() => {
        navigate("/login");
      }, 1000);
    }
  }, [navigate, location]);

  return (
    <div className={s.container}>
      <h3 style={{color: statusMessage.includes("successful")?"green": "red"}}>{statusMessage}</h3>
      <p>Please wait...</p>
    </div>
  );
};

export default SuccessPage;