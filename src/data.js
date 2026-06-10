// ---------- storage (localStorage with in-memory fallback) ----------
const KEY = "mentorship-register-v1";
const memStore = {};

function storeGet(k) {
  try {
    return localStorage.getItem(k);
  } catch {
    return memStore[k] ?? null;
  }
}
function storeSet(k, v) {
  try {
    localStorage.setItem(k, v);
  } catch {
    memStore[k] = v;
  }
}
function storeDel(k) {
  try {
    localStorage.removeItem(k);
  } catch {
    delete memStore[k];
  }
}

export const EMPTY_STATE = { mentors: [], mentees: [], allocations: [], sessions: [] };

export function loadState() {
  const raw = storeGet(KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      /* fall through to empty */
    }
  }
  return { ...EMPTY_STATE };
}

export function saveState(state) {
  storeSet(KEY, JSON.stringify(state));
}

export function clearStorage() {
  storeDel(KEY);
}

// ---------- helpers ----------
export const TYPE_LABEL = {
  GD: "Group discussion",
  MOCK: "Mock interview",
  CV: "CV review",
  HR: "HR blanks",
};

export const IDLE_DAYS = 10;

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function fmtDate(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y.slice(2)}`;
}

export function daysSince(iso) {
  if (!iso) return Infinity;
  return Math.floor((new Date(todayISO()) - new Date(iso)) / 86400000);
}

export const mentorById = (state, id) => state.mentors.find((m) => m.id === id);
export const menteeById = (state, id) => state.mentees.find((m) => m.id === id);

// ---------- stats ----------
export function mentorStats(state) {
  return state.mentors.map((m) => {
    const conducted = state.sessions.filter((s) => s.mentorId === m.id);
    const count = (t) => conducted.filter((s) => s.type === t).length;
    const last = conducted.map((s) => s.date).sort().pop() ?? null;
    return {
      m,
      gd: count("GD"),
      mock: count("MOCK"),
      cv: count("CV"),
      hr: count("HR"),
      total: conducted.length,
      last,
      idle: daysSince(last) > IDLE_DAYS,
    };
  });
}

export function menteeStats(state) {
  return state.mentees.map((me) => {
    const attended = state.sessions.filter((s) => (s.participantIds ?? []).includes(me.id));
    const count = (t) => attended.filter((s) => s.type === t).length;
    const mentors = state.allocations
      .filter((a) => a.menteeId === me.id)
      .map((a) => mentorById(state, a.mentorId)?.name ?? "?");
    return {
      me,
      mentors,
      gd: count("GD"),
      mock: count("MOCK"),
      cv: count("CV"),
      hr: count("HR"),
      total: attended.length,
    };
  });
}

// ---------- CSV export ----------
export function downloadCSV(name, rows) {
  const csv = rows
    .map((r) =>
      r
        .map((c) => {
          const s = String(c ?? "");
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(",")
    )
    .join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ---------- seed data ----------
function dISO(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function seedData() {
  const P = (name, roll, spec) => ({ id: uid(), name, roll, spec });
  const m1 = P("Aditi Sharma", "MBA24-072", "Finance");
  const m2 = P("Karan Mehta", "MBA24-031", "Marketing");
  const m3 = P("Sneha Iyer", "MBA24-114", "Operations");
  const m4 = P("Vikram Rao", "MBA24-008", "HR");
  const e1 = P("Rohan Verma", "MBA25-118", "Finance");
  const e2 = P("Priya Nair", "MBA25-042", "Finance");
  const e3 = P("Arjun Singh", "MBA25-077", "Marketing");
  const e4 = P("Megha Kulkarni", "MBA25-095", "Operations");
  const e5 = P("Tanvi Joshi", "MBA25-130", "HR");
  const e6 = P("Sahil Khan", "MBA25-021", "Marketing");

  return {
    mentors: [m1, m2, m3, m4],
    mentees: [e1, e2, e3, e4, e5, e6],
    allocations: [
      { id: uid(), mentorId: m1.id, menteeId: e1.id },
      { id: uid(), mentorId: m1.id, menteeId: e2.id },
      { id: uid(), mentorId: m2.id, menteeId: e3.id },
      { id: uid(), mentorId: m2.id, menteeId: e6.id },
      { id: uid(), mentorId: m3.id, menteeId: e4.id },
      { id: uid(), mentorId: m4.id, menteeId: e5.id },
    ],
    sessions: [
      { id: uid(), type: "GD", date: dISO(2), mentorId: m1.id, participantIds: [e1.id, e2.id, e3.id, e4.id], remarks: "Topic: RBI rate cuts and MSME credit" },
      { id: uid(), type: "GD", date: dISO(6), mentorId: m2.id, participantIds: [e3.id, e6.id, e1.id], remarks: "Topic: D2C brands vs marketplaces" },
      { id: uid(), type: "MOCK", date: dISO(1), mentorId: m1.id, participantIds: [e2.id], remarks: "Strong on valuation basics, work on guesstimates" },
      { id: uid(), type: "CV", date: dISO(4), mentorId: m3.id, participantIds: [e4.id], remarks: "Quantified internship bullets" },
      { id: uid(), type: "HR", date: dISO(9), mentorId: m1.id, participantIds: [e1.id], remarks: "Strengths/weaknesses draft reviewed" },
      { id: uid(), type: "GD", date: dISO(13), mentorId: m3.id, participantIds: [e4.id, e5.id, e2.id], remarks: "Topic: EV adoption in tier-2 cities" },
    ],
  };
}
