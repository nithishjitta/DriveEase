import React, { useState, useEffect } from 'react';
import { api } from './api';
import { AppContext } from './appContext';
import RequireAuth from './components/RequireAuth';
import WishlistPage from './components/WishlistPage';
import ListCarPage from './components/ListCarPage';
import AdminPage from './components/AdminPage';
import ChatBot from './components/ChatBot';
import Navbar from './components/Navbar';
import HomePage from './components/Home';
import DetailsPage from './components/DetailsPage';
import CarsPage from './components/CarsPage';
import SignInPage from './components/SignInPage';
import SignUpPage from './components/SignUpPage';
import AboutPage from './components/AboutPage';
import HowItWorksPage from './components/HowItWorksPage';
import DashboardPage from './components/DashboardPage.jsx';
import MyBooking from './components/MyBooking';
import MyProfile from './components/MyProfile';
import UpdateProfile from './components/UpdateProfile';
import {BrowserRouter, Routes, Route, useLocation, useNavigate} from 'react-router-dom';

export default function App() {
  const [user, setUser] = useState(null);
  const [trip, setTrip] = useState({ start: "", startTime: "10:00", end: "", endTime: "10:00" });
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(true);
  const [showReloadEffect, setShowReloadEffect] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const setPage = (p) => navigate({ about: "/about", howitworks: "/how-it-works" }[p] ?? "/");

  const toggleWish = async (carId) => {
    if (!user) return navigate("/signin", { state: { from: location.pathname } });
    const method = user.wishlist.includes(carId) ? "DELETE" : "PUT";
    try {
      setUser((await api(`/wishlist/${carId}`, { method })).user);
    } catch (error) {
      console.log(error.message);
    }
  };
  const guard = (element, admin) => <RequireAuth user={user} admin={admin}>{element}</RequireAuth>;

  // Check authentication status on app load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setUser((await api("/me")).user);
      } catch {
        // not signed in
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    setShowReloadEffect(true);
    const timer = setTimeout(() => setShowReloadEffect(false), 550);
    return () => clearTimeout(timer);
  }, [location.pathname]);


  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const hideNav = location.pathname === "/signin" || location.pathname === "/signup";

  const reloadOverlay = showReloadEffect ? (
    <div className="reload-overlay">
      <div className="reload-box">
        <div className="reload-spinner">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="reload-text">Loading…</div>
      </div>
    </div>
  ) : null;

  if (loading) {
    return (
      <>
        {reloadOverlay}
        <div>Loading...</div>
      </>
    );
  }

  return (
    <AppContext.Provider value={{ user, setUser, toggleWish, trip, setTrip }}>
      {reloadOverlay}
      {!hideNav && (
        <Navbar user={user} setUser={setUser} theme={theme} toggleTheme={toggleTheme} />
      )}

      <Routes>
        <Route path="/" element={<HomePage setPage={setPage} />} />
        <Route path="/cars" element={<CarsPage />} />
        <Route path="/details/:id" element={<DetailsPage />} />
        <Route path="/signin" element={<SignInPage setUser={setUser} />} />
        <Route path="/signup" element={<SignUpPage setUser={setUser} />} />
        <Route path="/about" element={<AboutPage setPage={setPage} />} />
        <Route path="/how-it-works" element={<HowItWorksPage setPage={setPage} />} />
        <Route path="/dashboard" element={guard(<DashboardPage user={user} />)} />
        <Route path="/bookings" element={guard(<MyBooking />)} />
        <Route path="/wishlist" element={guard(<WishlistPage />)} />
        <Route path="/list-your-car" element={guard(<ListCarPage />)} />
        <Route path="/admin" element={guard(<AdminPage />, true)} />
        <Route path="/profile" element={guard(<MyProfile user={user} />)} />
        <Route path="/update-profile" element={guard(<UpdateProfile user={user} setUser={setUser} />)} />
      </Routes>
      {!hideNav && <ChatBot />}
    </AppContext.Provider>
  );
}