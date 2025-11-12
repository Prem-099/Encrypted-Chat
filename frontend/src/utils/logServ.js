import axios from "axios";

export function sendLog(message){
    axios.post("http://127.0.0.1:8000/admin/log", {message})
    .then(response => {
        console.log("Sent log: ", response.data);
    })
    .catch(error => {
        console.error("Failed to send log data", error);
    });
}
