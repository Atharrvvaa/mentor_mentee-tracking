import {
  TYPE_LABEL,
  downloadCSV,
  fmtDate,
  menteeById,
  mentorById,
} from "../data.js";

export default function History({ state, deleteSession }) {
  function exportSessions() {
    const rows = [
      ["Date", "Type", "Conducted By", "Conductor Roll", "Participants", "Remarks"],
      ...state.sessions.map((s) => {
        const mt = mentorById(state, s.mentorId);
        const names = (s.participantIds ?? [])
          .map((id) => {
            const m = menteeById(state, id);
            return m ? `${m.name} (${m.roll})` : "removed";
          })
          .join("; ");
        return [s.date, TYPE_LABEL[s.type], mt?.name ?? "removed", mt?.roll ?? "", names, s.remarks ?? ""];
      }),
    ];
    downloadCSV("session-history.csv", rows);
  }

  const sorted = [...state.sessions].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section>
      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Session history</h2>
            <p className="hint">Every logged session, newest first.</p>
          </div>
          <button className="btn ghost small" onClick={exportSessions}>
            Export CSV
          </button>
        </div>
        <div className="scrollx">
          {sorted.length === 0 ? (
            <div className="empty">No sessions logged yet.</div>
          ) : (
            <table className="ledger">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Conducted by</th>
                  <th>Participants</th>
                  <th>Remarks</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((s) => {
                  const mt = mentorById(state, s.mentorId);
                  return (
                    <tr key={s.id}>
                      <td>{fmtDate(s.date)}</td>
                      <td>
                        <span className={`type-pill type-${s.type}`}>{TYPE_LABEL[s.type]}</span>
                      </td>
                      <td>{mt?.name ?? "(removed)"}</td>
                      <td>
                        <div className="chips">
                          {(s.participantIds ?? []).map((id) => {
                            const m = menteeById(state, id);
                            return (
                              <span key={id} className="chip">
                                {m?.name ?? "(removed)"}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="spec">{s.remarks ?? ""}</td>
                      <td>
                        <button className="btn danger-link" onClick={() => deleteSession(s.id)}>
                          delete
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
