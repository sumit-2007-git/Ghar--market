import { useState, useEffect, useRef } from "react";
import {
  DB, CITIES, PROPERTY_TYPES, formatPrice, generateId, timeAgo, Icon, useAuth,
} from "./App.jsx";

/* ════════════════════════════════════════════════════════════════════════
   SHARED STORAGE HELPERS (localStorage, same pattern as the rest of the app)
   ════════════════════════════════════════════════════════════════════════ */
const WISHLIST_KEY = "gm_wishlist";
const COMPARE_KEY = "gm_compare";
const BOOKINGS_KEY = "gm_bookings";

function readArr(key) {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
}
function writeArr(key, val, eventName) {
  localStorage.setItem(key, JSON.stringify(val));
  window.dispatchEvent(new Event(eventName));
}

export function getWishlist() { return readArr(WISHLIST_KEY); }
export function toggleWishlistItem(id) {
  const list = getWishlist();
  const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
  writeArr(WISHLIST_KEY, next, "gm_wishlist_updated");
  return next;
}
export function useWishlistList() {
  const [list, setList] = useState(getWishlist);
  useEffect(() => {
    const h = () => setList(getWishlist());
    window.addEventListener("gm_wishlist_updated", h);
    return () => window.removeEventListener("gm_wishlist_updated", h);
  }, []);
  return list;
}

export function getCompareList() { return readArr(COMPARE_KEY); }
export function toggleCompareItem(id, showToast) {
  const list = getCompareList();
  let next;
  if (list.includes(id)) {
    next = list.filter(x => x !== id);
  } else {
    if (list.length >= 4) {
      showToast?.("Aap maximum 4 properties compare kar sakte hain", "error");
      return list;
    }
    next = [...list, id];
  }
  writeArr(COMPARE_KEY, next, "gm_compare_updated");
  return next;
}
export function clearCompareList() { writeArr(COMPARE_KEY, [], "gm_compare_updated"); }
export function useCompareList() {
  const [list, setList] = useState(getCompareList);
  useEffect(() => {
    const h = () => setList(getCompareList());
    window.addEventListener("gm_compare_updated", h);
    return () => window.removeEventListener("gm_compare_updated", h);
  }, []);
  return list;
}

export function getBookings() { return readArr(BOOKINGS_KEY); }
export function saveBookings(list) { writeArr(BOOKINGS_KEY, list, "gm_bookings_updated"); }
export function useBookingsList() {
  const [list, setList] = useState(getBookings);
  useEffect(() => {
    const h = () => setList(getBookings());
    window.addEventListener("gm_bookings_updated", h);
    return () => window.removeEventListener("gm_bookings_updated", h);
  }, []);
  return list;
}
export function addBooking(booking) {
  const next = [...getBookings(), booking];
  saveBookings(next);
  return next;
}
export function updateBookingStatus(id, status) {
  const next = getBookings().map(b => (b.id === id ? { ...b, status } : b));
  saveBookings(next);
  return next;
}

/* ════════════════════════════════════════════════════════════════════════
   EMI MATH
   ════════════════════════════════════════════════════════════════════════ */
export function calcEMI(principal, annualRatePct, years) {
  const r = annualRatePct / 12 / 100;
  const n = years * 12;
  if (principal <= 0 || n <= 0) return { emi: 0, totalPayment: 0, totalInterest: 0 };
  if (r === 0) return { emi: principal / n, totalPayment: principal, totalInterest: 0 };
  const factor = Math.pow(1 + r, n);
  const emi = (principal * r * factor) / (factor - 1);
  const totalPayment = emi * n;
  const totalInterest = totalPayment - principal;
  return { emi, totalPayment, totalInterest };
}

/* ════════════════════════════════════════════════════════════════════════
   EXTRA STYLES (injected alongside the app's main <style> block)
   ════════════════════════════════════════════════════════════════════════ */
