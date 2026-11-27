import React, { useMemo, useState } from "react";
import { ArrowUpRight, Check, Clock3, Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import RecordDialog from "../components/RecordDialog";
import { localDate, usePlanner } from "../context/PlannerContext";

const priorityOptions = [
  { value: "High", label: "High" },
  { value: "Medium", label: "Medium" },
  { value: "Low", label: "Low" }
];

function timeInputValue(value = "") {
  const match = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return value;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") hour += 12;
  return `${String(hour).padStart(2, "0")}:${match[2]}`;
}

function displayTime(value = "") {
  const match = value.match(/^(\d{2}):(\d{2})$/);
  if (!match) return value || "Anytime";
  const date = new Date();
  date.setHours(Number(match[1]), Number(match[2]));
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function friendlyDate(value) {
  if (!value) return "No date";
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "short", day: "numeric", month: "short"
  });
}

function RecordActions({ onEdit, onDelete }) {
  return (
    <div className="record-actions">
      <button className="icon-action" type="button" aria-label="Edit" title="Edit" onClick={onEdit}><Pencil size={16} /></button>
      <button className="icon-action danger" type="button" aria-label="Delete" title="Delete" onClick={onDelete}><Trash2 size={16} /></button>
    </div>
  );
}

function CollectionPage({ collection }) {
  const planner = usePlanner();
  const [dialogRecord, setDialogRecord] = useState(undefined);
  const isEditing = dialogRecord !== undefined && dialogRecord !== null;
  const records = planner[collection];

  const config = useMemo(() => {
    const subjects = planner.subjects.map((subject) => ({ value: subject.name, label: subject.name }));
    if (collection === "tasks") return {
      title: "My Tasks",
      itemName: "task",
      description: "Plan the next step, set a deadline, and keep your progress saved.",
      addLabel: "Add task",
      fields: [
        { name: "title", label: "Task name", placeholder: "e.g. Review chapter 3", wide: true },
        { name: "subject", label: "Subject", type: "select", options: [{ value: "Personal", label: "Personal" }, ...subjects] },
        { name: "dueDate", label: "Due date", type: "date", defaultValue: localDate() },
        { name: "time", label: "Time", type: "time", required: false },
        { name: "priority", label: "Priority", type: "select", options: priorityOptions },
        { name: "completed", label: "Status", type: "select", options: [{ value: "false", label: "In progress" }, { value: "true", label: "Completed" }] }
      ]
    };
    if (collection === "subjects") return {
      title: "My Subjects",
      itemName: "subject",
      description: "Keep course notes together and update your progress as you study.",
      addLabel: "Add subject",
      fields: [
        { name: "name", label: "Subject name", placeholder: "e.g. Biology", wide: true },
        { name: "progress", label: "Progress (%)", type: "number", min: 0, max: 100, step: 1 },
        { name: "color", label: "Progress color", type: "select", options: ["purple", "blue", "pink", "green"].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) })) },
        { name: "notes", label: "Study notes", type: "textarea", required: false, wide: true }
      ]
    };
    if (collection === "events") return {
      title: "Study Calendar",
      itemName: "calendar event",
      description: "Schedule study sessions and revisions. Events stay saved in your planner.",
      addLabel: "Add event",
      fields: [
        { name: "title", label: "Event", placeholder: "e.g. Biology revision", wide: true },
        { name: "date", label: "Date", type: "date", defaultValue: localDate() },
        { name: "time", label: "Time", type: "time", defaultValue: "10:00" },
        { name: "type", label: "Event type", type: "select", options: ["Study session", "Revision", "Assignment", "Personal"].map((value) => ({ value, label: value })) },
        { name: "notes", label: "Notes", type: "textarea", required: false, wide: true }
      ]
    };
    if (collection === "goals") return {
      title: "Daily Goals",
      itemName: "goal",
      description: "Set small, measurable goals and update them as you make progress.",
      addLabel: "Add goal",
      fields: [
        { name: "title", label: "Goal", placeholder: "e.g. Read 20 pages", wide: true },
        { name: "target", label: "Target", type: "number", min: 1, step: 0.5 },
        { name: "progress", label: "Current progress", type: "number", min: 0, step: 0.5 },
        { name: "unit", label: "Unit", placeholder: "hours, pages, topics" },
        { name: "date", label: "Goal date", type: "date", defaultValue: localDate() }
      ]
    };
    return {
      title: "Exam Planner",
      itemName: "exam",
      description: "Keep exam dates, locations, and revision notes in one place.",
      addLabel: "Add exam",
      fields: [
        { name: "subject", label: "Exam / subject", placeholder: "e.g. Biology", wide: true },
        { name: "date", label: "Exam date", type: "date", defaultValue: localDate(7) },
        { name: "time", label: "Time", type: "time", defaultValue: "09:00" },
        { name: "location", label: "Location", placeholder: "Room or online" },
        { name: "notes", label: "Revision notes", type: "textarea", required: false, wide: true }
      ]
    };
  }, [collection, planner.subjects]);

  function initialFormValue(record) {
    if (!record) return undefined;
    if (collection === "tasks") {
      return { ...record, time: timeInputValue(record.time), completed: String(record.completed) };
    }
    if (collection === "events" || collection === "exams") {
      return { ...record, time: timeInputValue(record.time) };
    }
    return record;
  }

  function saveRecord(values) {
    let updated = { ...values };
    if (collection === "tasks") {
      updated = { ...updated, completed: updated.completed === "true", time: updated.time || "Anytime" };
    }
    if (collection === "subjects") updated.progress = Number(updated.progress);
    if (collection === "goals") {
      updated.target = Number(updated.target);
      updated.progress = Number(updated.progress);
    }

    if (isEditing) planner.updateRecord(collection, dialogRecord.id, updated);
    else planner.addRecord(collection, updated);
    setDialogRecord(undefined);
  }

  function removeRecord(record) {
    if (window.confirm(`Delete "${record.title || record.subject || record.name}"? This cannot be undone.`)) {
      planner.deleteRecord(collection, record.id);
    }
  }

  function toggleTask(task) {
    planner.updateRecord("tasks", task.id, { completed: !task.completed });
  }

  const sortedRecords = [...records].sort((a, b) => {
    const dateA = a.dueDate || a.date || "9999";
    const dateB = b.dueDate || b.date || "9999";
    return dateA.localeCompare(dateB);
  });

  return (
    <section className="planner-page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
        <button className="primary-button" onClick={() => setDialogRecord(null)}><Plus size={17} />{config.addLabel}</button>
      </div>

      {collection === "tasks" && (
        <div className="planner-summary">
          <div className="summary-chip"><strong>{records.filter((item) => !item.completed).length}</strong><span>in progress</span></div>
          <div className="summary-chip"><strong>{records.filter((item) => item.completed).length}</strong><span>completed</span></div>
          <div className="summary-chip"><strong>{records.filter((item) => (item.dueDate || localDate()) < localDate() && !item.completed).length}</strong><span>overdue</span></div>
        </div>
      )}

      <div className="record-list">
        {sortedRecords.map((record) => (
          <article className={`record-card ${collection === "tasks" && record.completed ? "record-complete" : ""}`} key={record.id}>
            {collection === "tasks" && (
              <button className={`task-checkbox ${record.completed ? "checked" : ""}`} aria-label={record.completed ? "Mark incomplete" : "Mark complete"} onClick={() => toggleTask(record)}>
                {record.completed && <Check size={15} />}
              </button>
            )}
            {collection === "subjects" && (
              <div className={`subject-record-icon ${record.color || "purple"}`}>{record.name.slice(0, 1).toUpperCase()}</div>
            )}
            {collection === "events" && <div className="record-icon"><Clock3 size={18} /></div>}
            <div className="record-main">
              <div className="record-title-line">
                <h2>{record.title || record.subject || record.name}</h2>
                {collection === "tasks" && <span className={`priority ${String(record.priority || "Medium").toLowerCase()}`}>{record.priority || "Medium"}</span>}
                {collection === "events" && <span className="record-tag">{record.type}</span>}
                {collection === "exams" && <span className="record-tag">Exam</span>}
                {collection === "subjects" && <span className="record-percent">{record.progress}%</span>}
              </div>
              <p className="record-meta">
                {collection === "tasks" && `${record.subject || "Personal"} · ${friendlyDate(record.dueDate)} · ${displayTime(record.time)}`}
                {collection === "subjects" && (record.notes || "No notes yet")}
                {collection === "events" && `${friendlyDate(record.date)} · ${displayTime(record.time)}${record.notes ? ` · ${record.notes}` : ""}`}
                {collection === "goals" && `${record.progress} / ${record.target} ${record.unit} · ${friendlyDate(record.date)}`}
                {collection === "exams" && `${friendlyDate(record.date)} · ${displayTime(record.time)}${record.location ? ` · ${record.location}` : ""}`}
              </p>
              {collection === "subjects" && <div className="progress-track record-progress"><div className={`progress-fill ${record.color || "purple"}-fill`} style={{ width: `${Math.min(100, Math.max(0, Number(record.progress) || 0))}%` }} /></div>}
              {collection === "goals" && (
                <div className="goal-progress-row">
                  <div className="progress-track record-progress"><div className="progress-fill purple-fill" style={{ width: `${Math.min(100, Math.max(0, (Number(record.progress) / Math.max(1, Number(record.target))) * 100))}%` }} /></div>
                  <button className="text-action" onClick={() => planner.updateRecord("goals", record.id, { progress: Math.min(Number(record.target), Number(record.progress) + 1) })}>+1 {record.unit}</button>
                </div>
              )}
            </div>
            {collection === "exams" && <div className="exam-days">{Math.ceil((new Date(`${record.date}T00:00:00`) - new Date(`${localDate()}T00:00:00`)) / 86400000)}<span>days</span></div>}
            <RecordActions onEdit={() => setDialogRecord(record)} onDelete={() => removeRecord(record)} />
          </article>
        ))}
        {records.length === 0 && (
          <div className="empty-state">
            <h2>No {config.title.toLowerCase()} yet</h2>
            <p>Add your first item. It will be saved automatically in this browser.</p>
            <button className="secondary-button" onClick={() => setDialogRecord(null)}><Plus size={16} />{config.addLabel}</button>
          </div>
        )}
      </div>

      {dialogRecord !== undefined && (
        <RecordDialog
          title={`${isEditing ? "Edit" : "Add"} ${config.itemName}`}
          fields={config.fields}
          initialValue={initialFormValue(dialogRecord)}
          onClose={() => setDialogRecord(undefined)}
          onSave={saveRecord}
        />
      )}
    </section>
  );
}

