# Encrypted-Chat

![React](https://img.shields.io/badge/-React-blue?logo=react&logoColor=white)
![Python](https://img.shields.io/badge/-Python-yellow?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/-Flask-black?logo=flask&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-Active-success)

## 📝 Description

Encrypted-Chat is a secure web application built with React that prioritizes user privacy. Leveraging advanced encryption techniques, this platform ensures that all messages exchanged are confidential and protected from unauthorized access. The application features a robust database for secure storage and retrieval of encrypted messages, providing a reliable and private communication channel for its users.

## ✨ Features

- 🔐 End-to-End Encryption  
- 🧑‍💻 Authentication & Password Reset  
- 📩 Real-Time Chat with WebSocket  
- 📬 Email Verification (Mailtrap Integration)  
- 🗄️ Database Storage for Encrypted Messages  
- 🕸️ Frontend built with React + Vite  
- 🧱 Modular Python Backend (Flask)


### Frontend
- ⚛️ React (Vite)
- ✨ GSAP & Anime.js (animations)
- 🎨 CSS Modules + Animate.css
- 🔔 React Toastify (notifications)
- 🌐 Axios (API communication)

### Backend
- 🐍 Python + Flask
- 🔒 Cryptography
- 🧠 JWT Authentication
- 💌 Mailtrap for emails
- 🗃️ SQL Database (via connect_db.py)

---


## 📦 Key Dependencies

```
animate.css: ^4.1.1
animejs: ^3.2.1
axios: ^1.12.2
gsap: ^3.13.0
react: ^19.1.1
react-dom: ^19.1.1
react-router-dom: ^7.9.1
react-toastify: ^11.0.5

Flask==3.0.3
Flask-SocketIO==5.3.6
cryptography==43.0.1
eventlet==0.36.1
python-socketio==5.9.0
requests==2.32.3
email-validator==2.1.1
```

## 🚀 Run Commands

- **dev**: `npm run dev`
- **build**: `npm run build`
- **lint**: `npm run lint`
- **preview**: `npm run preview`


## 📁 Project Structure

```
.
├── backend
│   ├── clean_resets.py
│   ├── clean_users.py
│   ├── controllers
│   │   └── auth_controller.py
│   ├── db
│   │   └── connect_db.py
│   ├── mailtrap
│   │   ├── __init__.py
│   │   ├── emailTemplates.py
│   │   ├── emails.py
│   │   └── mailtrapConfig.py
│   ├── main.py
│   ├── middleware
│   │   └── verify_token.py
│   ├── models
│   │   ├── password_reset.py
│   │   └── user_model.py
│   ├── requirements.txt
│   ├── routes
│   │   ├── Token_cleaner.py
│   │   ├── auth_route.py
│   │   ├── forgot_password.py
│   │   ├── logger.py
│   │   ├── reset_pwd.py
│   │   └── websocket.py
│   ├── schemas
│   │   ├── ChangePwd.py
│   │   ├── ResetPwd.py
│   │   └── user.py
│   └── utils
│       └── generate_token.py
└── frontend
    ├── eslint.config.js
    ├── index.html
    ├── misc.txt
    ├── package.json
    ├── public
    │   └── vite.svg
    ├── src
    │   ├── App.jsx
    │   ├── assets
    │   │   └── react.svg
    │   ├── hooks
    │   │   ├── useChatLogic.js
    │   │   ├── useKeyExchange.js
    │   │   ├── useMessageHandling.js
    │   │   └── useWebSocket.js
    │   ├── index.css
    │   ├── main.jsx
    │   ├── pages
    │   │   ├── Change_pwd.jsx
    │   │   ├── Chat.jsx
    │   │   ├── Forgot_pwd.jsx
    │   │   ├── Landing.jsx
    │   │   ├── Login.jsx
    │   │   ├── Reset_pwd.jsx
    │   │   ├── Signup.jsx
    │   │   └── Success_pg.jsx
    │   ├── styles
    │   │   ├── ForgotPwd.module.css
    │   │   ├── Landing.css
    │   │   ├── Login.module.css
    │   │   ├── ResetPwd.module.css
    │   │   ├── Signup.module.css
    │   │   ├── changePwd.module.css
    │   │   └── success.module.css
    │   └── utils
    │       ├── crypto.js
    │       ├── logServ.js
    │       ├── password_strength_checker.js
    │       └── strength_color.js
    └── vite.config.js
```


## 🧰 Development Setup

### 🐍 Backend (Flask)
```bash
cd backend
python -m venv venv
# Activate venv:
# Windows → venv\Scripts\activate
# macOS/Linux → source venv/bin/activate
pip install -r requirements.txt
python main.py
```
### ⚛️ Frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables
```bash
SECRET_KEY=your_secret_key_here
DATABASE_URL=your_database_connection_string
MAILTRAP_USER=your_mailtrap_username
MAILTRAP_PASS=your_mailtrap_password
```
---
📜 License

Licensed under the MIT License.


## 👥 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Clone** your fork: `git clone https://github.com/Prem-099/Encrypted-Chat.git`
3. **Create** a new branch: `git checkout -b feature/your-feature`
4. **Commit** your changes: `git commit -am 'Add some feature'`
5. **Push** to your branch: `git push origin feature/your-feature`
6. **Open** a pull request


