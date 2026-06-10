import {
  daysSince,
  downloadCSV,
  fmtDate,
  menteeStats,
  mentorStats,
} from "../data.js";

function StatCard({ num, label, warn }) {
  return (
    <div className={`card${warn ? " warn" : ""}`}>
      <div className="num">{num}</div>
      <div className="lbl">{label}</div>
    </div>
  );
}

export default function Dashboard({ state }) {
  const ms = mentorStats(state);
  const mes = menteeStats(state);

  const totalGD = state.sessions.filter((s) => s.type === "GD").length;
  const totalMock = state.sessions.filter((s) => s.type === "MOCK").length;
  const week = state.sessions.filter((s) => daysSince(s.date) <= 7).length;
  const idle = ms.filter((r) => (r.idle && r.total > 0) || r.total === 0).length;
  const zeroGD = mes.filter((r) => r.gd === 0).length;

  function exportMentors() {
    const rows = [
      ["Mentor", "Roll No", "Specialisation", "GDs", "Mocks", "CV Reviews", "HR Blanks", "Total", "Last Activity"],
      ...ms.map((r) => [r.m.name, r.m.roll, r.m.spec, r.gd, r.mock, r.cv, r.hr, r.total, r.last ?? ""]),
    ];
    downloadCSV("mentor-ledger.csv", rows);
  }

  function exportMentees() {
    const rows = [
      ["Mentee", "Roll No", "Specialisation", "Mentors", "GDs Attended", "Mocks", "CV Reviews", "HR Blanks", "Total"],
      ...mes.map((r) => [r.me.name, r.me.roll, r.me.spec, r.mentors.join("; "), r.gd, r.mock, r.cv, r.hr, r.total]),
    ];
    downloadCSV("mentee-coverage.csv", rows);
  }

  return (
    <section>
      <div className="cards">
        <StatCard num={totalGD} label="GDs conducted" />
        <StatCard num={totalMock} label="Mock interviews" />
        <StatCard num={week} label="Sessions this week" />
        <StatCard num={idle} label="Mentors idle / inactive" warn={idle > 0} />
        <StatCard num={zeroGD} label="Mentees with 0 GDs" warn={zeroGD > 0} />
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Mentor ledger</h2>
            <p className="hint">
              Sessions conducted by each mentor. Idle = no session logged in the last 10 days.
            </p>
          </div>
          <button className="btn ghost small" onClick={exportMentors}>
            Export CSV
          </button>
        </div>
        <div className="scrollx">
          {ms.length === 0 ? (
            <div className="empty">
              No mentors yet — add them under People &amp; allocations, or load sample data.
            </div>
          ) : (
            <table className="ledger">
              <thead>
                <tr>
                  <th>Mentor</th>
                  <th>Roll no.</th>
                  <th className="n">GD</th>
                  <th className="n">Mock</th>
                  <th className="n">CV</th>
                  <th className="n">HR</th>
                  <th className="n">Total</th>
                  <th>Last activity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[...ms]
                  .sort((a, b) => b.total - a.total)
                  .map((r) => (
                    <tr key={r.m.id}>
                      <td>
                        <strong>{r.m.name}</strong>
                        <br />
                        <span className="spec">{r.m.spec}</span>
                      </td>
                      <td>
                        <span className="roll">{r.m.roll}</span>
                      </td>
                      <td className="n">{r.gd}</td>
                      <td className="n">{r.mock}</td>
                      <td className="n">{r.cv}</td>
                      <td className="n">{r.hr}</td>
                      <td className="n">
                        <strong>{r.total}</strong>
                      </td>
                      <td>{fmtDate(r.last)}</td>
                      <td>
                        {r.total === 0 ? (
                          <span className="stamp new">No sessions</span>
                        ) : r.idle ? (
                          <span className="stamp idle">Idle {daysSince(r.last)}d</span>
                        ) : (
                          <span className="stamp active">Active</span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Mentee coverage</h2>
            <p className="hint">
              Sessions each mentee has attended. Zero GD attendance is flagged in red.
            </p>
          </div>
          <button className="btn ghost small" onClick={exportMentees}>
            Export CSV
          </button>
        </div>
        <div className="scrollx">
          {mes.length === 0 ? (
            <div className="empty">No mentees yet.</div>
          ) : (
            <table className="ledger">
              <thead>
                <tr>
                  <th>Mentee</th>
                  <th>Roll no.</th>
                  <th>Mentor(s)</th>
                  <th className="n">GD</th>
                  <th className="n">Mock</th>
                  <th className="n">CV</th>
                  <th className="n">HR</th>
                  <th className="n">Total</th>
                </tr>
              </thead>
              <tbody>
                {[...mes]
                  .sort((a, b) => a.gd - b.gd)
                  .map((r) => (
                    <tr key={r.me.id}>
                      <td>
                        <strong>{r.me.name}</strong>
                        <br />
                        <span className="spec">{r.me.spec}</span>
                      </td>
                      <td>
                        <span className="roll">{r.me.roll}</span>
                      </td>
                      <td>
                        <div className="chips">
                          {r.mentors.length ? (
                            r.mentors.map((n, i) => (
                              <span key={i} className="chip">
                                {n}
                              </span>
                            ))
                          ) : (
                            <span className="muted">unallocated</span>
                          )}
                        </div>
                      </td>
                      <td className="n">
                        {r.gd === 0 ? <span className="flag-zero">0 ⚑</span> : r.gd}
                      </td>
                      <td className="n">{r.mock}</td>
                      <td className="n">{r.cv}</td>
                      <td className="n">{r.hr}</td>
                      <td className="n">
                        <strong>{r.total}</strong>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