export function TasksPage() {
  return <CollectionPage collection="tasks" />;
}

export function SubjectsPage() {
  return <CollectionPage collection="subjects" />;
}

export function CalendarPage() {
  return <CollectionPage collection="events" />;
}

export function GoalsPage() {
  return <CollectionPage collection="goals" />;
}

export function ExamsPage() {
  return <CollectionPage collection="exams" />;
}

export function AnalyticsPage() {
  const { tasks, subjects, focusSessions, exams } = usePlanner();
  const complete = tasks.filter((task) => task.completed).length;
  const totalMinutes = focusSessions.reduce((total, item) => total + Number(item.minutes || 0), 0);
  const weeklyTotals = Array.from({ length: 7 }, (_, index) => {
    const date = localDate(index - 6);
    return {
      label: new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: "short" }),
      minutes: focusSessions.filter((session) => session.date === date).reduce((sum, session) => sum + Number(session.minutes || 0), 0)
    };
  });
  const maxMinutes = Math.max(60, ...weeklyTotals.map((item) => item.minutes));

  return (
    <section className="planner-page">
      <div className="page-title-row">
        <div><span className="eyebrow">YOUR PROGRESS</span><h1>Analytics</h1><p>A live overview based on your saved planner activity.</p></div>
      </div>
      <div className="analytics-stats">
        <div className="analytics-stat"><span>Tasks completed</span><strong>{complete}<small> / {tasks.length}</small></strong></div>
        <div className="analytics-stat"><span>Tracked study time</span><strong>{Math.floor(totalMinutes / 60)}<small>h {totalMinutes % 60}m</small></strong></div>
        <div className="analytics-stat"><span>Subjects</span><strong>{subjects.length}</strong></div>
        <div className="analytics-stat"><span>Upcoming exams</span><strong>{exams.filter((exam) => exam.date >= localDate()).length}</strong></div>
      </div>
      <div className="panel analytics-panel">
        <div className="panel-header"><div><h3>Study minutes · last 7 days</h3><p>Focus sessions you have saved</p></div></div>
        <div className="analytics-chart">
          {weeklyTotals.map((day) => <div className="analytics-bar-column" key={day.label}>
            <strong>{day.minutes ? `${day.minutes}m` : ""}</strong>
            <div className="analytics-bar-track"><div className="analytics-bar" style={{ height: `${Math.max(4, (day.minutes / maxMinutes) * 100)}%` }} /></div>
            <span>{day.label}</span>
          </div>)}
        </div>
      </div>
      <div className="panel analytics-panel">
        <div className="panel-header"><div><h3>Subject progress</h3><p>Update progress from My Subjects.</p></div></div>
        <div className="subject-list">
          {subjects.map((subject) => <div className="subject-item" key={subject.id}>
            <div className="subject-heading"><h4>{subject.name}</h4><span>{subject.progress}%</span></div>
            <div className="progress-track"><div className={`progress-fill ${subject.color}-fill`} style={{ width: `${subject.progress}%` }} /></div>
          </div>)}
        </div>
        <Link className="text-action" to="/subjects">Manage subjects <ArrowUpRight size={15} /></Link>
      </div>
    </section>
  );
}

