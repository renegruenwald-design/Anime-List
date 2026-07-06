import { useState, useEffect } from "react";

const STORAGE_KEY = "anime-watchlist-shared";
const USERS = ["René", "Persi"];
const STATUS_OPTIONS = ["Plan to Watch", "Watching", "Completed", "Dropped"];

const STATUS_CONFIG = {
  "Plan to Watch": { color: "#6C63FF", bg: "#6C63FF18", label: "Geplant" },
  "Watching":      { color: "#F59E0B", bg: "#F59E0B18", label: "Schaut" },
  "Completed":     { color: "#10B981", bg: "#10B98118", label: "Fertig" },
  "Dropped":       { color: "#EF4444", bg: "#EF444418", label: "Abgebrochen" },
};

const GENRE_OPTIONS = ["Action", "Fantasy", "Romance", "Horror", "Sci-Fi", "Comedy", "Drama", "Isekai", "Sports", "Slice of Life"];

function AnimeCard({ anime, onDelete, onStatusChange }) {
  const cfg = STATUS_CONFIG[anime.status];
  return (
    <div style={{
      background: "#111827",
      border: `1px solid #1F2937`,
      borderLeft: `3px solid ${cfg.color}`,
      borderRadius: "10px",
      padding: "14px 16px",
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      transition: "transform 0.15s",
      cursor: "default",
    }}
    onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
    onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "15px", color: "#F9FAFB", lineHeight: 1.3 }}>
            {anime.title}
          </div>
          <div style={{ fontSize: "12px", color: "#6B7280", marginTop: "3px" }}>
            hinzugefügt von <span style={{ color: "#9CA3AF" }}>{anime.addedBy}</span> · {new Date(anime.addedAt).toLocaleDateString("de-DE")}
          </div>
        </div>
        <button
          onClick={() => onDelete(anime.id)}
          style={{ background: "none", border: "none", color: "#4B5563", cursor: "pointer", fontSize: "16px", padding: "0 2px", lineHeight: 1 }}
          title="Löschen"
        >×</button>
      </div>

      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
        {anime.genre && (
          <span style={{ fontSize: "11px", background: "#1F2937", color: "#9CA3AF", padding: "2px 8px", borderRadius: "20px" }}>
            {anime.genre}
          </span>
        )}
        {anime.episodes && (
          <span style={{ fontSize: "11px", background: "#1F2937", color: "#9CA3AF", padding: "2px 8px", borderRadius: "20px" }}>
            {anime.episodes} Eps
          </span>
        )}
      </div>

      <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
        {STATUS_OPTIONS.map(s => {
          const c = STATUS_CONFIG[s];
          const active = anime.status === s;
          return (
            <button
              key={s}
              onClick={() => onStatusChange(anime.id, s)}
              style={{
                fontSize: "11px",
                padding: "3px 10px",
                borderRadius: "20px",
                border: `1px solid ${active ? c.color : "transparent"}`,
                background: active ? c.bg : "#1F2937",
                color: active ? c.color : "#6B7280",
                cursor: "pointer",
                transition: "all 0.15s",
                fontWeight: active ? 600 : 400,
              }}
            >{c.label}</button>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [animes, setAnimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [userFilter, setUserFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [activeUser, setActiveUser] = useState(USERS[0]);
  const [form, setForm] = useState({ title: "", genre: "", episodes: "" });
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const result = await window.storage.get(STORAGE_KEY, true);
      if (result?.value) setAnimes(JSON.parse(result.value));
    } catch (_) { /* first time, empty */ }
    setLoading(false);
  };

  const saveData = async (newList) => {
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify(newList), true);
    } catch (e) { console.error("Save failed", e); }
  };

  useEffect(() => { loadData(); }, []);

  const handleAdd = async () => {
    if (!form.title.trim()) { setError("Titel fehlt."); return; }
    const newAnime = {
      id: Date.now().toString(),
      title: form.title.trim(),
      genre: form.genre,
      episodes: form.episodes ? parseInt(form.episodes) : null,
      status: "Plan to Watch",
      addedBy: activeUser,
      addedAt: new Date().toISOString(),
    };
    const updated = [newAnime, ...animes];
    setAnimes(updated);
    await saveData(updated);
    setForm({ title: "", genre: "", episodes: "" });
    setShowForm(false);
    setError("");
  };

  const handleDelete = async (id) => {
    const updated = animes.filter(a => a.id !== id);
    setAnimes(updated);
    await saveData(updated);
  };

  const handleStatusChange = async (id, newStatus) => {
    const updated = animes.map(a => a.id === id ? { ...a, status: newStatus } : a);
    setAnimes(updated);
    await saveData(updated);
  };

  const filtered = animes
    .filter(a => filter === "All" || a.status === filter)
    .filter(a => userFilter === "All" || a.addedBy === userFilter);

  const counts = STATUS_OPTIONS.reduce((acc, s) => {
    acc[s] = animes.filter(a => a.status === s).length;
    return acc;
  }, {});

  return (
    <div style={{
      minHeight: "100vh",
      background: "#030712",
      color: "#F9FAFB",
      fontFamily: "'Inter', sans-serif",
      padding: "0",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #0F172A 0%, #111827 100%)",
        borderBottom: "1px solid #1F2937",
        padding: "20px 24px 16px",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{ maxWidth: "640px", margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "22px", letterSpacing: "-0.5px" }}>
                <span style={{ color: "#6C63FF" }}>⊕</span> Anime<span style={{ color: "#6C63FF" }}>List</span>
              </div>
              <div style={{ fontSize: "12px", color: "#4B5563", marginTop: "2px" }}>
                {animes.length} Einträge · geteilt mit {USERS.join(" & ")}
              </div>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              style={{
                background: showForm ? "#1F2937" : "#6C63FF",
                border: "none",
                color: "#fff",
                padding: "9px 18px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "background 0.15s",
              }}
            >{showForm ? "Abbrechen" : "+ Hinzufügen"}</button>
          </div>

          {/* User selector */}
          <div style={{ display: "flex", gap: "6px", marginTop: "12px" }}>
            {USERS.map(u => (
              <button
                key={u}
                onClick={() => setActiveUser(u)}
                style={{
                  fontSize: "12px", padding: "4px 12px", borderRadius: "20px",
                  border: `1px solid ${activeUser === u ? "#6C63FF" : "#1F2937"}`,
                  background: activeUser === u ? "#6C63FF20" : "transparent",
                  color: activeUser === u ? "#6C63FF" : "#6B7280",
                  cursor: "pointer", transition: "all 0.15s",
                }}
              >Als {u}</button>
            ))}
            <span style={{ fontSize: "11px", color: "#374151", marginLeft: "4px", alignSelf: "center" }}>aktiver Nutzer</span>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: "640px", margin: "0 auto", padding: "16px 24px 40px" }}>

        {/* Add Form */}
        {showForm && (
          <div style={{
            background: "#111827", border: "1px solid #6C63FF40", borderRadius: "12px",
            padding: "16px", marginBottom: "16px",
          }}>
            <div style={{ fontWeight: 600, fontSize: "13px", color: "#9CA3AF", marginBottom: "12px" }}>
              Neuer Eintrag von <span style={{ color: "#6C63FF" }}>{activeUser}</span>
            </div>
            <input
              placeholder="Anime-Titel *"
              value={form.title}
              onChange={e => { setForm(f => ({ ...f, title: e.target.value })); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleAdd()}
              style={{
                width: "100%", background: "#0F172A", border: "1px solid #1F2937",
                borderRadius: "8px", color: "#F9FAFB", padding: "10px 12px",
                fontSize: "14px", outline: "none", boxSizing: "border-box", marginBottom: "8px",
              }}
            />
            <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
              <select
                value={form.genre}
                onChange={e => setForm(f => ({ ...f, genre: e.target.value }))}
                style={{
                  flex: 1, background: "#0F172A", border: "1px solid #1F2937",
                  borderRadius: "8px", color: form.genre ? "#F9FAFB" : "#6B7280",
                  padding: "10px 12px", fontSize: "13px", outline: "none",
                }}
              >
                <option value="">Genre (optional)</option>
                {GENRE_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
              <input
                type="number"
                placeholder="Folgen"
                value={form.episodes}
                onChange={e => setForm(f => ({ ...f, episodes: e.target.value }))}
                style={{
                  width: "90px", background: "#0F172A", border: "1px solid #1F2937",
                  borderRadius: "8px", color: "#F9FAFB", padding: "10px 12px",
                  fontSize: "13px", outline: "none",
                }}
              />
            </div>
            {error && <div style={{ color: "#EF4444", fontSize: "12px", marginBottom: "8px" }}>{error}</div>}
            <button
              onClick={handleAdd}
              style={{
                width: "100%", background: "#6C63FF", border: "none", color: "#fff",
                padding: "10px", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: "pointer",
              }}
            >Eintragen</button>
          </div>
        )}

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginBottom: "16px" }}>
          {STATUS_OPTIONS.map(s => {
            const cfg = STATUS_CONFIG[s];
            return (
              <div key={s} style={{
                background: "#111827", border: `1px solid #1F2937`, borderRadius: "10px",
                padding: "10px", textAlign: "center",
              }}>
                <div style={{ fontSize: "20px", fontWeight: 700, color: cfg.color, fontFamily: "'Space Grotesk', sans-serif" }}>
                  {counts[s] || 0}
                </div>
                <div style={{ fontSize: "10px", color: "#6B7280", marginTop: "2px" }}>{cfg.label}</div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" }}>
          {["All", ...STATUS_OPTIONS].map(s => {
            const label = s === "All" ? "Alle" : STATUS_CONFIG[s].label;
            const active = filter === s;
            const cfg = s !== "All" ? STATUS_CONFIG[s] : null;
            return (
              <button key={s} onClick={() => setFilter(s)} style={{
                fontSize: "12px", padding: "5px 12px", borderRadius: "20px",
                border: `1px solid ${active ? (cfg?.color || "#6C63FF") : "#1F2937"}`,
                background: active ? (cfg?.bg || "#6C63FF18") : "transparent",
                color: active ? (cfg?.color || "#6C63FF") : "#6B7280",
                cursor: "pointer",
              }}>{label}</button>
            );
          })}
          <div style={{ width: "1px", background: "#1F2937", margin: "0 2px" }} />
          {["All", ...USERS].map(u => {
            const active = userFilter === u;
            return (
              <button key={u} onClick={() => setUserFilter(u)} style={{
                fontSize: "12px", padding: "5px 12px", borderRadius: "20px",
                border: `1px solid ${active ? "#9CA3AF" : "#1F2937"}`,
                background: active ? "#1F2937" : "transparent",
                color: active ? "#D1D5DB" : "#4B5563",
                cursor: "pointer",
              }}>{u === "All" ? "Alle User" : u}</button>
            );
          })}
        </div>

        {/* List */}
        {loading ? (
          <div style={{ textAlign: "center", color: "#4B5563", padding: "40px" }}>Laden…</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", color: "#374151", padding: "50px 20px" }}>
            <div style={{ fontSize: "32px", marginBottom: "8px" }}>⊘</div>
            <div style={{ fontSize: "14px" }}>Noch keine Einträge.</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {filtered.map(a => (
              <AnimeCard key={a.id} anime={a} onDelete={handleDelete} onStatusChange={handleStatusChange} />
            ))}
          </div>
        )}

        <div style={{ textAlign: "center", fontSize: "11px", color: "#1F2937", marginTop: "32px" }}>
          Daten werden für alle Nutzer dieses Artifacts geteilt
        </div>
      </div>
    </div>
  );
}
