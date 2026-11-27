import React from "react";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flame,
  Plus,
  Target
} from "lucide-react";
import { Link } from "react-router-dom";
import StatCard from "../components/StatCard";
import { localDate, usePlanner } from "../context/PlannerContext";

function Dashboard() {
  const { tasks, subjects, focusSessions, exams, profile, updateRecord } = usePlanner();
  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const todayMinutes = focusSessions
    .filter((session) => session.date === localDate())
    .reduce((sum, session) => sum + Number(session.minutes || 0), 0);
  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = localDate(index - 6);
    return {
      day: new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: "short" }),
      hours: focusSessions
        .filter((session) => session.date === date)
        .reduce((sum, session) => sum + Number(session.minutes || 0), 0) / 60
    };
  });
  const maxHours = Math.max(1, ...weeklyData.map((item) => item.hours));
  const upcomingExam = [...exams].filter((exam) => exam.date >= localDate()).sort((a, b) => a.date.localeCompare(b.date))[0];
  const examDays = upcomingExam ? Math.max(0, Math.ceil((new Date(`${upcomingExam.date}T00:00:00`) - new Date(`${localDate()}T00:00:00`)) / 86400000)) : null;
  const today = new Date();
  const formattedDate = today.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const focusPercent = Math.min(100, Math.round((todayMinutes / 60 / Math.max(1, Number(profile.dailyGoalHours))) * 100));

  function toggleTask(task) {
    updateRecord("tasks", task.id, { completed: !task.completed });
  }

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <div className="welcome-tag"><span className="sparkle-symbol">✦</span> YOUR PRODUCTIVITY SPACE</div>
          <h1>Good morning, {profile.name || "Student"}! 👋</h1>
          <p>Every small step counts. Let's make today productive.</p>
        </div>
        <div className="welcome-date"><CalendarDays size={18} /><span>{formattedDate}</span></div>
      </section>

      <section className="stats-grid">
        <StatCard title="Total Tasks" value={tasks.length} subtitle="Tasks in your list" icon={BookOpen} color="purple" />
        <StatCard title="Completed" value={completedTasks} subtitle="Tasks finished" icon={CheckCircle2} color="green" />
        <StatCard title="Pending Tasks" value={pendingTasks} subtitle="Tasks remaining" icon={Clock3} color="orange" />
        <StatCard title="Study Goal" value={`${profile.dailyGoalHours} hrs`} subtitle="Daily target" icon={Target} color="pink" />
      </section>

      <section className="dashboard-grid">
        <div className="panel weekly-panel">
          <div className="panel-header">
            <div><h3>Study Activity</h3><p>Your tracked learning time · last 7 days</p></div>
            <Link className="period-button" to="/analytics">View analytics <ArrowUpRight size={15} /></Link>
          </div>
          <div className="weekly-summary">
            <div><h2>{(weeklyData.reduce((sum, day) => sum + day.hours, 0)).toFixed(1)} <span>hrs</span></h2><p>Total study time</p></div>
            <span className="positive-change"><ArrowUpRight size={15} />This week</span>
          </div>
          <div className="chart" aria-label="Study hours for the last seven days">
            {weeklyData.map((item, index) => (
              <div className="chart-column" key={`${item.day}-${index}`}>
                <div className="chart-bar-area"><div className={`chart-bar ${index === 6 ? "highlight-bar" : ""}`} style={{ height: `${Math.max(4, (item.hours / maxHours) * 100)}%` }} title={`${item.hours.toFixed(1)} hours`} /></div>
                <span>{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel focus-panel">
          <div className="panel-header"><div><h3>Focus Overview</h3><p>Keep your momentum going</p></div><div className="focus-symbol"><Flame size={20} /></div></div>
          <div className="focus-circle" style={{ background: `conic-gradient(#8b68df 0deg ${focusPercent * 3.6}deg, #e8e5ee ${focusPercent * 3.6}deg 360deg)` }}>
            <div className="focus-circle-inner"><span>{String(Math.floor(todayMinutes / 60)).padStart(2, "0")}:{String(todayMinutes % 60).padStart(2, "0")}</span><small>HOURS TODAY</small></div>
          </div>
          <div className="focus-description"><h4>{focusPercent >= 100 ? "Daily target reached!" : "You're making progress!"}</h4><p>Logged study time updates this card automatically.</p></div>
          <div className="focus-progress"><div><span>Daily goal</span><strong>{focusPercent}%</strong></div><div className="progress-track"><div className="progress-fill purple-fill" style={{ width: `${focusPercent}%` }} /></div></div>
          <Link className="text-action focus-link" to="/focus">Start a focus session <ArrowUpRight size={15} /></Link>
        </div>

        <div className="panel tasks-panel">
          <div className="panel-header"><div><h3>Today's Tasks</h3><p>Stay on top of your schedule</p></div><Link className="add-button" aria-label="Add task" title="Add task" to="/tasks"><Plus size={18} /></Link></div>
          <div className="task-list">
            {tasks.filter((task) => !task.dueDate || task.dueDate <= localDate()).slice(0, 5).map((task) => (
              <div className={`task-item ${task.completed ? "task-completed" : ""}`} key={task.id}>
                <button className={`task-checkbox ${task.completed ? "checked" : ""}`} onClick={() => toggleTask(task)} aria-label={task.completed ? "Mark incomplete" : "Mark complete"}>{task.completed && <CheckCircle2 size={17} />}</button>
                <div className="task-details"><h4>{task.title}</h4><div className="task-meta"><span>{task.subject || "Personal"}</span><span>•</span><span>{task.time || "Anytime"}</span></div></div>
                <span className={`priority ${String(task.priority || "Medium").toLowerCase()}`}>{task.priority || "Medium"}</span>
              </div>
            ))}
            {tasks.filter((task) => !task.dueDate || task.dueDate <= localDate()).length === 0 && <p className="muted-note">No tasks due today. Add one to get started.</p>}
          </div>
          <Link className="view-all-button" to="/tasks">Manage all tasks <ArrowUpRight size={16} /></Link>
        </div>

        <div className="panel subjects-panel">
          <div className="panel-header"><div><h3>Subject Progress</h3><p>Track your learning journey</p></div><Link className="more-button" aria-label="Manage subjects" title="Manage subjects" to="/subjects"><ArrowUpRight size={18} /></Link></div>
          <div className="subject-list">
            {subjects.slice(0, 5).map((subject) => (
              <div className="subject-item" key={subject.id}>
                <div className="subject-heading"><h4>{subject.name}</h4><span>{subject.progress}%</span></div>
                <div className="progress-track"><div className={`progress-fill ${subject.color}-fill`} style={{ width: `${subject.progress}%` }} /></div>
              </div>
            ))}
            {subjects.length === 0 && <p className="muted-note">Add a subject to track your progress.</p>}
          </div>
          <Link className="view-all-button" to="/subjects">Manage subjects <ArrowUpRight size={16} /></Link>
        </div>
      </section>

      <section className="exam-banner">
        <div className="exam-icon"><BookOpen size={23} /></div>
        {upcomingExam ? (
          <>
            <div className="exam-text"><span>UPCOMING EXAM</span><h3>{upcomingExam.subject}</h3><p>{friendlyExamDate(upcomingExam.date)} · {upcomingExam.location || "Location not set"}</p></div>
            <div className="exam-countdown"><strong>{examDays}</strong><span>DAYS LEFT</span></div>
            <Link className="exam-arrow" aria-label="View exams" title="View exams" to="/exams"><ArrowUpRight size={20} /></Link>
          </>
        ) : (
          <><div className="exam-text"><span>EXAM PLANNER</span><h3>No upcoming exams</h3><p>Add an exam to keep your revision on track.</p></div><Link className="exam-arrow" aria-label="Add an exam" title="Add an exam" to="/exams"><Plus size={20} /></Link></>
        )}
      </section>
    </div>
  );
}

function friendlyExamDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

export default Dashboard;
