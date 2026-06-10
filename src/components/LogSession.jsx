import { useState } from "react";
import { TYPE_LABEL, todayISO } from "../data.js";

const TYPES = ["GD", "MOCK", "CV", "HR"];

export default function LogSession({ state, addSession, showToast }) {
  const [type, setType] = useState("GD");
  const [date, setDate] = useState(todayISO());
  const [mentorId, setMentorId] = useState("");
  const [picked, setPicked] = useState({});
  const [search, setSearch] = useState("");
  const [remarks, setRemarks] = useState("");

  const q = search.toLowerCase();
  const filtered = state.mentees.filter(
    (m) => !q || m.name.toLowerCase().includes(q) || m.roll.toLowerCase().includes(q)
  );
  const pickedCount = Object.keys(picked).length;

  function togglePick(id) {
    setPicked((p) => {
      const next = { ...p };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  }

  function save() {
    const participantIds = Object.keys(picked);
    if (!mentorId) return showToast("Pick the conducting mentor");
    if (!date) return showToast("Pick a date");
    if (!participantIds.length) return showToast("Select at least one mentee participant");
    addSession({ type, date, mentorId, participantIds, remarks: remarks.trim() });
    setPicked({});
    setRemarks("");
    setSearch("");
    showToast(`${TYPE_LABEL[type]} logged ✓`);
  }

  return (
    <section>
      <div className="panel" style={{ maxWidth: 680 }}>
        <h2>Log a session</h2>
        <p className="hint">
          Fill this within 24 hours of the session. GDs can have many mentee participants; mocks
          and reviews usually have one.
        </p>

        <label className="f">Activity type</label>
        <div className="seg">
          {TYPES.map((t) => (
            <button key={t} className={type === t ? "on" : ""} onClick={() => setType(t)}>
              {TYPE_LABEL[t]}
            </button>
          ))}
        </div>

        <div className="grid2">
          <div>
            <label className="f" htmlFor="sessDate">
              Date
            </label>
            <input
              type="date"
              id="sessDate"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label className="f" htmlFor="sessMentor">
              Conducting mentor
            </label>
            <select id="sessMentor" value={mentorId} onChange={(e) => setMentorId(e.target.value)}>
              <option value="">— select mentor —</option>
              {state.mentors.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.roll})
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="f">Mentee participants</label>
        <div className="searchrow">
          <input
            type="text"
            placeholder="Search by name or roll no…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="pickbox">
          {state.mentees.length === 0 ? (
            <div className="empty">Add mentees first under People &amp; allocations.</div>
          ) : filtered.length === 0 ? (
            <div className="empty">No match for "{search}".</div>
          ) : (
            filtered.map((m) => (
              <label key={m.id} className="pi">
                <input
                  type="checkbox"
                  checked={!!picked[m.id]}
                  onChange={() => togglePick(m.id)}
                />
                <span>{m.name}</span>
                <span className="roll">{m.roll}</span>
              </label>
            ))
          )}
        </div>
        <p className="muted" style={{ marginTop: 6 }}>
          {pickedCount
            ? `${pickedCount} mentee${pickedCount > 1 ? "s" : ""} selected`
            : "No mentees selected yet"}
        </p>

        <label className="f" htmlFor="sessRemarks">
          Remarks (optional)
        </label>
        <textarea
          id="sessRemarks"
          placeholder="Topic discussed, feedback given…"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />

        <div className="btnrow">
          <button className="btn primary" onClick={save}>
            Save session
          </button>
        </div>
      </div>
    </section>
  );
}