export function FocusPage() {
  const { focusSessions, addRecord, profile } = usePlanner();
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionMinutes, setSessionMinutes] = useState(25);
  const todayMinutes = focusSessions.filter((session) => session.date === localDate()).reduce((sum, session) => sum + Number(session.minutes || 0), 0);

  React.useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  React.useEffect(() => {
    if (running && seconds === 0) {
      setRunning(false);
      addRecord("focusSessions", { date: localDate(), minutes: sessionMinutes });
    }
  }, [running, seconds, sessionMinutes, addRecord]);

  function finishSession() {
    if (seconds > 0 && seconds < sessionMinutes * 60) {
      const elapsedMinutes = Math.max(1, Math.round((sessionMinutes * 60 - seconds) / 60));
      addRecord("focusSessions", { date: localDate(), minutes: elapsedMinutes });
    }
    setRunning(false);
    setSeconds(sessionMinutes * 60);
  }

  function selectLength(minutes) {
    setRunning(false);
    setSessionMinutes(minutes);
    setSeconds(minutes * 60);
  }

  return (
    <section className="planner-page focus-page">
      <div className="page-title-row"><div><span className="eyebrow">FOCUS ROOM</span><h1>One thing at a time</h1><p>Complete a focus session and your study time is saved automatically.</p></div></div>
      <div className="panel focus-room-card">
        <span className="eyebrow">FOCUS TIMER</span>
        <div className="timer-display" aria-live="polite">{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</div>
        <p>{running ? "Stay focused. You’re doing great." : seconds === 0 ? "Session complete. Nice work!" : "Choose a session length and begin when you’re ready."}</p>
        <div className="timer-lengths">
          {[15, 25, 45].map((minutes) => <button key={minutes} className={sessionMinutes === minutes ? "selected" : ""} onClick={() => selectLength(minutes)}>{minutes} min</button>)}
        </div>
        <div className="timer-actions">
          <button className="primary-button" onClick={() => {
            if (seconds === 0) setSeconds(sessionMinutes * 60);
            setRunning((value) => seconds === 0 ? true : !value);
          }}>{running ? "Pause session" : seconds === 0 ? "Start again" : "Start focusing"}</button>
          <button className="secondary-button" onClick={finishSession} disabled={!running && seconds === sessionMinutes * 60}>Finish & save</button>
        </div>
      </div>
      <div className="analytics-stats">
        <div className="analytics-stat"><span>Studied today</span><strong>{Math.floor(todayMinutes / 60)}<small>h {todayMinutes % 60}m</small></strong></div>
        <div className="analytics-stat"><span>Daily target</span><strong>{profile.dailyGoalHours}<small>hours</small></strong></div>
        <div className="analytics-stat"><span>Sessions logged</span><strong>{focusSessions.filter((session) => session.date === localDate()).length}</strong></div>
      </div>
    </section>
  );
}

