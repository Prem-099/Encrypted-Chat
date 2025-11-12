import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Chat from "./pages/Chat";
import LandingPage from "./pages/Landing"
import Forgot_pwd from "./pages/Forgot_pwd"
import Reset_pwd from "./pages/Reset_pwd";
import Success_page from "./pages/Success_pg";
import ChangePwd from "./pages/Change_pwd";

function App(){
  return (
    <div>
      <Routes>
        <Route path="/" element={<LandingPage/>} />            {/* Public || Not accessible when a token is still present */}
        <Route path="/login" element={<Login/>} />             {/* Public || Not accessible when a token is still present */}
        <Route path="/signup" element={<Signup/>} />           {/* Public || Not accessible when a token is still present */}
        <Route path="/chat" element={<Chat/>} />               {/* Only accessible with a token */}
        <Route path="/forgot-pwd" element={<Forgot_pwd/>} />   {/* Public */}
        <Route path="/reset-pwd" element={<Reset_pwd/>} />     {/* Only accessible when logged in */}
        <Route path="/change-pwd" element={<ChangePwd/>} />    {/* Can be only accessible from reset link (only once per link) */}
        <Route path="/success" element={<Success_page/>} />    {/* Can be only accessible from change_pwd page and is redirected automatically  */}
      </Routes>
    </div>
  );
}

export default App;