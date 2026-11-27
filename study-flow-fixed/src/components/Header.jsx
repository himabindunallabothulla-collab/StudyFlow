import React, { useEffect, useRef } from "react";
import { Search, Bell, ChevronDown, Menu, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { usePlanner } from "../context/PlannerContext";

function Header({ onMenuClick, mobileNavOpen = false, title = "Overview" }) {
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const { tasks, subjects, events, goals, exams, notifications, profile } = usePlanner();
  const [query, setQuery] = React.useState("");
  const searchTerm = query.trim().toLowerCase();
  const searchResults = searchTerm ? [
    ...tasks.filter((task) => task.title.toLowerCase().includes(searchTerm) || (task.subject || "").toLowerCase().includes(searchTerm))
      .slice(0, 4).map((task) => ({ id: `task-${task.id}`, label: task.title, detail: "Task", path: "/tasks" })),
    ...subjects.filter((subject) => subject.name.toLowerCase().includes(searchTerm))
      .slice(0, 3).map((subject) => ({ id: `subject-${subject.id}`, label: subject.name, detail: "Subject", path: "/subjects" })),
    ...events.filter((event) => event.title.toLowerCase().includes(searchTerm))
      .slice(0, 2).map((event) => ({ id: `event-${event.id}`, label: event.title, detail: "Calendar event", path: "/calendar" })),
    ...goals.filter((goal) => goal.title.toLowerCase().includes(searchTerm))
      .slice(0, 2).map((goal) => ({ id: `goal-${goal.id}`, label: goal.title, detail: "Goal", path: "/goals" })),
    ...exams.filter((exam) => exam.subject.toLowerCase().includes(searchTerm))
      .slice(0, 2).map((exam) => ({ id: `exam-${exam.id}`, label: exam.subject, detail: "Exam", path: "/exams" }))
  ] : [];
  const unreadCount = notifications.filter((notice) => !notice.read).length;

  useEffect(() => {
    const focusSearch = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          className="mobile-menu"
          aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileNavOpen}
          onClick={onMenuClick}
        >
          {mobileNavOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <div className="breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-divider">/</span>
          <strong>{title}</strong>
        </div>
      </div>

      <div className="header-right">
        <label className="search-box">
          <Search size={17} />
          <input
            ref={searchRef}
            type="search"
            placeholder="Search anything..."
            aria-label="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("");
              if (event.key === "Enter" && searchResults[0]) {
                navigate(searchResults[0].path);
                setQuery("");
              }
            }}
          />
          <kbd>⌘ K</kbd>
        </label>

        {searchTerm && (
          <div className="search-results">
            {searchResults.length ? searchResults.map((result) => (
              <Link to={result.path} key={result.id} onClick={() => setQuery("")}>
                <span>{result.label}</span><small>{result.detail}</small>
              </Link>
            )) : <p>No matching tasks or subjects.</p>}
          </div>
        )}

        <Link className="icon-button notification-link" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`} title="Notifications" to="/notifications">
          <Bell size={19} />
          {unreadCount > 0 && <span className="notification-dot">{unreadCount > 9 ? "9+" : unreadCount}</span>}
        </Link>

        <Link className="header-profile" aria-label="Open profile settings" title="Profile settings" to="/settings">
          <div className="avatar">{(profile.name || "S").slice(0, 1).toUpperCase()}</div>
          <ChevronDown size={15} />
        </Link>
      </div>
    </header>
  );
}

export default Header;
