import { useEffect, useRef, useState } from "react";
import {
  EMPTY_STATE,
  clearStorage,
  loadState,
  saveState,
  seedData,
  uid,
} from "./data.js";
import Dashboard from "./components/Dashboard.jsx";
import LogSession from "./components/LogSession.jsx";
import People from "./components/People.jsx";
import History from "./components/History.jsx";

const TABS = [
  { id: "dash", label: "Dashboard" },
  { id: "log", label: "Log a session" },
  { id: "people", label: "People & allocations" },
  { id: "history", label: "Session history" },
];

export default function App() {
  const [state, setState] = useState(loadState);
  const [tab, setTab] = useState("dash");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  function showToast(msg) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }

  // ---------- actions ----------
  function addMentor({ name, roll, spec }) {
    if (!name || !roll) return showToast("Name and roll no. are required"), false;
    if (state.mentors.some((m) => m.roll.toLowerCase() === roll.toLowerCase()))
      return showToast("A mentor with this roll no. already exists"), false;
    setState((s) => ({ ...s, mentors: [...s.mentors, { id: uid(), name, roll, spec }] }));
    showToast("Mentor added ✓");
    return true;
  }

  function addMentee({ name, roll, spec }) {
    if (!name || !roll) return showToast("Name and roll no. are required"), false;
    if (state.mentees.some((m) => m.roll.toLowerCase() === roll.toLowerCase()))
      return showToast("A mentee with this roll no. already exists"), false;
    setState((s) => ({ ...s, mentees: [...s.mentees, { id: uid(), name, roll, spec }] }));
    showToast("Mentee added ✓");
    return true;
  }

  function removeMentor(id) {
    if (!confirm("Remove this mentor? Their logged sessions stay in history.")) return;
    setState((s) => ({
      ...s,
      mentors: s.mentors.filter((m) => m.id !== id),
      allocations: s.allocations.filter((a) => a.mentorId !== id),
    }));
  }

  function removeMentee(id) {
    if (!confirm("Remove this mentee? Their attendance records stay in history.")) return;
    setState((s) => ({
      ...s,
      mentees: s.mentees.filter((m) => m.id !== id),
      allocations: s.allocations.filter((a) => a.menteeId !== id),
    }));
  }

  function addAllocation(mentorId, menteeId) {
    if (!mentorId || !menteeId) return showToast("Pick both a mentor and a mentee");
    if (state.allocations.some((a) => a.mentorId === mentorId && a.menteeId === menteeId))
      return showToast("Already allocated");
    const load = state.allocations.filter((a) => a.mentorId === mentorId).length;
    if (load >= 2 && !confirm("This mentor already has 2 mentees. Allocate anyway?")) return;
    setState((s) => ({ ...s, allocations: [...s.allocations, { id: uid(), mentorId, menteeId }] }));
    showToast("Allocated ✓");
  }

  function removeAllocation(id) {
    setState((s) => ({ ...s, allocations: s.allocations.filter((a) => a.id !== id) }));
  }

  function addSession(session) {
    setState((s) => ({ ...s, sessions: [...s.sessions, { id: uid(), ...session }] }));
  }

  function deleteSession(id) {
    if (!confirm("Delete this session record?")) return;
    setState((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) }));
  }

  function loadSeed() {
    if (state.mentors.length && !confirm("This will replace current data with sample data. Continue?"))
      return;
    setState(seedData());
    showToast("Sample data loaded ✓");
  }

  function clearAll() {
    if (!confirm("Delete ALL data (mentors, mentees, sessions)? This cannot be undone.")) return;
    clearStorage();
    setState({ ...EMPTY_STATE });
    showToast("All data cleared");
  }

  return (
    <div className="wrap">
      <header className="app">
        <h1>
          Mentorship <span className="accent">Register</span>
        </h1>
        <div className="btnrow" style={{ margin: 0 }}>
          <button className="btn ghost small" onClick={loadSeed}>
            Load sample data
          </button>
          <button className="btn ghost small" onClick={clearAll}>
            Clear all data
          </button>
        </div>
      </header>
      <p className="subtitle">
        GD, mock interview &amp; CV-prep tracking for the mentor–mentee programme · data stays in
        this browser
      </p>

      <nav className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "dash" && <Dashboard state={state} />}
      {tab === "log" && <LogSession state={state} addSession={addSession} showToast={showToast} />}
      {tab === "people" && (
        <People
          state={state}
          addMentor={addMentor}
          addMentee={addMentee}
          removeMentor={removeMentor}
          removeMentee={removeMentee}
          addAllocation={addAllocation}
          removeAllocation={removeAllocation}
        />
      )}
      {tab === "history" && <History state={state} deleteSession={deleteSession} />}

      {toast && <div className="toast show">{toast}</div>}
    </div>
  );
}
