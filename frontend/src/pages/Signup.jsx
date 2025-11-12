import axios from "axios";
import { useState, useEffect } from "react";
import s from "../styles/Signup.module.css";
import { Link, useNavigate } from "react-router-dom";
import { getStrengthColor } from "../utils/strength_color";
import {password_strength_checker} from "../utils/password_strength_checker";

function Signup() {
    const [name, setName] = useState("");
    const [password, setPassword] = useState("");
    const [feedback, setFeedback] = useState("");
    const [email, setEmail] = useState("");
    const [strength, setStrength] = useState("");
    const navigate = useNavigate();

    useEffect(()=>{
      if(localStorage.getItem("chat_token") && localStorage.getItem("chat_user")){
        navigate("/chat");
      }
    },[])

    const handlePasswordChange = (e) => {
      setStrength(password_strength_checker(e.target.value).strength)
    }
    const handleEmail = (e)=>{
      const emailRegex = /^[^\s@]+@[^\s@]+\.(com|in)$/;
      if (!emailRegex.test(value)) {
        setFeedback("Email should be valid");
      }
    }

    const handlesignup = async (e) => {
        e.preventDefault();

        if(!name || !password || !email){
            setFeedback("All details are required! ");
            return;
        }

        try{
            const res = await axios.post("http://127.0.0.1:8000/auth/register",
              {
                username: name,
                email: email,
                password: password,
              },
              {
                headers: {
                  "Content-Type": "application/json",
                },
              }    
            );

            setFeedback("Registered successfully! Redirecting to login page...");
            setTimeout(()=> navigate("/login"), 500)
        }catch (err){
          if(err.response){
            setFeedback(" Error: " + err.response.data.detail || err.response.data);
          } else {
            setFeedback("Network Error: "+err.message);
          }
        }
    };

  return (
    <div className={s.container}>
      <div className={s.signupCont}>
        <h2 className={s.title}>Register Here!</h2>
        <form className={s.form} onSubmit={handlesignup}>
          <label htmlFor="Username">Username</label>
          <input type="text" placeholder="Username" value={name} onChange={(e) => setName(e.target.value)} required /> <br />
          <label htmlFor="Email">Email</label>
          <input type="email" placeholder="Email" value={email} onChange={(e)=> setEmail(e.target.value)} required/>
          <label htmlFor="Password" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            Password
            <div className={s.tooltipWrapper}>
              <span className={s.infoIcon}>ℹ️</span>
              <div className={s.tooltipText}>
                Password must contain:
                <ul>
                  <li>At least 8 characters</li>
                  <li>One uppercase letter</li>
                  <li>One lowercase letter</li>
                  <li>One number</li>
                  <li>One special character (!@#$%^&*)</li>
                </ul>
              </div>
            </div>
          </label>
          <input type="password" placeholder="Password" value={password} onChange={(e)=> {setPassword(e.target.value);  handlePasswordChange(e);}} required/><br />
          <button type="submit" 
            disabled={password.length < 8}
            style={{
              backgroundColor: password.length < 8 ? "#ccc" : "#4CAF50",
              cursor: password.length < 8 ? "not-allowed" : "pointer",
            }}
          className={s.submitBtn}>Sign Up</button>
        </form>
        {password &&(
          <p>
            Password Strength:{" "}
            <span style={{ color: getStrengthColor(strength) }}>
              <strong>{strength}</strong>
            </span>
        </p>
        )}
        <p style={{color: "red"}}>{feedback}</p>
        <p className={s.redirect}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>

    </div>
  );
};

export default Signup;