import React from 'react'
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { API } from '../api';
import GoogleButton from './GoogleButton';
import eyeOpenIcon from '../assets/eye_icon.svg';
import eyeCloseIcon from '../assets/eye_close_icon.svg';

function SignInPage({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/";
  const signedIn = (user) => { setUser(user); navigate(from, { replace: true }); };

  const handleSubmit = async() => {
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    if (!email.includes("@")) { setError("Please enter a valid email."); return; }
    
    try{
        setLoading(true);
        const res = await fetch(`${API}/signin`, {
          method: "POST",
          headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // 🔥 IMPORTANT for cookies
        body: JSON.stringify({
          email,
          password,
        }),
      })
      const data = await res.json();
      if(res.ok){
        signedIn(data.user);
      }
      else{
        setError(data.message);
      }
    }
    catch (err) {
      setError("Could not reach the server.");
    }
    finally {
      setLoading(false);
    }
  };
 
  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-glow"/>
        <div className="auth-visual-title">
          The open road<br/>awaits <em>you</em>.
        </div>
        <p className="auth-visual-sub">Sign in to access your bookings, saved cars, and exclusive member rates on India's finest rentals.</p>
        <img className="auth-car-img" src="https://images.unsplash.com/photo-1555215695-3004980ad54e?w=700&q=80" alt="Car"/>
        <div className="auth-trust">
          <div className="auth-trust-item"><div className="auth-trust-num">2.4K+</div><div className="auth-trust-label">Happy Drivers</div></div>
          <div className="auth-trust-item"><div className="auth-trust-num">4.9★</div><div className="auth-trust-label">Rating</div></div>
          <div className="auth-trust-item"><div className="auth-trust-num">180+</div><div className="auth-trust-label">Cars</div></div>
        </div>
      </div>
 
      <div className="auth-form-side">
        <Link className="auth-logo" to="/">DriveEase</Link>
        <h2 className="auth-heading">Welcome back</h2>
        <p className="auth-sub">
          Don't have an account?{" "}
          <Link className="auth-sub" to="/signup" style={{all:"unset",color:"var(--gold)",fontWeight:700,cursor:"pointer",textDecoration:"underline",textDecorationColor:"rgba(212,168,83,0.4)"}}
>Create one free</Link>
        </p>
 
        <div className="form-grp">
          <div className="form-field">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)}/>
          </div>
          <div className="form-field password-field">
            <label className="form-label">Password</label>
            <input className="form-input" type={showPassword ? "text" : "password"} placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)}/>
            <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(prev => !prev)}>
              <img src={showPassword ? eyeOpenIcon : eyeCloseIcon} alt={showPassword ? "Hide password" : "Show password"} />
            </button>
          </div>
        </div>
 
        {error && <p style={{color:"var(--red)",fontSize:13,marginTop:10}}>{error}</p>}
 
        <button className="auth-submit" onClick={handleSubmit} disabled={loading}>
          {loading ? "Signing in…" : "Sign In →"}
        </button>
 
        <GoogleButton onSignedIn={signedIn} onError={setError} />
      </div>
    </div>
  );
}
 

export default SignInPage