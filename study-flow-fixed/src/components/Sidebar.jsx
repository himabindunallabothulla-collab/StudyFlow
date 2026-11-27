import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  BookOpen,
  CalendarDays,
  Timer,
  Target,
  GraduationCap,
  ChartNoAxesCombined,
  BookMarked,
  Settings,
  Sparkles,
} from "lucide-react";
import { usePlanner } from "../context/PlannerContext";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "My Tasks", path: "/tasks", icon: CheckSquare },
  { name: "My Subjects", path: "/subjects", icon: BookOpen },
  { name: "Study Calendar", path: "/calendar", icon: CalendarDays },
  { name: "Focus Room", path: "/focus", icon: Timer },
  { name: "Daily Goals", path: "/goals", icon: Target },
  { name: "Exam Planner", path: "/exams", icon: GraduationCap },
  { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined }
];

function Sidebar({ mobileOpen = false, onNavigate }) {
  const { profile } = usePlanner();
  return (
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`} aria-label="Main navigation">
      <div className="brand">
        <div className="brand-icon">
          <BookMarked size={23} />
        </div>

        <div>
          <h2>StudyFlow</h2>
          <span>STUDENT WORKSPACE</span>
        </div>
      </div>

      <div className="sidebar-label">WORKSPACE</div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="upgrade-card">
          <div className="upgrade-icon">
            <Sparkles size={18} />
          </div>

          <h4>Stay focused!</h4>
          <p>Small progress every day leads to big results.</p>
        </div>

        <NavLink className="sidebar-settings" to="/settings" onClick={onNavigate}>
          <Settings size={18} />
          <span>Settings</span>
        </NavLink>

        <div className="profile">
          <div className="avatar">{(profile.name || "S").slice(0, 1).toUpperCase()}</div>
          <div>
            <h4>{profile.name || "Student"}</h4>
            <span>My Workspace</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
