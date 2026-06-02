import React, { useState, useEffect } from "react";
import HomeView from "./components/HomeView";
import UserPortal from "./components/UserPortal";
import AdminPortal from "./components/AdminPortal";
import { User } from "./types";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [publicTab, setPublicTab] = useState<string>("home");

  // Load session from localStorage on initialization if it exists to maintain standard persistence
  useEffect(() => {
    const saved = localStorage.getItem("therapath_session");
    if (saved) {
      try {
        setCurrentUser(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to restore session:", e);
      }
    }
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    // Persist session
    localStorage.setItem("therapath_session", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("therapath_session");
    setPublicTab("login"); // return to login default
  };

  // Render Portals depending on Auth status and role types
  if (currentUser) {
    if (currentUser.role === "Admin") {
      return (
        <AdminPortal 
          user={currentUser} 
          onLogout={handleLogout} 
        />
      );
    } else {
      return (
        <UserPortal 
          user={currentUser} 
          onLogout={handleLogout} 
        />
      );
    }
  }

  // Fallback to Public-facing views
  return (
    <HomeView 
      onLoginSuccess={handleLoginSuccess} 
      initialTab={publicTab} 
    />
  );
}
