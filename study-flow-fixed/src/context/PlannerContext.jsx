import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "studyflow-planner-data";
const LEGACY_TASK_KEY = "studyflow-dashboard-tasks";
const PlannerContext = createContext(null);

function localDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createSamples() {
  return {
    tasks: [
      { id: 1, title: "Complete Unit 2 - Artificial Intelligence", subject: "Artificial Intelligence", time: "09:00 AM", dueDate: localDate(), priority: "High", completed: false },
      { id: 2, title: "Practice TCP/IP problems", subject: "Computer Networks", time: "11:30 AM", dueDate: localDate(), priority: "Medium", completed: true },
      { id: 3, title: "Revise UML diagrams", subject: "Object Oriented Analysis", time: "02:00 PM", dueDate: localDate(), priority: "High", completed: false },
      { id: 4, title: "Solve Java programming exercises", subject: "Java Programming", time: "04:00 PM", dueDate: localDate(1), priority: "Low", completed: false }
    ],
    subjects: [
      { id: "subject-ai", name: "Artificial Intelligence", progress: 75, color: "purple", notes: "Review search algorithms and Unit 2." },
      { id: "subject-networks", name: "Computer Networks", progress: 60, color: "blue", notes: "Practice TCP/IP and subnetting." },
      { id: "subject-ooa", name: "Object Oriented Analysis", progress: 45, color: "pink", notes: "Revise UML diagrams." },
      { id: "subject-java", name: "Java Programming", progress: 85, color: "green", notes: "Keep practicing coding exercises." }
    ],
    events: [
      { id: "event-review", title: "AI unit review", date: localDate(), time: "10:00", type: "Study session", notes: "Review Unit 2 notes." },
      { id: "event-lab", title: "Java lab practice", date: localDate(1), time: "14:00", type: "Study session", notes: "Complete practice exercises." },
      { id: "event-network", title: "Networks revision", date: localDate(2), time: "11:00", type: "Revision", notes: "Work through TCP/IP questions." }
    ],
    goals: [
      { id: "goal-hours", title: "Study for 5 hours", target: 5, progress: 2.5, unit: "hours", date: localDate() },
      { id: "goal-review", title: "Review one topic", target: 1, progress: 0, unit: "topic", date: localDate() },
      { id: "goal-practice", title: "Complete practice questions", target: 20, progress: 8, unit: "questions", date: localDate() }
    ],
    exams: [
      { id: "exam-ai", subject: "Artificial Intelligence", date: localDate(12), time: "09:00", location: "Room 204", notes: "Revise Units 1-4." },
      { id: "exam-networks", subject: "Computer Networks", date: localDate(25), time: "13:00", location: "Main Hall", notes: "Focus on TCP/IP and routing." }
    ],
    focusSessions: [
      { id: "focus-yesterday", date: localDate(-1), minutes: 45 },
      { id: "focus-today", date: localDate(), minutes: 150 }
    ],
    profile: { name: "Student", email: "student@example.com", dailyGoalHours: 5 },
    notifications: [
      { id: "notice-task", title: "You have tasks due today", detail: "Three study items are on today's list.", read: false },
      { id: "notice-goal", title: "Daily goal in progress", detail: "You have logged 2.5 of 5 study hours.", read: false },
      { id: "notice-exam", title: "Upcoming exam", detail: "Artificial Intelligence is in 12 days.", read: true }
    ]
  };
}

function validLegacyTasks(tasks) {
  return Array.isArray(tasks) && tasks.every((task) =>
    task && typeof task.id !== "undefined" && typeof task.title === "string" && typeof task.completed === "boolean"
  );
}

function loadPlanner() {
  const sample = createSamples();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        return {
          ...sample,
          ...parsed,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : sample.tasks,
          subjects: Array.isArray(parsed.subjects) ? parsed.subjects : sample.subjects,
          events: Array.isArray(parsed.events) ? parsed.events : sample.events,
          goals: Array.isArray(parsed.goals) ? parsed.goals : sample.goals,
          exams: Array.isArray(parsed.exams) ? parsed.exams : sample.exams,
          focusSessions: Array.isArray(parsed.focusSessions) ? parsed.focusSessions : sample.focusSessions,
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : sample.notifications,
          profile: { ...sample.profile, ...(parsed.profile || {}) }
        };
      }
    }

    const legacy = localStorage.getItem(LEGACY_TASK_KEY);
    if (legacy) {
      const parsedTasks = JSON.parse(legacy);
      if (validLegacyTasks(parsedTasks)) {
        return { ...sample, tasks: parsedTasks.map((task) => ({
          ...task,
          subject: typeof task.subject === "string" ? task.subject : "Personal",
          time: typeof task.time === "string" ? task.time : "Anytime",
          dueDate: typeof task.dueDate === "string" ? task.dueDate : localDate(),
          priority: ["High", "Medium", "Low"].includes(task.priority) ? task.priority : "Medium"
        })) };
      }
    }
  } catch (error) {
    console.error("StudyFlow could not load saved planner data.", error);
  }
  return sample;
}

function newId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PlannerProvider({ children }) {
  const [data, setData] = useState(loadPlanner);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      localStorage.setItem(LEGACY_TASK_KEY, JSON.stringify(data.tasks));
      setStorageError("");
    } catch (error) {
      console.error("StudyFlow could not save planner changes.", error);
      setStorageError("Changes could not be saved in this browser. Check available storage space or privacy settings.");
    }
  }, [data]);

  const addRecord = useCallback((collection, record) => {
    const item = { ...record, id: record.id || newId(collection.slice(0, -1)) };
    setData((current) => ({ ...current, [collection]: [...current[collection], item] }));
    return item;
  }, []);

  const updateRecord = useCallback((collection, id, updates) => {
    setData((current) => ({
      ...current,
      [collection]: current[collection].map((record) =>
        record.id === id ? { ...record, ...updates, id } : record
      )
    }));
  }, []);

  const deleteRecord = useCallback((collection, id) => {
    setData((current) => ({
      ...current,
      [collection]: current[collection].filter((record) => record.id !== id)
    }));
  }, []);

  const updateProfile = useCallback((updates) => {
    setData((current) => ({ ...current, profile: { ...current.profile, ...updates } }));
  }, []);

  const value = useMemo(() => ({
    ...data,
    storageError,
    addRecord,
    updateRecord,
    deleteRecord,
    updateProfile
  }), [data, storageError, addRecord, updateRecord, deleteRecord, updateProfile]);

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) throw new Error("usePlanner must be used within PlannerProvider");
  return context;
}

export { localDate };
