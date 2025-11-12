import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import s from "../styles/ForgotPwd.module.css";

const ForgotPwd = () => {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault();
    setFeedback("");
    
    if (!email) {
      toast.error("Email is required");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/forgot-password/reset-request",
        { email },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const msg = res.data.message || "Reset link sent to your email.Please check your mail";
      toast.success(msg);
      setFeedback(msg);
      setEmail("");
      
    } catch (err) {
      let msg;
      if (err.response) {
        msg = err.response.data?.detail || err.response.data?.message || "Password reset failed. Please try again.";
      } else if (err.request) {
        msg = "Server is not reachable. Please try again later.";
        console.error("Network error:", err.message);
      } else {
        msg = `Error: ${err.message}`;
      }
      toast.error(msg);
      setFeedback(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={s.container} >
      <div className={s.resetCont}>
        <h3 className={s.title}>Forgot Password?</h3>
        <p className={s.info}>Enter your registered email to receive a reset link.</p>

        <form className={s.form} onSubmit={handleReset}>
          <input
            type="email"
            id="email-fgt"
            placeholder="Registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {feedback && <p className={s.feedback} style={{color: feedback.includes("sent")? "green":"red"}} >{feedback}</p>}
          <button className={s.submitBtn} type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </form>

      </div>
    </div>
  );
};

export default ForgotPwd;