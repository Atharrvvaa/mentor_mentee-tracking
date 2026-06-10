import { useState } from "react";
import { menteeById, mentorById } from "../data.js";

function PersonForm({ title, sub, placeholderRoll, onAdd }) {
  const [name, setName] = useState("");
  const [roll, setRoll] = useState("");
  const [spec, setSpec] = useState("");

  function submit() {
    const ok = onAdd({ name: name.trim(), roll: roll.trim(), spec: spec.trim() });
    if (ok) {
      setName("");
      setRoll("");
      setSpec("");
    }
  }

  return (
    <>
      <h2>
        {title} <span className="muted">{sub}</span>
      </h2>
      <label className="f">Name</label>
      <input
        type="text"
        placeholder="e.g. Aditi Sharma"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <label className="f">Roll no.</label>
      <input
        type="text"
        placeholder={placeholderRoll}
        value={roll}
        onChange={(e) => setRoll(e.target.value)}
      />
      <label className="f">Specialisation</label>
      <input
        type="text"
        placeholder="e.g. Finance / Marketing / Ops / HR"
        value={spec}
        onChange={(e) => setSpec(e.target.value)}
      />
      <div className="btnrow">
        <button className="btn primary" onClick={submit}>
          {title}
        </button>
      </div>
    </>
  );
}

function PersonList({ people, onRemove, emptyMsg }) {
  if (!people.length) return <div className="empty">{emptyMsg}</div>;
  return (
    <table className="ledger">
      <thead>
        <tr>
          <th>Name</th>
          <th>Roll no.</th>
          <th>Spec.</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {people.map((m) => (
          <tr key={m.id}>
            <td>{m.name}</td>
            <td>
              <span className="roll">{m.roll}</span>
            </td>
            <td className="spec">{m.spec}</td>
            <td>
              <button className="btn danger-link" onClick={() => onRemove(m.id)}>
                remove
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function People({
  state,
  addMentor,
  addMentee,
  removeMentor,
  removeMentee,
  addAllocation,
  removeAllocation,
}) {
  const [allocMentor, setAllocMentor] = useState("");
  const [allocMentee, setAllocMentee] = useState("");

  return (
    <section>
      <div className="grid2" style={{ gap: 24, alignItems: "start" }}>
        <div className="panel">
          <PersonForm
            title="Add mentor"
            sub="(2nd year)"
            placeholderRoll="e.g. MBA24-072"
            onAdd={addMentor}
          />
          <div style={{ marginTop: 20 }} className="scrollx">
            <PersonList
              people={state.mentors}
              onRemove={removeMentor}
              emptyMsg="No mentors added yet."
            />
          </div>
        </div>

        <div className="panel">
          <PersonForm
            title="Add mentee"
            sub="(1st year)"
            placeholderRoll="e.g. MBA25-118"
            onAdd={addMentee}
          />
          <div style={{ marginTop: 20 }} className="scrollx">
            <PersonList
              people={state.mentees}
              onRemove={removeMentee}
              emptyMsg="No mentees added yet."
            />
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>Allocations</h2>
        <p className="hint">
          Map each mentee to their mentor (profile-matched). A mentor can hold 1–2 mentees.
        </p>
        <div className="grid3" style={{ alignItems: "end" }}>
          <div>
            <label className="f">Mentor</label>
            <select value={allocMentor} onChange={(e) => setAllocMentor(e.target.value)}>
              <option value="">— mentor —</option>
              {state.mentors.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.roll})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="f">Mentee</label>
            <select value={allocMentee} onChange={(e) => setAllocMentee(e.target.value)}>
              <option value="">— mentee —</option>
              {state.mentees.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.roll})
                </option>
              ))}
            </select>
          </div>
          <div className="btnrow" style={{ marginTop: 14 }}>
            <button
              className="btn primary"
              onClick={() => addAllocation(allocMentor, allocMentee)}
            >
              Allocate
            </button>
          </div>
        </div>

        <div style={{ marginTop: 18 }} className="scrollx">
          {state.allocations.length === 0 ? (
            <div className="empty">No allocations yet.</div>
          ) : (
            <table className="ledger">
              <thead>
                <tr>
                  <th>Mentor</th>
                  <th>Mentee</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {state.allocations.map((a) => {
                  const mt = mentorById(state, a.mentorId);
                  const me = menteeById(state, a.menteeId);
                  return (
                    <tr key={a.id}>
                      <td>
                        {mt ? (
                          <>
                            {mt.name} <span className="roll">{mt.roll}</span>
                          </>
                        ) : (
                          "?"
                        )}
                      </td>
                      <td>
                        {me ? (
                          <>
                            {me.name} <span className="roll">{me.roll}</span>
                          </>
                        ) : (
                          "?"
                        )}
                      </td>
                      <td>
                        <button className="btn danger-link" onClick={() => removeAllocation(a.id)}>
                          remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
