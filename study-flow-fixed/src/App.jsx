import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import {
  AnalyticsPage,
  CalendarPage,
  ExamsPage,
  FocusPage,
  GoalsPage,
  NotificationsPage,
  SettingsPage,
  SubjectsPage,
  TasksPage
} from "./pages/PlannerPages";
import { PlannerProvider, usePlanner } from "./context/PlannerContext";

import "./App.css";

function AppShell() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();
  const { storageError } = usePlanner();
  const pageTitles = {
    "/": "Overview",
    "/tasks": "My Tasks",
    "/subjects": "My Subjects",
    "/calendar": "Study Calendar",
    "/focus": "Focus Room",
    "/goals": "Daily Goals",
    "/exams": "Exam Planner",
    "/analytics": "Analytics",
    "/settings": "Settings",
    "/notifications": "Notifications"
  };
  const pageTitle = pageTitles[location.pathname] || "Overview";

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === "Escape") setMobileNavOpen(false); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileNavOpen]);

  return (
    <div className="app-layout">
      {mobileNavOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <Sidebar mobileOpen={mobileNavOpen} onNavigate={() => setMobileNavOpen(false)} />

      <main className="main-content">
        <Header
          mobileNavOpen={mobileNavOpen}
          title={pageTitle}
          onMenuClick={() => setMobileNavOpen((open) => !open)}
        />

        <div className="page-content">
          {storageError && <div className="storage-warning" role="alert">{storageError}</div>}
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/subjects" element={<SubjectsPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/focus" element={<FocusPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/exams" element={<ExamsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <PlannerProvider>
      <AppShell />
    </PlannerProvider>
  );
}

export default App;
