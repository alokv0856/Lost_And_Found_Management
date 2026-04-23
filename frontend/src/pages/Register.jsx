import { useState } from "react";
import axios from "axios";

export default function Register() {
  const [data, setData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const register = async () => {
    try {
      await axios.post("http://localhost:5000/api/register", data);
      alert("Registered successfully");
      window.location.href = "/";
    } catch (err) {
      alert("Error registering");
    }
  };

  return (
    <div>
      <h2>Register</h2>

      <input
        placeholder="Name"
        onChange={(e) => setData({ ...data, name: e.target.value })}
      />

      <input
        placeholder="Email"
        onChange={(e) => setData({ ...data, email: e.target.value })}
      />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setData({ ...data, password: e.target.value })}
      />

      <button onClick={register}>Register</button>

      <p onClick={() => (window.location.href = "/")}>
        Back to Login
      </p>
    </div>
  );
}