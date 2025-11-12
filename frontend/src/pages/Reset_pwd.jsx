import axios from "axios";
import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import s from "../styles/ResetPwd.module.css";
import { password_strength_checker } from "../utils/password_strength_checker";
import { getStrengthColor } from "../utils/strength_color";

const ResetPassword = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [feedback,setFeedback] = useState("");
  const [strength,setStrength] = useState("");

  useEffect(()=>{
    if(!token){
      setFeedback("Missing token. Please request a new password reset.");
      setTimeout(() => {
        navigate("/forgot-pwd");
      }, 2000);
      return;
    }
  },[token, navigate]);

  const handlePassword = (e)=>{
    setStrength(password_strength_checker(e).strength)
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password.trim() || !confirm.trim()) {
      return;
    }

    if (password !== confirm) {
      setFeedback("Passwords did not match");
      return;
    }

    try {
      const res = await axios.post("http://127.0.0.1:8000/forgot-password/reset-pwd", {
        token,
        new_password: password,
      });
      setFeedback(res.data.message || "Password reset successfully!");
      setTimeout(() => navigate(`/success?token=${token}`, { state: { from: "reset-pwd"}}), 1500);
    } catch (err) {
      console.error(err.response?.data?.detail || "Invalid or expired token");
      setFeedback(err.response?.data?.detail || "Invalid or expired token");
    }
  };

  return (
    <div className={s.container} >
      <div className={s.resetCont}>
        <h2 className={s.title}>Reset Password</h2>
        <form className={s.form} onSubmit={handleSubmit}>
          <label>New Password:</label>
          <input
            type="password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => {setPassword(e.target.value); handlePassword(e.target.value);}}
          />

          <label>Confirm Password:</label>
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {strength && <p>Password Strength: <span style={{color: getStrengthColor(strength)}}>{strength}</span>  </p>}
          {feedback && <p className={s.feedback} style={{ color: feedback.includes("successful")? "green" : "red" }}>{feedback}</p>}
          <button className={s.submitBtn} type="submit">Reset Password</button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;

