import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

// src/App.jsx
import React from "react";
import { useAuth } from "./AuthContext";
import AuthPage from "./components/AuthPage";
import GameDashboard from "./components/GameDashboard";

export default function App() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <GameDashboard /> : <AuthPage />;
}

