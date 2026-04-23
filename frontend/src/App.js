import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@/App.css";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import LiveDashboard from "@/components/LiveDashboard";
import AQIModule from "@/components/AQIModule";
import TrendCharts from "@/components/TrendCharts";
import Architecture from "@/components/Architecture";
import Hardware from "@/components/Hardware";
import Features from "@/components/Features";
import FutureScope from "@/components/FutureScope";
import Team from "@/components/Team";
import Footer from "@/components/Footer";

function Home() {
  return (
    <div className="relative min-h-screen text-white" data-testid="home-page">
      <div className="grain" />
      <Navbar />
      <main>
        <Hero />
        <LiveDashboard />
        <AQIModule />
        <TrendCharts />
        <Architecture />
        <Hardware />
        <Features />
        <FutureScope />
        <Team />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