export const FeatureStyles = `
  .prop-compare-btn { position: absolute; top: 12px; right: 52px; width: 32px; height: 32px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: none; cursor: pointer; box-shadow: var(--shadow); font-size: 14px; font-weight: 700; color: var(--secondary); transition: all 0.2s; }
  .prop-compare-btn:hover { transform: scale(1.1); }
  .prop-compare-btn.active { color: white; background: var(--secondary); }

  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 500; padding: 20px; }
  .modal-box { background: white; border-radius: 16px; padding: 28px; width: 100%; max-width: 460px; box-shadow: 0 20px 60px rgba(0,0,0,0.25); max-height: 90vh; overflow-y: auto; }

  .compare-bar { position: fixed; bottom: 0; left: 0; right: 0; background: white; border-top: 1px solid var(--border); box-shadow: 0 -4px 20px rgba(0,0,0,0.08); z-index: 150; padding: 12px 20px; }
  .compare-bar-inner { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
  .compare-bar-items { display: flex; gap: 8px; flex-wrap: wrap; }
  .compare-bar-chip { display: flex; align-items: center; gap: 6px; background: var(--bg); border-radius: 20px; padding: 4px 10px 4px 4px; font-size: 12px; max-width: 180px; }
  .compare-bar-chip img { width: 24px; height: 24px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
  .compare-bar-chip span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .compare-bar-chip button { border: none; background: none; cursor: pointer; color: var(--text-muted); font-size: 13px; }

  .ai-chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
`;

/* ════════════════════════════════════════════════════════════════════════
   WISHLIST + COMPARE UI PIECES
   ════════════════════════════════════════════════════════════════════════ */
export function WishlistHeartButton({ propertyId, className = "prop-fav", size = 16 }) {
  const list = useWishlistList();
  const active = list.includes(propertyId);
  return (
    <button
      className={`${className} ${active ? "active" : ""}`}
      onClick={(e) => { e.stopPropagation(); toggleWishlistItem(propertyId); }}
      title={active ? "Wishlist se hatayein" : "Wishlist mein add karein"}
    >
      <Icon name="heart" size={size} />
    </button>
  );
}

export function CompareToggleButton({ propertyId, showToast, inline = false, style }) {
  const list = useCompareList();
  const active = list.includes(propertyId);
  if (inline) {
    return (
      <button
        className={`btn btn-sm ${active ? "btn-primary" : "btn-secondary"}`}
        onClick={() => toggleCompareItem(propertyId, showToast)}
      >
        {active ? "✓ Compare list mein" : "⇄ Compare Karein"}
      </button>
    );
  }
  return (
    <button
      className={`prop-compare-btn ${active ? "active" : ""}`}
      style={style}
      onClick={(e) => { e.stopPropagation(); toggleCompareItem(propertyId, showToast); }}
      title={active ? "Compare list se hatayein" : "Compare mein add karein"}
    >
      {active ? "✓" : "⇄"}
    </button>
  );
}

