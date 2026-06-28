import React, { useState } from 'react';
import './student.css'
import image from './studentlife.webp';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function StudentLogin() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      // Send to Spring Boot Auth API (the username param maps to email)
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        username: formData.email,
        password: formData.password
      });

      if (response.data && response.data.token) {
        localStorage.setItem('user', JSON.stringify(response.data));
        navigate("/studentdashboard");
      } else {
        setMessage("Login Failed");
      }
    } catch (err) {
      setError(err.response?.data || "Connection to authentication server failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='image' style={{ backgroundImage: `url(${image})`, backgroundSize: 'cover', minHeight: '100vh' }}>
      <h3 align="center"><u>student login</u></h3>
      {
        message ? <h4 align="center" style={{ color: 'red' }}>{message}</h4> : <h4 align="center" style={{ color: 'red' }}>{error}</h4>
      }
      <form onSubmit={handleSubmit}>
        <div>
          <label>Email</label>
          <input type="email" id="email" value={formData.email} onChange={handleChange} required />
        </div>
        <div>
          <label>Password</label>
          <input type="password" id="password" value={formData.password} onChange={handleChange} required />
        </div>
        <button type="submit" className="button" disabled={loading}>
          {loading ? "Signing In..." : "Login"}
        </button>
      </form>
    </div>
  );
}