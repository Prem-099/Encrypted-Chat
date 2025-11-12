import "../styles/Landing.css";
import anime from "animejs/lib/anime.es.js";
import { useNavigate } from "react-router-dom";
import React, { useEffect, useRef, useState } from "react";

export default function Landing() {
  const navigate = useNavigate();
  const charsRef = useRef(null);
  const shackleRef = useRef(null);
  const padlockRef = useRef(null);
  const titleRef = useRef(null);
  const [fade, setFade] = useState(false);
  const token = localStorage.getItem("chat_token")
  const user = localStorage.getItem("chat_user")
  

  useEffect(() => {

    if(token && user){
      navigate("/chat")
    }

    const charsContainer = charsRef.current;
    const totalChars = 90;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";

    const spans = [];
    for (let i = 0; i < totalChars; i++) {
      const s = document.createElement("span");
      s.className = "abs-char";
      s.textContent = chars[Math.floor(Math.random() * chars.length)];
      s.style.left = `${Math.random() * 110 - 5}vw`;
      s.style.top = `${Math.random() * 110 - 5}vh`;
      charsContainer.appendChild(s);
      spans.push(s);
    }

    const padRect = padlockRef.current.getBoundingClientRect();
    const targetX = padRect.left + padRect.width / 2;
    const targetY = padRect.top + padRect.height / 2;

    const tl = anime.timeline({ easing: "easeInOutSine" });

    //  Characters absorption
    tl.add({
      targets: spans,
      duration: 1000,
      translateX: (el) => {
        const r = el.getBoundingClientRect();
        return targetX - (r.left + r.width / 2);
      },
      translateY: (el) => {
        const r = el.getBoundingClientRect();
        return targetY - (r.top + r.height / 2);
      },
      scale: [1, 0.15],
      opacity: [1, 0],
      delay: anime.stagger(20),
      easing: "easeInCubic",
    });

    // Shackle closes (🔓 → 🔒)
    tl.add({
      targets: shackleRef.current,
      rotate: [-60, 0],
      translateY: [-5, 0],
      duration: 550,
      easing: "easeOutBack",
    }, "+=0.3");

    // Padlock click pulse
    tl.add({
      targets: padlockRef.current.querySelector(".padlock-body"),
      scale: [1, 1.06, 1],
      duration: 500,
      easing: "easeOutElastic(1, .8)",
    }, "-=250");

    //  Move lock slightly left
    tl.add({
      targets: padlockRef.current,
      translateX: "-100px",
      duration: 500,
      easing: "easeOutCubic",
    });

    // Title slides in from left
    tl.add({
      targets: titleRef.current,
      translateX: ["-100%", "-45%"],
      opacity: [0, 1],
      duration: 900,
      easing: "easeOutExpo",
    });

    //  Pause then navigate
    tl.add({ duration: 1000 });
    tl.finished.then(() => {
      spans.forEach((s) => s.remove());
      setFade(true);
      setTimeout(() => navigate("/login"), 400);
    });

    return () => {
      tl.pause();
      spans.forEach((s) => s.remove());
    };
  }, [navigate]);

  return (
    <div className={`landing-root ${fade ? "fade-out" : ""}`}>
      {/* Hexagonal background */}
      <svg className="hex-background" width="100%" height="100%" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="hexPattern" width="100" height="87" patternUnits="userSpaceOnUse">
            <polygon points="50,0 100,25 100,62 50,87 0,62 0,25" stroke="#00ff66" strokeWidth="1" fill="none"/>
          </pattern>
        </defs>
        <rect width="1200" height="800" fill="url(#hexPattern)" />
      </svg>

      {/* Characters */}
      <div ref={charsRef} className="chars-container" />

      {/* Padlock */}
      <div className="padlock-wrapper">
        <svg
          ref={padlockRef}
          className="padlock-svg"
          width="50"
          height="50"
          viewBox="0 0 120 120"
        >
          <g
            ref={shackleRef}
            className="padlock-shackle"
            transform="rotate(-60 60 30)"
            style={{ transformOrigin: "60px 40px" }}
          >
            <path
              d="M40 40 C40 20, 80 20, 80 40"
              fill="none"
              stroke="#d0d0d0"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>

          <g className="padlock-body">
            <rect
              x="34"
              y="45"
              rx="8"
              ry="8"
              width="52"
              height="46"
              fill="url(#goldGradient)"
            />
            <rect x="56" y="63" width="8" height="15" rx="4" fill="#262525ff" />
            <circle cx="60" cy="59" r="3.5" fill="#1f1e1eff" />
            <defs>
              <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f7e199" />
                <stop offset="50%" stopColor="#f7cb51ff" />
                <stop offset="100%" stopColor="#fabc00ff" />
              </linearGradient>
            </defs>
          </g>
        </svg>
      </div>

      {/* Title */}
      <div className="site-title">
        <div ref={titleRef} className="site-title-text">
          Encrypted<span>Chat</span>
        </div>
      </div>
    </div>
  );
}