export function CompareBar({ setPage, showToast }) {
  const list = useCompareList();
  if (list.length === 0) return null;
  const props = DB.getProperties().filter(p => list.includes(p.id));
  return (
    <div className="compare-bar">
      <div className="compare-bar-inner">
        <div className="compare-bar-items">
          {props.map(p => (
            <div key={p.id} className="compare-bar-chip">
              <img src={p.photos?.[0]} alt="" />
              <span>{p.title}</span>
              <button onClick={() => toggleCompareItem(p.id, showToast)}>✕</button>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => clearCompareList()}>Clear</button>
          <button className="btn btn-primary btn-sm" onClick={() => setPage("compare")} disabled={list.length < 2}>
            Compare Karein ({list.length}) →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   1. AI PROPERTY ASSISTANT
   ════════════════════════════════════════════════════════════════════════ */
const QUICK_SUGGESTIONS = [
  "₹50 lakh ke andar Ahmedabad me 2BHK chahiye",
  "Mumbai mein 3 BHK apartment 2 crore tak",
  "Pune mein affordable 1 BHK",
  "Bengaluru mein villa 3 crore ke andar",
];

function parsePropertyQuery(text) {
  const lower = text.toLowerCase();
  const filters = {};

  const croreMatch = lower.match(/(\d+(?:\.\d+)?)\s*(crore|cr)\b/);
  const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|\bl\b)/);
  let budget = null;
  if (croreMatch) budget = parseFloat(croreMatch[1]) * 10000000;
  else if (lakhMatch) budget = parseFloat(lakhMatch[1]) * 100000;

  if (budget) {
    if (/above|zyada|se upar|se jyada|minimum|se jaada/.test(lower)) filters.minPrice = budget;
    else filters.maxPrice = budget;
  }

  const bhkMatch = lower.match(/(\d+)\s*bhk/);
  if (bhkMatch) filters.bedrooms = Number(bhkMatch[1]);

  const city = CITIES.find(c => lower.includes(c.toLowerCase()));
  if (city) filters.city = city;

  const type = PROPERTY_TYPES.find(t => lower.includes(t));
  if (type) filters.type = type;

  return filters;
}

function matchProperties(filters) {
  return DB.getProperties().filter(p => {
    if (filters.city && p.city !== filters.city) return false;
    if (filters.type && p.type !== filters.type) return false;
    if (filters.bedrooms != null && p.bedrooms !== filters.bedrooms) return false;
    if (filters.maxPrice && p.price > filters.maxPrice) return false;
    if (filters.minPrice && p.price < filters.minPrice) return false;
    return true;
  });
}

export function AIAssistantPage({ setPage, setSelectedProp }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: "m0",
      role: "assistant",
      text: `Namaste${user ? " " + user.name : ""}! Main aapka AI Property Assistant hoon 🤖\nMujhe apni budget, city aur BHK batayein — jaise "₹50 lakh ke andar Ahmedabad me 2BHK chahiye" — main sahi properties dhoondh dunga, EMI ke saath.`,
    },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef();

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSend = (text) => {
    const q = (text ?? input).trim();
    if (!q) return;
    const userMsg = { id: generateId(), role: "user", text: q };
    const filters = parsePropertyQuery(q);
    const results = matchProperties(filters);

    const parts = [];
    if (filters.city) parts.push(filters.city);
    if (filters.bedrooms != null) parts.push(`${filters.bedrooms} BHK`);
    if (filters.type) parts.push(filters.type);
    if (filters.maxPrice) parts.push(`${formatPrice(filters.maxPrice)} ke andar`);
    if (filters.minPrice) parts.push(`${formatPrice(filters.minPrice)} se upar`);

    let replyText;
    if (results.length === 0) {
      replyText = parts.length
        ? `${parts.join(", ")} — is criteria mein mujhe koi property nahi mili. Budget badha ke ya city change karke try karein.`
        : `Mujhe samajh nahi aaya. Budget, city aur BHK ke saath dobara batayein — jaise "₹80 lakh ke andar Pune mein 3 BHK".`;
    } else {
      replyText = `${parts.length ? parts.join(", ") + " " : ""}ke liye ${results.length} properties mili hain 👇 (EMI 20 saal, 8.5% interest, 80% loan par estimate hai)`;
    }

    const assistantMsg = { id: generateId(), role: "assistant", text: replyText, results: results.slice(0, 6) };
    setMessages(m => [...m, userMsg, assistantMsg]);
    setInput("");
  };

  return (
    <div className="page page-md">
      <h2 className="section-title">🤖 AI Property Assistant</h2>
      <p className="section-sub">Apni zaroorat batayein, hum sahi property dhoondh denge</p>

      <div className="card" style={{ padding: 0, display: "flex", flexDirection: "column", height: "62vh", minHeight: 440 }}>
        <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          {messages.map(m => (
            <div key={m.id} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "88%" }}>
              <div style={{
                background: m.role === "user" ? "var(--primary)" : "var(--bg)",
                color: m.role === "user" ? "white" : "var(--text)",
                padding: "10px 14px", borderRadius: 14, fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-line",
              }}>
                {m.text}
              </div>
              {m.results?.length > 0 && (
                <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
                  {m.results.map(p => {
                    const loan = p.price * 0.8;
                    const { emi } = calcEMI(loan, 8.5, 20);
                    return (
                      <div
                        key={p.id}
                        className="card"
                        style={{ display: "flex", gap: 12, padding: 10, cursor: "pointer" }}
                        onClick={() => { setSelectedProp(p.id); setPage("property-detail"); }}
                      >
                        <img src={p.photos?.[0]} alt="" style={{ width: 72, height: 72, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{p.title}</div>
                          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                            {p.area}, {p.city} · {p.bedrooms > 0 ? `${p.bedrooms} BHK · ` : ""}{p.sqft} sqft
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--primary)", marginTop: 4 }}>
                            {formatPrice(p.price)}
                            <span style={{ fontWeight: 400, color: "var(--text-muted)", marginLeft: 8 }}>
                              ≈ ₹{Math.round(emi).toLocaleString("en-IN")}/mo EMI
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="ai-chip-row" style={{ padding: "10px 16px", borderTop: "1px solid var(--border)" }}>
          {QUICK_SUGGESTIONS.map(s => (
            <button key={s} className="filter-chip" onClick={() => handleSend(s)}>{s}</button>
          ))}
        </div>
        <div style={{ padding: 16, borderTop: "1px solid var(--border)", display: "flex", gap: 10 }}>
          <input
            className="form-input"
            placeholder='Jaise: "₹50 lakh ke andar Ahmedabad me 2BHK chahiye"'
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSend()}
          />
          <button className="btn btn-primary" onClick={() => handleSend()}><Icon name="send" size={16} /></button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   2. INTERACTIVE MAP
   ════════════════════════════════════════════════════════════════════════ */
const CITY_COORDS = {
  Mumbai: { lat: 19.076, lng: 72.877 },
  Delhi: { lat: 28.7041, lng: 77.1025 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Ahmedabad: { lat: 23.0225, lng: 72.5714 },
  Kolkata: { lat: 22.5726, lng: 88.3639 },
  Jaipur: { lat: 26.9124, lng: 75.7873 },
  Surat: { lat: 21.1702, lng: 72.8311 },
};
const MAP_BOUNDS = { latMin: 8, latMax: 35.5, lngMin: 68, lngMax: 92 };

function project(lat, lng, w, h) {
  const x = ((lng - MAP_BOUNDS.lngMin) / (MAP_BOUNDS.lngMax - MAP_BOUNDS.lngMin)) * w;
  const y = ((MAP_BOUNDS.latMax - lat) / (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin)) * h;
  return { x, y };
}
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function MapPage({ setPage, setSelectedProp }) {
  const [activeCity, setActiveCity] = useState(null);
  const [typeFilter, setTypeFilter] = useState("");
  const [nearest, setNearest] = useState(null);
  const [locating, setLocating] = useState(false);

  const props = DB.getProperties().filter(p => !typeFilter || p.type === typeFilter);
  const byCity = {};
  props.forEach(p => { (byCity[p.city] = byCity[p.city] || []).push(p); });

  const W = 380, H = 420;

  const findNearMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let best = null, bestDist = Infinity;
        Object.entries(CITY_COORDS).forEach(([city, c]) => {
          const d = haversine(latitude, longitude, c.lat, c.lng);
          if (d < bestDist) { bestDist = d; best = city; }
        });
        setNearest(best);
        setActiveCity(best);
        setLocating(false);
      },
      () => setLocating(false)
    );
  };

  const shownProps = activeCity ? (byCity[activeCity] || []) : props;

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <h2 className="section-title">🗺️ Interactive Property Map</h2>
      <p className="section-sub">Shahar ke hisaab se properties dekhein, ya apne najdeek ki properties dhundein</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 20, alignItems: "center" }}>
        <button
          className="filter-chip"
          style={{ background: "var(--secondary)", color: "white", borderColor: "var(--secondary)" }}
          onClick={findNearMe}
          disabled={locating}
        >
          📍 {locating ? "Location dhoondh rahe hain..." : "Mere Najdeek Dikhayein"}
        </button>
        {PROPERTY_TYPES.map(t => (
          <button
            key={t}
            className={`filter-chip ${typeFilter === t ? "active" : ""}`}
            style={{ textTransform: "capitalize" }}
            onClick={() => setTypeFilter(typeFilter === t ? "" : t)}
          >
            {t}
          </button>
        ))}
        {activeCity && (
          <button className="btn btn-ghost btn-sm" onClick={() => setActiveCity(null)}>✕ {activeCity} filter hatayein</button>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>
        <div className="card" style={{ padding: 16 }}>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={420} style={{ background: "linear-gradient(135deg,#EAF3FB,#F7F5F2)", borderRadius: 12 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <line key={"v" + i} x1={i * W / 7} y1={0} x2={i * W / 7} y2={H} stroke="#DCE6EF" strokeWidth="1" />
            ))}
            {Array.from({ length: 8 }).map((_, i) => (
              <line key={"h" + i} x1={0} y1={i * H / 7} x2={W} y2={i * H / 7} stroke="#DCE6EF" strokeWidth="1" />
            ))}
            {Object.entries(CITY_COORDS).map(([city, c]) => {
              const { x, y } = project(c.lat, c.lng, W, H);
              const count = (byCity[city] || []).length;
              const isActive = activeCity === city;
              const isNearest = nearest === city;
              const r = 6 + Math.min(count, 6) * 2;
              return (
                <g key={city} onClick={() => setActiveCity(isActive ? null : city)} style={{ cursor: "pointer" }}>
                  {isNearest && <circle cx={x} cy={y} r={r + 8} fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 3" />}
                  <circle cx={x} cy={y} r={r} fill={isActive ? "#C84B31" : count > 0 ? "#C84B31AA" : "#9CA3AF"} stroke="white" strokeWidth="2" />
                  <text x={x} y={y + 3} textAnchor="middle" fontSize="9" fill="white" fontWeight="700">{count || ""}</text>
                  <text x={x} y={y + r + 12} textAnchor="middle" fontSize="10" fill="#2D3A4A" fontWeight={isActive ? 700 : 500}>{city}</text>
                </g>
              );
            })}
          </svg>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 10, textAlign: "center" }}>
            Pin ke number properties ki ginti dikhate hain · Kisi shahar par click karke filter karein
          </p>
        </div>

        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>
            {activeCity ? `${activeCity} mein ${shownProps.length} properties` : `Saari ${shownProps.length} properties`}
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 380, overflowY: "auto" }}>
            {shownProps.length === 0 && <div className="empty-state" style={{ padding: 24 }}>Is filter mein koi property nahi</div>}
            {shownProps.map(p => (
              <div
                key={p.id}
                className="card"
                style={{ display: "flex", gap: 10, padding: 10, cursor: "pointer" }}
                onClick={() => { setSelectedProp(p.id); setPage("property-detail"); }}
              >
                <img src={p.photos?.[0]} alt="" style={{ width: 56, height: 56, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.title}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{p.area}, {p.city}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "var(--primary)" }}>{formatPrice(p.price)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   3. WISHLIST + COMPARE PAGES
   ════════════════════════════════════════════════════════════════════════ */
export function WishlistPage({ setPage, setSelectedProp, showToast }) {
  const wishlist = useWishlistList();
  const props = DB.getProperties().filter(p => wishlist.includes(p.id));

  return (
    <div className="page" style={{ maxWidth: 1200, paddingBottom: 80 }}>
      <h2 className="section-title">❤️ Meri Wishlist</h2>
      <p className="section-sub">{props.length} properties save ki hain</p>
      {props.length === 0 ? (
        <div className="empty-state">
          <div className="icon">❤️</div>
          <h3>Wishlist khaali hai</h3>
          <p style={{ marginBottom: 16 }}>Properties ko heart icon se save karein</p>
          <button className="btn btn-primary" onClick={() => setPage("listings")}>Listings Dekhein</button>
        </div>
      ) : (
        <>
          <div className="prop-grid">
            {props.map(p => (
              <div key={p.id} className="prop-card" onClick={() => { setSelectedProp(p.id); setPage("property-detail"); }}>
                <div className="prop-img">
                  <img src={p.photos?.[0]} alt={p.title} />
                  <span className={`prop-badge ${p.type}`}>{p.type}</span>
                  <WishlistHeartButton propertyId={p.id} />
                  <CompareToggleButton propertyId={p.id} showToast={showToast} style={{ top: 52 }} />
                </div>
                <div className="prop-body">
                  <div className="prop-price">{formatPrice(p.price)}</div>
                  <div className="prop-title">{p.title}</div>
                  <div className="prop-loc"><Icon name="location" size={12} /> {p.area}, {p.city}</div>
                </div>
              </div>
            ))}
          </div>
          <CompareBar setPage={setPage} showToast={showToast} />
        </>
      )}
    </div>
  );
}

export function ComparePage({ setPage, setSelectedProp }) {
  const compareIds = useCompareList();
  const props = DB.getProperties().filter(p => compareIds.includes(p.id));

  if (props.length === 0) {
    return (
      <div className="page" style={{ maxWidth: 900 }}>
        <div className="empty-state">
          <div className="icon">⇄</div>
          <h3>Compare karne ke liye kuch nahi hai</h3>
          <p style={{ marginBottom: 16 }}>Listings mein properties ko "⇄" button se compare list mein add karein (max 4)</p>
          <button className="btn btn-primary" onClick={() => setPage("listings")}>Listings Dekhein</button>
        </div>
      </div>
    );
  }

  const rows = [
    { label: "Photo", render: p => <img src={p.photos?.[0]} alt="" style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 8 }} /> },
    { label: "Price", render: p => <strong style={{ color: "var(--primary)" }}>{formatPrice(p.price)}</strong> },
    { label: "Location", render: p => `${p.area}, ${p.city}` },
    { label: "Type", render: p => <span style={{ textTransform: "capitalize" }}>{p.type}</span> },
    { label: "Bedrooms", render: p => (p.bedrooms > 0 ? `${p.bedrooms} BHK` : "—") },
    { label: "Bathrooms", render: p => p.bathrooms || "—" },
    { label: "Area", render: p => `${p.sqft} sqft` },
    { label: "Amenities", render: p => (p.amenities?.length ? p.amenities.join(", ") : "—") },
    { label: "Listed", render: p => timeAgo(p.listedAt) },
  ];

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <h2 className="section-title">⇄ Property Comparison</h2>
      <p className="section-sub">{props.length} properties compare kiye ja rahe hain</p>
      <div className="table-wrap">
        <table>
          <tbody>
            {rows.map(row => (
              <tr key={row.label}>
                <td style={{ fontWeight: 600, whiteSpace: "nowrap", background: "var(--bg)" }}>{row.label}</td>
                {props.map(p => <td key={p.id}>{row.render(p)}</td>)}
              </tr>
            ))}
            <tr>
              <td style={{ background: "var(--bg)" }} />
              {props.map(p => (
                <td key={p.id}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-primary btn-sm" onClick={() => { setSelectedProp(p.id); setPage("property-detail"); }}>Dekhein</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleCompareItem(p.id)}>Hatayein</button>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   4. EMI CALCULATOR
   ════════════════════════════════════════════════════════════════════════ */
export function EMICalculatorPage({ propId, setPage }) {
  const prefill = propId ? DB.getProperties().find(p => p.id === propId) : null;
  const [price, setPrice] = useState(prefill?.price || 5000000);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);

  const downPayment = Math.round(price * downPct / 100);
  const loanAmount = Math.max(price - downPayment, 0);
  const { emi, totalPayment, totalInterest } = calcEMI(loanAmount, rate, tenure);
  const principalPct = totalPayment > 0 ? Math.round((loanAmount / totalPayment) * 100) : 0;

  return (
    <div className="page page-md">
      <h2 className="section-title">💰 EMI Calculator</h2>
      <p className="section-sub">Apni home loan ki monthly EMI calculate karein</p>

      <div className="card" style={{ padding: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
        <div>
          <div className="form-group">
            <label className="form-label">Property Price: {formatPrice(price)}</label>
            <input type="range" min="500000" max="100000000" step="100000" value={price} onChange={e => setPrice(Number(e.target.value))} style={{ width: "100%" }} />
          </div>
          <div className="form-group">
            <label className="form-label">Down Payment: {downPct}% ({formatPrice(downPayment)})</label>
            <input type="range" min="0" max="80" step="5" value={downPct} onChange={e => setDownPct(Number(e.target.value))} style={{ width: "100%" }} />
          </div>
          <div className="form-group">
            <label className="form-label">Interest Rate: {rate}% per annum</label>
            <input type="range" min="6" max="15" step="0.1" value={rate} onChange={e => setRate(Number(e.target.value))} style={{ width: "100%" }} />
          </div>
          <div className="form-group">
            <label className="form-label">Loan Tenure: {tenure} saal</label>
            <input type="range" min="1" max="30" step="1" value={tenure} onChange={e => setTenure(Number(e.target.value))} style={{ width: "100%" }} />
          </div>
        </div>

        <div>
          <div style={{ background: "var(--primary-light)", borderRadius: 14, padding: 24, textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Monthly EMI</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: "var(--primary)" }}>₹{Math.round(emi).toLocaleString("en-IN")}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "var(--text-muted)" }}>Loan Amount</span><strong>{formatPrice(loanAmount)}</strong></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "var(--text-muted)" }}>Total Interest</span><strong>{formatPrice(totalInterest)}</strong></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "var(--text-muted)" }}>Total Payment</span><strong>{formatPrice(totalPayment)}</strong></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={{ display: "flex", height: 10, borderRadius: 6, overflow: "hidden" }}>
              <div style={{ width: `${principalPct}%`, background: "var(--primary)" }} />
              <div style={{ width: `${100 - principalPct}%`, background: "var(--accent)" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-muted)", marginTop: 6 }}>
              <span>● Principal {principalPct}%</span><span>● Interest {100 - principalPct}%</span>
            </div>
          </div>
        </div>
      </div>
      {prefill && (
        <p style={{ marginTop: 16, fontSize: 13, color: "var(--text-muted)" }}>
          Property: <strong>{prefill.title}</strong>, {prefill.area}, {prefill.city} ·{" "}
          <a onClick={() => setPage("property-detail")} style={{ color: "var(--primary)", cursor: "pointer", fontWeight: 500 }}>Property dekhein</a>
        </p>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════
   5. PROPERTY VISIT BOOKING
   ════════════════════════════════════════════════════════════════════════ */
export function BookingModal({ property, onClose, showToast }) {
  const { user } = useAuth();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const submit = () => {
    if (!date || !time) { showToast?.("Date aur time chunein", "error"); return; }
    addBooking({
      id: generateId(),
      propertyId: property.id,
      propertyTitle: property.title,
      propertyCity: property.city,
      buyerId: user.id,
      buyerName: user.name,
      buyerPhone: user.phone,
      sellerId: property.sellerId,
      sellerName: property.sellerName,
      date, time, notes,
      status: "Pending",
      createdAt: new Date().toISOString(),
    });
    showToast?.("Visit request bhej di gayi! 📅", "success");
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>📅 Visit Schedule Karein</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>{property.title} — {property.area}, {property.city}</p>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={date} min={new Date().toISOString().split("T")[0]} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Time</label>
            <input className="form-input" type="time" value={time} onChange={e => setTime(e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Note (optional)</label>
          <textarea className="form-input form-textarea" rows={3} placeholder="Seller ke liye koi message..." value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
        <button className="btn btn-primary btn-full btn-lg" onClick={submit}>Visit Request Bhejein</button>
      </div>
    </div>
  );
}

const STATUS_FLOW = { Pending: "Confirmed", Confirmed: "Completed" };
const STATUS_COLOR = { Pending: "#D97706", Confirmed: "#2563EB", Completed: "#16A34A", Cancelled: "#DC2626" };

export function VisitBookingsSection() {
  const { user } = useAuth();
  const bookings = useBookingsList();
  const asBuyer = bookings.filter(b => b.buyerId === user?.id);
  const asSeller = bookings.filter(b => b.sellerId === user?.id);

  const advance = (b) => { const next = STATUS_FLOW[b.status]; if (next) updateBookingStatus(b.id, next); };
  const cancel = (b) => updateBookingStatus(b.id, "Cancelled");

  const renderRow = (b, canManage) => (
    <tr key={b.id}>
      <td style={{ fontWeight: 500 }}>{b.propertyTitle}</td>
      <td>{canManage ? b.buyerName : b.sellerName}</td>
      <td>{b.date} · {b.time}</td>
      <td><span className="status-badge" style={{ background: `${STATUS_COLOR[b.status]}22`, color: STATUS_COLOR[b.status] }}>{b.status}</span></td>
      <td>
        {canManage && b.status !== "Completed" && b.status !== "Cancelled" && (
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-success btn-sm" onClick={() => advance(b)}>
              {b.status === "Pending" ? "Confirm" : "Complete"}
            </button>
            <button className="btn btn-danger btn-sm" onClick={() => cancel(b)}>Cancel</button>
          </div>
        )}
      </td>
    </tr>
  );

  return (
    <div>
      <h3 style={{ fontSize: 16, fontWeight: 600, margin: "20px 0 10px" }}>📅 Mere Visit Requests (Buyer)</h3>
      {asBuyer.length === 0 ? (
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Koi visit request nahi</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Property</th><th>Seller</th><th>Date & Time</th><th>Status</th><th></th></tr></thead>
            <tbody>{asBuyer.map(b => renderRow(b, false))}</tbody>
          </table>
        </div>
      )}

      <h3 style={{ fontSize: 16, fontWeight: 600, margin: "28px 0 10px" }}>🏠 Mujhse Visit Requests (Seller)</h3>
      {asSeller.length === 0 ? (
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>Koi visit request nahi aayi</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Property</th><th>Buyer</th><th>Date & Time</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{asSeller.map(b => renderRow(b, true))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