export function SettingsPage() {
  const { profile, updateProfile } = usePlanner();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [dailyGoalHours, setDailyGoalHours] = useState(String(profile.dailyGoalHours));
  const [saved, setSaved] = useState(false);

  function save(event) {
    event.preventDefault();
    updateProfile({ name: name.trim() || "Student", email: email.trim(), dailyGoalHours: Number(dailyGoalHours) || 1 });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }

  return (
    <section className="planner-page">
      <div className="page-title-row"><div><span className="eyebrow">PREFERENCES</span><h1>Settings</h1><p>Update your workspace profile and study target.</p></div></div>
      <form className="panel settings-form" onSubmit={save}>
        <h2>Profile</h2>
        <label className="form-field"><span>Your name</span><input value={name} onChange={(event) => setName(event.target.value)} required /></label>
        <label className="form-field"><span>Email</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="form-field"><span>Daily study goal (hours)</span><input type="number" min="1" max="24" step="0.5" value={dailyGoalHours} onChange={(event) => setDailyGoalHours(event.target.value)} required /></label>
        <div className="dialog-actions"><span className="save-feedback" role="status">{saved ? "Settings saved." : "Your settings are saved in this browser."}</span><button className="primary-button" type="submit">Save settings</button></div>
      </form>
    </section>
  );
}

export function NotificationsPage() {
  const { notifications, updateRecord, deleteRecord } = usePlanner();
  return (
    <section className="planner-page">
      <div className="page-title-row"><div><span className="eyebrow">UPDATES</span><h1>Notifications</h1><p>Reminders based on your study plan.</p></div></div>
      <div className="record-list">
        {notifications.map((notice) => <article className={`record-card notification-card ${notice.read ? "read" : ""}`} key={notice.id}>
          <div className="notification-mark" />
          <div className="record-main"><h2>{notice.title}</h2><p className="record-meta">{notice.detail}</p></div>
          {!notice.read && <button className="text-action" onClick={() => updateRecord("notifications", notice.id, { read: true })}>Mark read</button>}
          <button className="icon-action danger" aria-label={`Delete ${notice.title}`} title="Delete notification" onClick={() => deleteRecord("notifications", notice.id)}><Trash2 size={16} /></button>
        </article>)}
        {notifications.length === 0 && <div className="empty-state"><h2>You're all caught up</h2><p>New reminders will show here.</p></div>}
      </div>
    </section>
  );
}
