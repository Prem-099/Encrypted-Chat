import axios from "axios";
import { useState, useEffect } from "react";
import s from "../styles/changePwd.module.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { getStrengthColor } from "../utils/strength_color";
import { password_strength_checker } from "../utils/password_strength_checker";

const ChangePwd = () => {

    const [pwd,setPwd] = useState("");
    const [confirm,setConfirm] = useState("");
    const [org,setOrg] = useState("");
    const [feedback,setFeedback]  = useState("");
    const [loading,setLoading] = useState(false);
    const [strength,setStrength] = useState("");
    const navigate = useNavigate();
    const location = useLocation();
    const token = localStorage.getItem("chat_token")
    const username = localStorage.getItem("chat_user");

    useEffect(() =>{
        const cameFromChatPage = location.state?.from === "chat-page";
        if(!cameFromChatPage){
            setFeedback("Invalid access.Redirecting...");
            navigate("/login")
        }

        if(!username || !token){
            setFeedback("Invalid access.Please login first");
            setTimeout(() => {
                navigate("/login")
            }, 1000);
            return;
        }
    },[navigate, location])


    const handlePass = (e)=>{
        setStrength(password_strength_checker(e).strength)
    }

    const handle_reset = async(e) =>{
        e.preventDefault();

        
        if(!pwd.trim() || !confirm.trim() ||!org.trim()){
            setFeedback("⚠️ All fields are required!")
            return;
        }
        
        if(pwd !== confirm){
            setFeedback("Password and confirm password does not match.Check once again!");
            return;
        }
        
        setLoading(true);
        try{
            const res = await axios.post("http://127.0.0.1:8000/user/reset-pwd",
                {
                    org : org,
                    newpwd : pwd,
                    user: username,
                }
            );
            console.log(res.data.message)
            setFeedback("Reset password successful ✅");
            setTimeout(() => {
                navigate("/login")
            }, 500);

        }catch(err){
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
        }finally{
            setLoading(false);
        }
    };

    return(
        <div className={s.container}>
            <div className={s.changeCont}>

                <h2 className={s.title}>Reset Password</h2>
                <form className={s.form}>
                    <label htmlFor="original-pwd">Current Password</label>
                    <input 
                    id="original-pwd" 
                    type="password"
                    value={org}
                    onChange={(e)=>{setOrg(e.target.value)}} 
                    required
                    />
                    <label htmlFor="password">Password</label>

                    <input 
                    id="password"
                    type="password" 
                    value={pwd}
                    onChange={(e)=>{{setPwd(e.target.value); handlePass(e.target.value);}}}
                    required
                    />

                    <label htmlFor="confirm-pwd">Confirm Password</label>
                    <input  
                    id="confirm-pwd" 
                    type="password"
                    value={confirm}
                    onChange={(e)=>{setConfirm(e.target.value)}} 
                    required
                    />
                    {strength && <p>Password Strength: <span style={{color: getStrengthColor(strength)}}>{strength}</span> </p> }
                    {feedback && <p className={s.feedback} style={{color: feedback.includes("✅")? "green" : "red"}}>{feedback}</p>}
                    <button className={s.submitBtn} onClick={handle_reset} disabled={loading}>{loading? "Resetting" : "Reset Password" } </button>
                </form>
                    <p className={s.redirect}>Forgot Password? <Link to="/forgot-pwd">click here</Link></p>
                    <p className={s.note} style={{color: "grey"}}>Note: You need to relogin after password reset</p>

            </div>
        </div>
    )
}

export default ChangePwd