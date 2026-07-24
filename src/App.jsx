import { useState, useEffect, useRef, createContext, useContext } from "react";

// ─── AUTH CONTEXT ───────────────────────────────────────────────────────────
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

// ─── MOCK DATABASE (localStorage) ───────────────────────────────────────────
const DB = {
  getUsers: () => JSON.parse(localStorage.getItem("gm_users") || "[]"),
  saveUsers: (u) => localStorage.setItem("gm_users", JSON.stringify(u)),
  getProperties: () => JSON.parse(localStorage.getItem("gm_props") || JSON.stringify(SEED_PROPERTIES)),
  saveProperties: (p) => localStorage.setItem("gm_props", JSON.stringify(p)),
  getChats: () => JSON.parse(localStorage.getItem("gm_chats") || "[]"),
  saveChats: (c) => localStorage.setItem("gm_chats", JSON.stringify(c)),
  getToken: () => localStorage.getItem("gm_token"),
  setToken: (t) => localStorage.setItem("gm_token", t),
  clearToken: () => localStorage.removeItem("gm_token"),
  getCurrentUser: () => JSON.parse(localStorage.getItem("gm_current_user") || "null"),
  setCurrentUser: (u) => localStorage.setItem("gm_current_user", JSON.stringify(u)),
  clearCurrentUser: () => localStorage.removeItem("gm_current_user"),
};

// ─── SEED PROPERTIES ─────────────────────────────────────────────────────────
const SEED_PROPERTIES = [
  { id: "p1", title: "3 BHK Premium Flat", city: "Mumbai", area: "Bandra West", price: 18500000, type: "apartment", bedrooms: 3, bathrooms: 2, sqft: 1450, description: "Luxurious sea-facing flat with modular kitchen and premium fittings. 24/7 security, gym, and swimming pool.", photos: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80"], sellerId: "u1", sellerName: "Rajesh Sharma", sellerPhone: "+91 98765 43210", status: "available", amenities: ["Gym", "Pool", "Parking", "Security"], listedAt: "2024-01-15" },
  { id: "p2", title: "2 BHK Modern Apartment", city: "Delhi", area: "Dwarka Sector 12", price: 8200000, type: "apartment", bedrooms: 2, bathrooms: 2, sqft: 1050, description: "Well-maintained apartment in a gated society with power backup and reserved parking.", photos: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80"], sellerId: "u2", sellerName: "Priya Singh", sellerPhone: "+91 91234 56789", status: "available", amenities: ["Power Backup", "Parking", "Security", "Lift"], listedAt: "2024-01-20" },
  { id: "p3", title: "Independent Villa", city: "Bengaluru", area: "Whitefield", price: 32000000, type: "villa", bedrooms: 4, bathrooms: 3, sqft: 2800, description: "Spacious independent villa with private garden, smart home system and solar panels.", photos: ["https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600&q=80"], sellerId: "u1", sellerName: "Rajesh Sharma", sellerPhone: "+91 98765 43210", status: "available", amenities: ["Garden", "Smart Home", "Solar", "Garage"], listedAt: "2024-02-01" },
  { id: "p4", title: "Affordable 1 BHK", city: "Pune", area: "Hadapsar", price: 3500000, type: "apartment", bedrooms: 1, bathrooms: 1, sqft: 650, description: "Compact and affordable flat perfect for young professionals. Close to IT hub.", photos: ["https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&q=80"], sellerId: "u3", sellerName: "Amit Patil", sellerPhone: "+91 99887 76655", status: "available", amenities: ["Parking", "Security", "Lift"], listedAt: "2024-02-10" },
  { id: "p5", title: "Penthouse Suite", city: "Hyderabad", area: "Jubilee Hills", price: 55000000, type: "penthouse", bedrooms: 5, bathrooms: 4, sqft: 4200, description: "Ultra-luxury penthouse with panoramic city views, private terrace, home theater and jacuzzi.", photos: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80"], sellerId: "u2", sellerName: "Priya Singh", sellerPhone: "+91 91234 56789", status: "available", amenities: ["Terrace", "Jacuzzi", "Home Theater", "Private Elevator"], listedAt: "2024-02-15" },
  { id: "p6", title: "Plot for Construction", city: "Chennai", area: "OMR", price: 6800000, type: "plot", bedrooms: 0, bathrooms: 0, sqft: 2400, description: "Residential plot with clear title in a developing area. CMDA approved. Excellent investment opportunity.", photos: ["https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=600&q=80"], sellerId: "u3", sellerName: "Amit Patil", sellerPhone: "+91 99887 76655", status: "available", amenities: ["CMDA Approved", "Corner Plot", "Wide Road"], listedAt: "2024-02-20" },
];

const CITIES = ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Ahmedabad", "Kolkata", "Jaipur", "Surat"];
const PROPERTY_TYPES = ["apartment", "villa", "penthouse", "plot", "commercial"];

// ─── UTILITIES ───────────────────────────────────────────────────────────────
const formatPrice = (p) => {
  if (p >= 10000000) return `₹${(p / 10000000).toFixed(2)} Cr`;
  if (p >= 100000) return `₹${(p / 100000).toFixed(1)} L`;
  return `₹${p.toLocaleString("en-IN")}`;
};
const generateId = () => Math.random().toString(36).substr(2, 9);
const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return `${Math.floor(days / 30)} months ago`;
};

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 18 }) => {
  const icons = {
    home: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    chat: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    phone: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8a19.79 19.79 0 01-3.07-8.68A2 2 0 012 .9h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>,
    location: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
    bed: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9V3h20v6M2 9h20M2 9v12M22 9v12M2 21h20M7 9v12M17 9v12"/></svg>,
    bath: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l2 2M9 6a3 3 0 016 0c0 1-1 2-2 3s-2 1-2 3H7c0-2-1-2-2-3a3 3 0 010-6V3"/><rect x="2" y="11" width="20" height="4" rx="2"/><path d="M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4"/></svg>,
    area: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/></svg>,
    heart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
    upload: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>,
    hammer: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15.5 5.5l-9.9 9.9a2.12 2.12 0 003 3L18 8.5M9 3l3 3M19 9l3-3-3-3-3 3"/></svg>,
    send: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    back: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
    workers: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  };
  return icons[name] || null;
};

// ─── STYLES ──────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Inter:wght@400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --primary: #C84B31;
    --primary-dark: #A83820;
    --primary-light: #FDECEA;
    --secondary: #2D3A4A;
    --accent: #F5A623;
    --success: #27AE60;
    --bg: #F7F5F2;
    --card: #FFFFFF;
    --text: #1A1A2E;
    --text-muted: #6B7280;
    --border: #E5E0D8;
    --shadow: 0 2px 12px rgba(0,0,0,0.08);
    --radius: 12px;
    --radius-lg: 20px;
  }
  body { font-family: 'Inter', sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; }
  h1,h2,h3,h4 { font-family: 'Sora', sans-serif; }

  /* Layout */
  .app { display: flex; flex-direction: column; min-height: 100vh; }
  .navbar { background: var(--card); border-bottom: 1px solid var(--border); position: sticky; top: 0; z-index: 100; }
  .nav-inner { max-width: 1200px; margin: 0 auto; padding: 0 20px; height: 64px; display: flex; align-items: center; gap: 16px; }
  .logo { font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: var(--primary); cursor: pointer; display: flex; align-items: center; gap: 8px; text-decoration: none; }
  .logo span { color: var(--secondary); }
  .nav-spacer { flex: 1; }
  .nav-links { display: flex; align-items: center; gap: 8px; }
  .btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; border: none; transition: all 0.2s; font-family: inherit; }
  .btn-primary { background: var(--primary); color: white; }
  .btn-primary:hover { background: var(--primary-dark); transform: translateY(-1px); }
  .btn-secondary { background: transparent; color: var(--secondary); border: 1px solid var(--border); }
  .btn-secondary:hover { background: var(--bg); }
  .btn-ghost { background: transparent; color: var(--text-muted); }
  .btn-ghost:hover { background: var(--bg); color: var(--text); }
  .btn-success { background: var(--success); color: white; }
  .btn-accent { background: var(--accent); color: white; }
  .btn-sm { padding: 6px 12px; font-size: 13px; }
  .btn-lg { padding: 12px 28px; font-size: 15px; border-radius: 10px; }
  .btn-full { width: 100%; justify-content: center; }
  .btn-danger { background: #EF4444; color: white; }
  .btn:disabled { opacity: 0.6; cursor: not-allowed; }

  /* Page container */
  .page { max-width: 1200px; margin: 0 auto; padding: 32px 20px; }
  .page-sm { max-width: 480px; }
  .page-md { max-width: 800px; }

  /* Cards */
  .card { background: var(--card); border-radius: var(--radius); border: 1px solid var(--border); box-shadow: var(--shadow); }
  .card-lg { border-radius: var(--radius-lg); }

  /* Forms */
  .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
  .form-label { font-size: 13px; font-weight: 500; color: var(--text); }
  .form-input { padding: 10px 14px; border: 1px solid var(--border); border-radius: 8px; font-size: 14px; font-family: inherit; background: white; color: var(--text); transition: border 0.2s; outline: none; }
  .form-input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(200,75,49,0.12); }
  .form-textarea { resize: vertical; min-height: 100px; }
  .form-select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 12px center; padding-right: 36px; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .form-error { font-size: 12px; color: var(--primary); margin-top: 4px; }
  .form-hint { font-size: 12px; color: var(--text-muted); margin-top: 4px; }

  /* Auth pages */
  .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #FDF6F0 0%, #F7F0E8 100%); padding: 20px; }
  .auth-card { background: white; border-radius: var(--radius-lg); padding: 40px; width: 100%; max-width: 440px; box-shadow: 0 8px 40px rgba(0,0,0,0.1); }
  .auth-logo { text-align: center; margin-bottom: 28px; }
  .auth-title { font-size: 24px; font-weight: 700; margin-bottom: 6px; }
  .auth-subtitle { color: var(--text-muted); font-size: 14px; margin-bottom: 28px; text-align: center; }
  .auth-footer { text-align: center; margin-top: 20px; font-size: 14px; color: var(--text-muted); }
  .auth-footer a { color: var(--primary); cursor: pointer; font-weight: 500; }
  .role-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
  .role-card { border: 2px solid var(--border); border-radius: 10px; padding: 12px; cursor: pointer; text-align: center; transition: all 0.2s; }
  .role-card:hover { border-color: var(--primary); background: var(--primary-light); }
  .role-card.selected { border-color: var(--primary); background: var(--primary-light); }
  .role-card .role-icon { font-size: 24px; margin-bottom: 4px; }
  .role-card .role-name { font-size: 13px; font-weight: 600; color: var(--secondary); }
  .role-card .role-desc { font-size: 11px; color: var(--text-muted); }
  .divider { display: flex; align-items: center; gap: 12px; margin: 16px 0; color: var(--text-muted); font-size: 13px; }
  .divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }

  /* Hero */
  .hero { background: linear-gradient(135deg, var(--secondary) 0%, #1a2535 100%); color: white; padding: 80px 20px; text-align: center; }
  .hero h1 { font-size: 48px; font-weight: 700; margin-bottom: 16px; line-height: 1.2; }
  .hero h1 span { color: var(--accent); }
  .hero p { font-size: 18px; opacity: 0.85; max-width: 540px; margin: 0 auto 36px; }
  .hero-search { background: white; border-radius: 14px; padding: 8px; display: flex; gap: 8px; max-width: 700px; margin: 0 auto; box-shadow: 0 12px 40px rgba(0,0,0,0.2); }
  .hero-search .form-input { border: none; flex: 1; font-size: 15px; }
  .hero-search .form-input:focus { box-shadow: none; }
  .hero-search select { border: none; background: var(--bg); border-radius: 8px; padding: 10px 14px; font-family: inherit; font-size: 14px; color: var(--text); cursor: pointer; outline: none; }
  .stats-bar { background: white; border-top: 1px solid var(--border); }
  .stats-inner { max-width: 1200px; margin: 0 auto; padding: 20px; display: flex; justify-content: center; gap: 60px; }
  .stat-item { text-align: center; }
  .stat-num { font-size: 28px; font-weight: 700; color: var(--primary); font-family: 'Sora', sans-serif; }
  .stat-label { font-size: 13px; color: var(--text-muted); }

  /* Property grid */
  .section-title { font-size: 24px; font-weight: 700; margin-bottom: 8px; }
  .section-sub { color: var(--text-muted); font-size: 15px; margin-bottom: 28px; }
  .filter-bar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; align-items: center; }
  .filter-chip { padding: 6px 14px; border-radius: 20px; border: 1px solid var(--border); font-size: 13px; cursor: pointer; background: white; transition: all 0.2s; font-family: inherit; }
  .filter-chip:hover, .filter-chip.active { background: var(--primary); color: white; border-color: var(--primary); }
  .prop-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; }
  .prop-card { border-radius: var(--radius-lg); overflow: hidden; cursor: pointer; transition: all 0.3s; background: white; border: 1px solid var(--border); }
  .prop-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.12); }
  .prop-img { position: relative; height: 200px; overflow: hidden; }
  .prop-img img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
  .prop-card:hover .prop-img img { transform: scale(1.05); }
  .prop-badge { position: absolute; top: 12px; left: 12px; background: var(--primary); color: white; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; text-transform: capitalize; }
  .prop-badge.plot { background: var(--success); }
  .prop-badge.villa { background: #7C3AED; }
  .prop-badge.penthouse { background: var(--accent); color: var(--secondary); }
  .prop-fav { position: absolute; top: 12px; right: 12px; width: 32px; height: 32px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: none; cursor: pointer; box-shadow: var(--shadow); transition: all 0.2s; }
  .prop-fav:hover { transform: scale(1.1); color: var(--primary); }
  .prop-fav.active { color: var(--primary); }
  .prop-body { padding: 16px; }
  .prop-price { font-size: 20px; font-weight: 700; color: var(--primary); font-family: 'Sora', sans-serif; }
  .prop-title { font-size: 15px; font-weight: 600; margin: 4px 0; color: var(--text); }
  .prop-loc { display: flex; align-items: center; gap: 4px; font-size: 13px; color: var(--text-muted); margin-bottom: 12px; }
  .prop-specs { display: flex; gap: 16px; padding-top: 12px; border-top: 1px solid var(--border); }
  .prop-spec { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--text-muted); }
  .prop-spec svg { color: var(--primary); opacity: 0.7; }

  /* Property detail */
  .detail-hero { position: relative; height: 400px; border-radius: var(--radius-lg); overflow: hidden; margin-bottom: 28px; }
  .detail-hero img { width: 100%; height: 100%; object-fit: cover; }
  .detail-overlay { position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(transparent, rgba(0,0,0,0.7)); padding: 32px 28px 24px; color: white; }
  .detail-grid { display: grid; grid-template-columns: 1fr 340px; gap: 28px; }
  .detail-section { margin-bottom: 24px; }
  .detail-section h3 { font-size: 18px; font-weight: 600; margin-bottom: 12px; }
  .amenity-grid { display: flex; flex-wrap: wrap; gap: 8px; }
  .amenity-tag { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 6px 14px; font-size: 13px; display: flex; align-items: center; gap: 6px; }
  .amenity-tag svg { color: var(--success); }
  .contact-card { background: white; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 24px; position: sticky; top: 80px; }
  .contact-avatar { width: 56px; height: 56px; border-radius: 50%; background: var(--primary-light); display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 700; color: var(--primary); margin-bottom: 12px; }
  .info-row { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; }
  .info-chip { background: var(--bg); border-radius: 8px; padding: 8px 14px; font-size: 13px; display: flex; align-items: center; gap: 6px; }

  /* Add property */
  .upload-zone { border: 2px dashed var(--border); border-radius: var(--radius); padding: 32px; text-align: center; cursor: pointer; transition: all 0.2s; }
  .upload-zone:hover, .upload-zone.drag-over { border-color: var(--primary); background: var(--primary-light); }
  .upload-previews { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 12px; margin-top: 16px; }
  .upload-preview { position: relative; height: 100px; border-radius: 8px; overflow: hidden; }
  .upload-preview img { width: 100%; height: 100%; object-fit: cover; }
  .upload-preview .remove { position: absolute; top: 4px; right: 4px; background: rgba(0,0,0,0.6); color: white; border: none; border-radius: 50%; width: 22px; height: 22px; font-size: 14px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .step-indicator { display: flex; gap: 8px; margin-bottom: 28px; }
  .step { display: flex; align-items: center; gap: 8px; }
  .step-num { width: 28px; height: 28px; border-radius: 50%; background: var(--border); color: var(--text-muted); font-size: 12px; font-weight: 600; display: flex; align-items: center; justify-content: center; }
  .step.active .step-num { background: var(--primary); color: white; }
  .step.done .step-num { background: var(--success); color: white; }
  .step-label { font-size: 13px; color: var(--text-muted); }
  .step.active .step-label { color: var(--text); font-weight: 500; }
  .step-line { flex: 1; height: 1px; background: var(--border); }

  /* Chat */
  .chat-layout { display: grid; grid-template-columns: 300px 1fr; gap: 0; height: calc(100vh - 100px); background: white; border-radius: var(--radius-lg); border: 1px solid var(--border); overflow: hidden; }
  .chat-sidebar { border-right: 1px solid var(--border); display: flex; flex-direction: column; }
  .chat-sidebar-header { padding: 16px; border-bottom: 1px solid var(--border); font-weight: 600; font-size: 16px; }
  .chat-list { flex: 1; overflow-y: auto; }
  .chat-item { padding: 14px 16px; cursor: pointer; border-bottom: 1px solid var(--border); transition: background 0.15s; display: flex; align-items: center; gap: 12px; }
  .chat-item:hover, .chat-item.active { background: var(--bg); }
  .chat-avatar { width: 40px; height: 40px; border-radius: 50%; background: var(--primary-light); color: var(--primary); font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 15px; flex-shrink: 0; }
  .chat-info { flex: 1; min-width: 0; }
  .chat-name { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chat-preview { font-size: 12px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chat-main { display: flex; flex-direction: column; }
  .chat-header { padding: 14px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; }
  .chat-messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
  .msg { max-width: 68%; }
  .msg-me { align-self: flex-end; }
  .msg-them { align-self: flex-start; }
  .msg-bubble { padding: 10px 14px; border-radius: 14px; font-size: 14px; line-height: 1.5; }
  .msg-me .msg-bubble { background: var(--primary); color: white; border-bottom-right-radius: 4px; }
  .msg-them .msg-bubble { background: var(--bg); color: var(--text); border-bottom-left-radius: 4px; }
  .msg-time { font-size: 11px; color: var(--text-muted); margin-top: 4px; padding: 0 4px; }
  .msg-me .msg-time { text-align: right; }
  .chat-input-area { padding: 14px 20px; border-top: 1px solid var(--border); display: flex; gap: 10px; align-items: center; }
  .chat-input-area .form-input { flex: 1; }
  .empty-chat { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--text-muted); gap: 10px; }

  /* Dashboard */
  .dash-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; margin-bottom: 32px; }
  .dash-stat { background: white; border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; }
  .dash-stat .label { font-size: 13px; color: var(--text-muted); margin-bottom: 8px; }
  .dash-stat .value { font-size: 32px; font-weight: 700; font-family: 'Sora', sans-serif; color: var(--primary); }
  .dash-stat .change { font-size: 12px; color: var(--success); margin-top: 4px; }
  .table-wrap { background: white; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
  .table-wrap table { width: 100%; border-collapse: collapse; }
  .table-wrap th { background: var(--bg); padding: 12px 16px; font-size: 12px; font-weight: 600; color: var(--text-muted); text-align: left; border-bottom: 1px solid var(--border); text-transform: uppercase; letter-spacing: 0.04em; }
  .table-wrap td { padding: 14px 16px; font-size: 14px; border-bottom: 1px solid var(--border); }
  .table-wrap tr:last-child td { border-bottom: none; }
  .status-badge { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; }
  .status-available { background: #D1FAE5; color: #065F46; }
  .status-sold { background: #FEE2E2; color: #991B1B; }
  .status-pending { background: #FEF3C7; color: #92400E; }

  /* Services (builder/labor) */
  .service-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
  .service-card { background: white; border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 24px; transition: all 0.2s; }
  .service-card:hover { transform: translateY(-3px); box-shadow: var(--shadow); }
  .service-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 14px; }
  .service-icon.builder { background: #EDE9FE; color: #7C3AED; }
  .service-icon.labor { background: #FEF3C7; color: #D97706; }
  .service-rating { display: flex; align-items: center; gap: 4px; font-size: 13px; color: var(--accent); margin: 8px 0; }
  .service-tags { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; }
  .service-tag { background: var(--bg); border-radius: 6px; padding: 3px 10px; font-size: 12px; color: var(--text-muted); }

  /* Tabs */
  .tabs { display: flex; gap: 4px; border-bottom: 2px solid var(--border); margin-bottom: 24px; }
  .tab { padding: 10px 18px; font-size: 14px; font-weight: 500; cursor: pointer; border: none; background: none; color: var(--text-muted); border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all 0.2s; font-family: inherit; }
  .tab:hover { color: var(--text); }
  .tab.active { color: var(--primary); border-bottom-color: var(--primary); }

  /* Toast */
  .toast-container { position: fixed; top: 80px; right: 20px; z-index: 999; display: flex; flex-direction: column; gap: 8px; }
  .toast { background: var(--secondary); color: white; padding: 12px 18px; border-radius: 10px; font-size: 14px; display: flex; align-items: center; gap: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.15); animation: slideIn 0.3s ease; }
  .toast.success { background: var(--success); }
  .toast.error { background: var(--primary); }
  @keyframes slideIn { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }

  /* Misc */
  .tag { display: inline-block; background: var(--primary-light); color: var(--primary); padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; }
  .alert { padding: 12px 16px; border-radius: 8px; font-size: 14px; margin-bottom: 16px; }
  .alert-info { background: #EEF2FF; color: #3730A3; border: 1px solid #C7D2FE; }
  .empty-state { text-align: center; padding: 60px 20px; color: var(--text-muted); }
  .empty-state .icon { font-size: 48px; margin-bottom: 12px; }
  .empty-state h3 { font-size: 18px; font-weight: 600; color: var(--text); margin-bottom: 8px; }
  .separator { height: 1px; background: var(--border); margin: 20px 0; }
  .avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--primary); color: white; font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 14px; }
  a { text-decoration: none; color: inherit; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
  input[type="file"] { display: none; }
  .badge-count { background: var(--primary); color: white; border-radius: 10px; padding: 1px 7px; font-size: 11px; font-weight: 700; }
`;

// ─── TOAST COMPONENT ─────────────────────────────────────────────────────────
function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <Icon name={t.type === "success" ? "check" : t.type === "error" ? "back" : "check"} size={16} />
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
function LoginPage({ onSwitchToRegister }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    setTimeout(() => {
      const users = DB.getUsers();
      const user = users.find(u => u.email === form.email && u.password === form.password);
      if (user) {
        login(user);
      } else {
        setError("Galat email ya password. Phir try karein.");
      }
      setLoading(false);
    }, 600);
  };

  const demoLogin = (role) => {
    const demos = {
      seller: { id: "u1", name: "Rajesh Sharma", email: "rajesh@demo.com", phone: "+91 98765 43210", role: "seller", city: "Mumbai" },
      buyer: { id: "u2", name: "Priya Singh", email: "priya@demo.com", phone: "+91 91234 56789", role: "buyer", city: "Delhi" },
      builder: { id: "u4", name: "Suresh Builders", email: "suresh@demo.com", phone: "+91 98001 23456", role: "builder", city: "Bengaluru", company: "Suresh Constructions" },
      labor: { id: "u5", name: "Ramu Mistri", email: "ramu@demo.com", phone: "+91 97654 32100", role: "labor", city: "Hyderabad", skills: ["Mason", "Painter"] },
    };
    login(demos[role]);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo" style={{ justifyContent: "center", fontSize: 28 }}>
            🏠 Ghar<span>Market</span>
          </div>
        </div>
        <h2 className="auth-title" style={{ textAlign: "center" }}>Wapas aao!</h2>
        <p className="auth-subtitle">Apne account mein login karein</p>

        {error && <div className="alert" style={{ background: "#FEE2E2", color: "#991B1B", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" placeholder="aapka@email.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
            {loading ? "Login ho raha hai..." : "Login karein"}
          </button>
        </form>

        <div className="divider">ya demo account se try karein</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {[
            { role: "seller", icon: "🏘️", label: "Seller" },
            { role: "buyer", icon: "🔍", label: "Buyer" },
            { role: "builder", icon: "🏗️", label: "Builder" },
            { role: "labor", icon: "🔨", label: "Labor" },
          ].map(d => (
            <button key={d.role} className="btn btn-secondary" onClick={() => demoLogin(d.role)} style={{ justifyContent: "center", gap: 6 }}>
              <span>{d.icon}</span> {d.label}
            </button>
          ))}
        </div>

        <div className="auth-footer">
          Account nahi hai? <a onClick={onSwitchToRegister}>Register karein</a>
        </div>
      </div>
    </div>
  );
}

function RegisterPage({ onSwitchToLogin }) {
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "", password: "", confirm: "", company: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const roles = [
    { id: "buyer", icon: "🔍", name: "Buyer", desc: "Ghar kharidna hai" },
    { id: "seller", icon: "🏘️", name: "Seller", desc: "Ghar bechna hai" },
    { id: "builder", icon: "🏗️", name: "Builder", desc: "Ghar banana hai" },
    { id: "labor", icon: "🔨", name: "Majdoor / Labor", desc: "Kaam dhundhna hai" },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError("Passwords match nahi kar rahe"); return; }
    if (form.password.length < 6) { setError("Password kam se kam 6 characters ka hona chahiye"); return; }
    setLoading(true);
    setTimeout(() => {
      const users = DB.getUsers();
      if (users.find(u => u.email === form.email)) { setError("Yeh email pehle se register hai"); setLoading(false); return; }
      const newUser = { id: generateId(), name: form.name, email: form.email, phone: form.phone, city: form.city, password: form.password, role, company: form.company, joinedAt: new Date().toISOString(), verified: false };
      DB.saveUsers([...users, newUser]);
      login(newUser);
      setLoading(false);
    }, 800);
  };

  if (step === 1) return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo"><div className="logo" style={{ justifyContent: "center", fontSize: 28 }}>🏠 Ghar<span>Market</span></div></div>
        <h2 className="auth-title" style={{ textAlign: "center" }}>Account banayein</h2>
        <p className="auth-subtitle">Aap kya karna chahte ho?</p>
        <div className="role-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          {roles.map(r => (
            <div key={r.id} className={`role-card ${role === r.id ? "selected" : ""}`} onClick={() => setRole(r.id)}>
              <div className="role-icon">{r.icon}</div>
              <div className="role-name">{r.name}</div>
              <div className="role-desc">{r.desc}</div>
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-full btn-lg" onClick={() => role && setStep(2)} disabled={!role}>Aage badhe →</button>
        <div className="auth-footer">Pehle se account hai? <a onClick={onSwitchToLogin}>Login karein</a></div>
      </div>
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-card">
        <button className="btn btn-ghost btn-sm" onClick={() => setStep(1)} style={{ marginBottom: 16 }}>← Wapas</button>
        <h2 className="auth-title">Apni details bharein</h2>
        <p className="auth-subtitle" style={{ textAlign: "left", marginBottom: 20 }}>Role: <span className="tag">{roles.find(r => r.id === role)?.name}</span></p>
        {error && <div style={{ background: "#FEE2E2", color: "#991B1B", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 14 }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Poora Naam</label>
              <input className="form-input" placeholder="Aapka naam" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">Phone</label>
              <input className="form-input" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required /></div>
          </div>
          {(role === "builder") && (
            <div className="form-group"><label className="form-label">Company / Firm Name</label>
              <input className="form-input" placeholder="Aapki company ka naam" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} /></div>
          )}
          <div className="form-row">
            <div className="form-group"><label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="email@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">Shahar (City)</label>
              <select className="form-input form-select" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} required>
                <option value="">City chunein</option>
                {CITIES.map(c => <option key={c}>{c}</option>)}
              </select></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">Password Confirm</label>
              <input className="form-input" type="password" placeholder="••••••••" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} required /></div>
          </div>
          <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
            {loading ? "Account ban raha hai..." : "Account Banayein 🎉"}
          </button>
        </form>
        <div className="auth-footer">Pehle se account hai? <a onClick={onSwitchToLogin}>Login karein</a></div>
      </div>
    </div>
  );
}

// ─── NAVBAR ──────────────────────────────────────────────────────────────────
function Navbar({ page, setPage, unreadCount }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <div className="logo" onClick={() => setPage("home")}>🏠 Ghar<span>Market</span></div>
        <div className="nav-spacer" />
        <div className="nav-links">
          <button className="btn btn-ghost" onClick={() => setPage("listings")}>
            <Icon name="search" size={16} /> Listings
          </button>
          <button className="btn btn-ghost" onClick={() => setPage("services")}>
            <Icon name="workers" size={16} /> Services
          </button>
          <button className="btn btn-ghost" onClick={() => setPage("chat")} style={{ position: "relative" }}>
            <Icon name="chat" size={16} /> Chat
            {unreadCount > 0 && <span className="badge-count" style={{ position: "absolute", top: 2, right: 2 }}>{unreadCount}</span>}
          </button>
          {user && (user.role === "seller" || user.role === "builder") && (
            <button className="btn btn-accent btn-sm" onClick={() => setPage("add-property")}>
              <Icon name="plus" size={16} /> Property Add
            </button>
          )}
          {user && (
            <div style={{ position: "relative" }}>
              <button className="avatar" onClick={() => setMenuOpen(!menuOpen)} style={{ cursor: "pointer", border: "none" }}>
                {user.name.charAt(0).toUpperCase()}
              </button>
              {menuOpen && (
                <div style={{ position: "absolute", right: 0, top: 44, background: "white", border: "1px solid var(--border)", borderRadius: 12, padding: 8, minWidth: 180, boxShadow: "0 8px 32px rgba(0,0,0,0.12)", zIndex: 200 }}>
                  <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--border)", marginBottom: 4 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{user.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "capitalize" }}>{user.role} · {user.city}</div>
                  </div>
                  <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "flex-start", gap: 8, fontSize: 13 }} onClick={() => { setPage("dashboard"); setMenuOpen(false); }}>
                    <Icon name="user" size={14} /> Dashboard
                  </button>
                  <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "flex-start", gap: 8, fontSize: 13, color: "var(--primary)" }} onClick={() => { logout(); setMenuOpen(false); }}>
                    <Icon name="logout" size={14} /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
          {!user && (
            <>
              <button className="btn btn-secondary btn-sm" onClick={() => setPage("login")}>Login</button>
              <button className="btn btn-primary btn-sm" onClick={() => setPage("register")}>Register</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ setPage, setSearch }) {
  const { user } = useAuth();
  const [searchCity, setSearchCity] = useState("");
  const [searchType, setSearchType] = useState("");

  const handleSearch = () => {
    setSearch({ city: searchCity, type: searchType });
    setPage("listings");
  };

  return (
    <div>
      <div className="hero">
        <h1>India ka <span>Sabse Bada</span><br />Ghar Bazaar</h1>
        <p>Mumbai se Chennai tak — apna sapna ka ghar dhundho, becho, ya banwao. Sabhi bade shahron mein available.</p>
        <div className="hero-search">
          <select value={searchCity} onChange={e => setSearchCity(e.target.value)}>
            <option value="">Saare Shahar</option>
            {CITIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={searchType} onChange={e => setSearchType(e.target.value)}>
            <option value="">Sabhi Types</option>
            {PROPERTY_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
          <input className="form-input" placeholder="Area, locality ya project ka naam..." style={{ minWidth: 200 }} />
          <button className="btn btn-primary" onClick={handleSearch} style={{ whiteSpace: "nowrap" }}>
            <Icon name="search" size={16} /> Dhundho
          </button>
        </div>
      </div>

      <div className="stats-bar">
        <div className="stats-inner">
          {[{ num: "50,000+", label: "Properties Listed" }, { num: "25,000+", label: "Happy Customers" }, { num: "12", label: "Bade Shahar" }, { num: "500+", label: "Verified Builders" }].map(s => (
            <div className="stat-item" key={s.label}>
              <div className="stat-num">{s.num}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="page" style={{ maxWidth: 1200 }}>
        {!user && (
          <div className="alert alert-info" style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>🏠 GharMarket mein aapka swagat hai! Login karke aur bhi features enjoy karein.</span>
            <button className="btn btn-primary btn-sm" onClick={() => setPage("login")}>Login karein</button>
          </div>
        )}

        <h2 className="section-title">Featured Properties</h2>
        <p className="section-sub">Bade shahron mein top listings</p>
        <div className="prop-grid">
          {SEED_PROPERTIES.slice(0, 3).map(p => <PropertyCard key={p.id} property={p} setPage={setPage} />)}
        </div>

        <div style={{ marginTop: 48, marginBottom: 32, textAlign: "center" }}>
          <h2 className="section-title">Hamare Services</h2>
          <p className="section-sub">Sirf property nahi — puri ghar ki zaroorat yahan poori hogi</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20, marginTop: 28 }}>
            {[
              { icon: "🏘️", title: "Ghar Kharidein", desc: "10+ shahron mein verified properties", action: () => setPage("listings") },
              { icon: "💰", title: "Ghar Bechein", desc: "Free listing, direct buyer se baat", action: () => setPage(user ? "add-property" : "register") },
              { icon: "🏗️", title: "Builder Dhundho", desc: "Trusted construction companies", action: () => setPage("services") },
              { icon: "🔨", title: "Majdoor/Labor", desc: "Skilled workers book karein", action: () => setPage("services") },
            ].map(s => (
              <div key={s.title} className="card" style={{ padding: 24, textAlign: "center", cursor: "pointer", transition: "all 0.2s" }}
                onClick={s.action} onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
                onMouseLeave={e => e.currentTarget.style.transform = ""}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>{s.icon}</div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>{s.title}</h3>
                <p style={{ fontSize: 14, color: "var(--text-muted)" }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PROPERTY CARD ────────────────────────────────────────────────────────────
function PropertyCard({ property: p, setPage, onSelect }) {
  const [fav, setFav] = useState(false);
  return (
    <div className="prop-card" onClick={() => { onSelect?.(p.id); setPage("property-detail"); }}>
      <div className="prop-img">
        <img src={p.photos?.[0] || "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80"} alt={p.title} loading="lazy" />
        <span className={`prop-badge ${p.type}`}>{p.type}</span>
        <button className={`prop-fav ${fav ? "active" : ""}`} onClick={e => { e.stopPropagation(); setFav(!fav); }}>
          <Icon name="heart" size={16} />
        </button>
      </div>
      <div className="prop-body">
        <div className="prop-price">{formatPrice(p.price)}</div>
        <div className="prop-title">{p.title}</div>
        <div className="prop-loc"><Icon name="location" size={12} /> {p.area}, {p.city}</div>
        <div className="prop-specs">
          {p.bedrooms > 0 && <div className="prop-spec"><Icon name="bed" size={13} /> {p.bedrooms} BHK</div>}
          {p.bathrooms > 0 && <div className="prop-spec"><Icon name="bath" size={13} /> {p.bathrooms} Bath</div>}
          <div className="prop-spec"><Icon name="area" size={13} /> {p.sqft} sqft</div>
          <div className="prop-spec" style={{ marginLeft: "auto", fontSize: 11 }}>{timeAgo(p.listedAt)}</div>
        </div>
      </div>
    </div>
  );
}

// ─── LISTINGS PAGE ────────────────────────────────────────────────────────────
function ListingsPage({ setPage, setSelectedProp, initialSearch }) {
  const [filters, setFilters] = useState({ city: initialSearch?.city || "", type: initialSearch?.type || "", minPrice: "", maxPrice: "", bedrooms: "" });
  const [search, setSearch] = useState("");
  const props = DB.getProperties();

  const filtered = props.filter(p => {
    if (filters.city && p.city !== filters.city) return false;
    if (filters.type && p.type !== filters.type) return false;
    if (filters.minPrice && p.price < Number(filters.minPrice)) return false;
    if (filters.maxPrice && p.price > Number(filters.maxPrice)) return false;
    if (filters.bedrooms && p.bedrooms !== Number(filters.bedrooms)) return false;
    if (search && !p.title.toLowerCase().includes(search.toLowerCase()) && !p.area.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page" style={{ maxWidth: 1200 }}>
      <h2 className="section-title">Property Listings</h2>
      <p className="section-sub">{filtered.length} properties mile hain</p>

      <div style={{ background: "white", border: "1px solid var(--border)", borderRadius: 12, padding: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 160 }}>
            <label className="form-label">Search</label>
            <input className="form-input" placeholder="Property name ya area..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0, minWidth: 130 }}>
            <label className="form-label">Shahar</label>
            <select className="form-input form-select" value={filters.city} onChange={e => setFilters({ ...filters, city: e.target.value })}>
              <option value="">Saare Shahar</option>
              {CITIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0, minWidth: 120 }}>
            <label className="form-label">Type</label>
            <select className="form-input form-select" value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
              <option value="">Sab</option>
              {PROPERTY_TYPES.map(t => <option key={t} style={{ textTransform: "capitalize" }}>{t}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0, minWidth: 110 }}>
            <label className="form-label">Min Price</label>
            <input className="form-input" type="number" placeholder="₹" value={filters.minPrice} onChange={e => setFilters({ ...filters, minPrice: e.target.value })} />
          </div>
          <div className="form-group" style={{ marginBottom: 0, minWidth: 110 }}>
            <label className="form-label">Max Price</label>
            <input className="form-input" type="number" placeholder="₹" value={filters.maxPrice} onChange={e => setFilters({ ...filters, maxPrice: e.target.value })} />
          </div>
          <div className="form-group" style={{ marginBottom: 0, minWidth: 90 }}>
            <label className="form-label">BHK</label>
            <select className="form-input form-select" value={filters.bedrooms} onChange={e => setFilters({ ...filters, bedrooms: e.target.value })}>
              <option value="">Sab</option>
              {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} BHK</option>)}
            </select>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => { setFilters({ city: "", type: "", minPrice: "", maxPrice: "", bedrooms: "" }); setSearch(""); }}>Reset</button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state"><div className="icon">🏠</div><h3>Koi property nahi mili</h3><p>Filter change karke dobara try karein</p></div>
      ) : (
        <div className="prop-grid">
          {filtered.map(p => <PropertyCard key={p.id} property={p} setPage={setPage} onSelect={setSelectedProp} />)}
        </div>
      )}
    </div>
  );
}

// ─── PROPERTY DETAIL ──────────────────────────────────────────────────────────
function PropertyDetailPage({ propId, setPage, openChat }) {
  const { user } = useAuth();
  const [imgIdx, setImgIdx] = useState(0);
  const props = DB.getProperties();
  const p = props.find(x => x.id === propId) || props[0];
  if (!p) return null;

  return (
    <div className="page" style={{ maxWidth: 1200 }}>
      <button className="btn btn-ghost btn-sm" onClick={() => setPage("listings")} style={{ marginBottom: 16 }}>
        <Icon name="back" size={16} /> Wapas Listings
      </button>

      <div className="detail-hero">
        <img src={p.photos?.[imgIdx] || p.photos?.[0]} alt={p.title} />
        <div className="detail-overlay">
          <div className="tag" style={{ marginBottom: 8 }}>{p.type.toUpperCase()}</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>{p.title}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 6, opacity: 0.9 }}>
            <Icon name="location" size={14} /> {p.area}, {p.city}
          </div>
        </div>
      </div>

      <div className="detail-grid">
        <div>
          <div className="info-row">
            <div className="info-chip" style={{ background: "var(--primary-light)", color: "var(--primary)", fontWeight: 700, fontSize: 20 }}>
              {formatPrice(p.price)}
            </div>
            {p.bedrooms > 0 && <div className="info-chip"><Icon name="bed" size={14} /> {p.bedrooms} Bedroom</div>}
            {p.bathrooms > 0 && <div className="info-chip"><Icon name="bath" size={14} /> {p.bathrooms} Bathroom</div>}
            <div className="info-chip"><Icon name="area" size={14} /> {p.sqft} sqft</div>
          </div>

          <div className="detail-section">
            <h3>Description</h3>
            <p style={{ fontSize: 15, lineHeight: 1.7, color: "var(--text-muted)" }}>{p.description}</p>
          </div>

          {p.amenities?.length > 0 && (
            <div className="detail-section">
              <h3>Amenities</h3>
              <div className="amenity-grid">
                {p.amenities.map(a => (
                  <div className="amenity-tag" key={a}><Icon name="check" size={14} /> {a}</div>
                ))}
              </div>
            </div>
          )}

          <div className="detail-section">
            <h3>Location Details</h3>
            <div style={{ background: "var(--bg)", borderRadius: 12, height: 200, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", color: "var(--text-muted)", gap: 8, border: "1px dashed var(--border)" }}>
              <Icon name="location" size={32} />
              <span style={{ fontSize: 15, fontWeight: 500 }}>{p.area}, {p.city}</span>
              <span style={{ fontSize: 13 }}>Map integration (Google Maps API ke saath)</span>
            </div>
          </div>
        </div>

        <div>
          <div className="contact-card">
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div className="contact-avatar">{p.sellerName?.charAt(0)}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 16 }}>{p.sellerName}</div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Property Owner</div>
              </div>
            </div>
            <div className="separator" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              <div style={{ display: "flex", gap: 8, fontSize: 14 }}>
                <Icon name="phone" size={16} /><span>{p.sellerPhone}</span>
              </div>
              <div style={{ display: "flex", gap: 8, fontSize: 14 }}>
                <Icon name="location" size={16} /><span>{p.city}, India</span>
              </div>
            </div>
            {user ? (
              <>
                <button className="btn btn-primary btn-full btn-lg" onClick={() => { openChat(p.sellerId, p.sellerName, p); }}>
                  <Icon name="chat" size={16} /> Chat karein
                </button>
                <div style={{ height: 8 }} />
                <a href={`tel:${p.sellerPhone}`}>
                  <button className="btn btn-secondary btn-full">
                    <Icon name="phone" size={16} /> Call karein
                  </button>
                </a>
              </>
            ) : (
              <div>
                <div className="alert alert-info" style={{ marginBottom: 12, fontSize: 13 }}>Seller se baat karne ke liye login karein</div>
                <button className="btn btn-primary btn-full" onClick={() => setPage("login")}>Login karein</button>
              </div>
            )}
            <div className="separator" />
            <div style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center" }}>
              Listed: {timeAgo(p.listedAt)} • Property ID: {p.id.toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ADD PROPERTY ─────────────────────────────────────────────────────────────
function AddPropertyPage({ setPage, showToast }) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [photos, setPhotos] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef();
  const [form, setForm] = useState({
    title: "", city: "", area: "", price: "", type: "apartment", bedrooms: 2, bathrooms: 1,
    sqft: "", description: "", amenities: [], phone: user?.phone || ""
  });
  const allAmenities = ["Gym", "Swimming Pool", "Parking", "24/7 Security", "Power Backup", "Lift/Elevator", "Garden", "CCTV", "Intercom", "Club House", "Children's Play Area", "Jogging Track"];

  const handlePhotos = (files) => {
    const newPhotos = [];
    Array.from(files).slice(0, 8 - photos.length).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        newPhotos.push(e.target.result);
        if (newPhotos.length === Math.min(files.length, 8 - photos.length)) {
          setPhotos(prev => [...prev, ...newPhotos]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const toggleAmenity = (a) => {
    setForm(f => ({ ...f, amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a] }));
  };

  const handleSubmit = () => {
    const props = DB.getProperties();
    const newProp = {
      id: generateId(), ...form, price: Number(form.price), bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms), sqft: Number(form.sqft),
      photos: photos.length > 0 ? photos : ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80"],
      sellerId: user.id, sellerName: user.name, sellerPhone: form.phone,
      status: "available", listedAt: new Date().toISOString().split("T")[0]
    };
    DB.saveProperties([...props, newProp]);
    showToast("Property successfully add ho gayi! 🎉", "success");
    setPage("listings");
  };

  if (!user || (user.role !== "seller" && user.role !== "builder")) {
    return (
      <div className="page page-sm" style={{ margin: "60px auto", textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
        <h2>Access Nahi Hai</h2>
        <p style={{ color: "var(--text-muted)", margin: "12px 0 20px" }}>Sirf Seller aur Builder accounts property add kar sakte hain.</p>
        <button className="btn btn-primary" onClick={() => setPage("register")}>Seller Account Banayein</button>
      </div>
    );
  }

  const steps = ["Details", "Photos", "Review"];

  return (
    <div className="page page-md" style={{ margin: "0 auto" }}>
      <h2 className="section-title">Naya Property Add Karein</h2>

      <div className="step-indicator">
        {steps.map((s, i) => (
          <>
            <div key={s} className={`step ${step > i + 1 ? "done" : step === i + 1 ? "active" : ""}`}>
              <div className="step-num">{step > i + 1 ? <Icon name="check" size={12} /> : i + 1}</div>
              <span className="step-label">{s}</span>
            </div>
            {i < steps.length - 1 && <div key={`l${i}`} className="step-line" />}
          </>
        ))}
      </div>

      {step === 1 && (
        <div className="card" style={{ padding: 28 }}>
          <h3 style={{ marginBottom: 20 }}>Property Details</h3>
          <div className="form-group">
            <label className="form-label">Property Title *</label>
            <input className="form-input" placeholder="e.g. 3 BHK Luxury Flat in Andheri West" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Shahar *</label>
              <select className="form-input form-select" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}>
                <option value="">City chunein</option>
                {CITIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Area / Locality *</label>
              <input className="form-input" placeholder="e.g. Andheri West, Sector 5..." value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Price (₹) *</label>
              <input className="form-input" type="number" placeholder="Keemat in rupees" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              {form.price && <div className="form-hint">{formatPrice(Number(form.price))}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Property Type *</label>
              <select className="form-input form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                {PROPERTY_TYPES.map(t => <option key={t} style={{ textTransform: "capitalize" }}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            {form.type !== "plot" && (
              <div className="form-group">
                <label className="form-label">Bedrooms</label>
                <select className="form-input form-select" value={form.bedrooms} onChange={e => setForm({ ...form, bedrooms: e.target.value })}>
                  {[0, 1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n === 0 ? "Studio" : `${n} BHK`}</option>)}
                </select>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Area (sqft) *</label>
              <input className="form-input" type="number" placeholder="Square feet mein" value={form.sqft} onChange={e => setForm({ ...form, sqft: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Contact Number *</label>
            <input className="form-input" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-input form-textarea" placeholder="Property ke baare mein detail mein batayein..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} />
          </div>
          <div className="form-group">
            <label className="form-label">Amenities</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {allAmenities.map(a => (
                <button key={a} className={`filter-chip ${form.amenities.includes(a) ? "active" : ""}`} onClick={() => toggleAmenity(a)}>{a}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary btn-lg" onClick={() => form.title && form.city && form.price && setStep(2)} disabled={!form.title || !form.city || !form.price}>
            Aage → Photos
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="card" style={{ padding: 28 }}>
          <h3 style={{ marginBottom: 8 }}>Photos Upload Karein</h3>
          <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 20 }}>Zyada photos = zyada buyers. Minimum 1, maximum 8 photos.</p>
          <div
            className={`upload-zone ${dragOver ? "drag-over" : ""}`}
            onClick={() => fileInputRef.current.click()}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handlePhotos(e.dataTransfer.files); }}
          >
            <input type="file" ref={fileInputRef} accept="image/*" multiple onChange={e => handlePhotos(e.target.files)} />
            <Icon name="upload" size={32} />
            <p style={{ marginTop: 10, fontWeight: 500 }}>Click karein ya drag & drop</p>
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>JPG, PNG, WebP (max 8 photos)</p>
          </div>
          {photos.length > 0 && (
            <div className="upload-previews">
              {photos.map((ph, i) => (
                <div className="upload-preview" key={i}>
                  <img src={ph} alt="" />
                  <button className="remove" onClick={() => setPhotos(photos.filter((_, j) => j !== i))}>×</button>
                  {i === 0 && <span style={{ position: "absolute", bottom: 4, left: 4, background: "var(--primary)", color: "white", fontSize: 10, padding: "2px 6px", borderRadius: 4 }}>Main Photo</span>}
                </div>
              ))}
            </div>
          )}
          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>← Wapas</button>
            <button className="btn btn-primary btn-lg" onClick={() => setStep(3)}>Review karein →</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card" style={{ padding: 28 }}>
          <h3 style={{ marginBottom: 20 }}>Review & Submit</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
            <div>
              <div style={{ marginBottom: 12, fontWeight: 600, fontSize: 18 }}>{form.title}</div>
              <div style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 8 }}><Icon name="location" size={14} style={{ display: "inline" }} /> {form.area}, {form.city}</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "var(--primary)", marginBottom: 12 }}>{formatPrice(Number(form.price))}</div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
                {form.bedrooms > 0 && <span className="info-chip">{form.bedrooms} BHK</span>}
                <span className="info-chip">{form.sqft} sqft</span>
                <span className="info-chip" style={{ textTransform: "capitalize" }}>{form.type}</span>
              </div>
              <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.6 }}>{form.description?.substring(0, 150)}...</p>
            </div>
            <div>
              {photos[0] ? <img src={photos[0]} style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 10 }} alt="" /> :
                <div style={{ width: "100%", height: 180, background: "var(--bg)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>Koi photo nahi</div>}
            </div>
          </div>
          <div className="alert alert-info" style={{ marginBottom: 20 }}>
            ✅ Ek baar submit hone ke baad property listings mein show ho jayegi
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn btn-secondary" onClick={() => setStep(2)}>← Edit</button>
            <button className="btn btn-primary btn-lg" onClick={handleSubmit}>🚀 Property Publish Karein</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CHAT PAGE ────────────────────────────────────────────────────────────────
function ChatPage({ initialChat }) {
  const { user } = useAuth();
  const [chats, setChats] = useState(DB.getChats());
  const [activeChat, setActiveChat] = useState(null);
  const [msg, setMsg] = useState("");
  const messagesEndRef = useRef();

  useEffect(() => {
    if (initialChat && user) {
      const existingChat = chats.find(c =>
        (c.participants.includes(user.id) && c.participants.includes(initialChat.userId))
      );
      if (existingChat) {
        setActiveChat(existingChat.id);
      } else {
        const newChat = {
          id: generateId(),
          participants: [user.id, initialChat.userId],
          names: { [user.id]: user.name, [initialChat.userId]: initialChat.userName },
          messages: [{
            id: generateId(), senderId: user.id,
            text: `Namaste! Main "${initialChat.property?.title || "aapki property"}" ke baare mein baat karna chahta hoon.`,
            timestamp: new Date().toISOString()
          }]
        };
        const updated = [...chats, newChat];
        DB.saveChats(updated);
        setChats(updated);
        setActiveChat(newChat.id);
      }
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat, chats]);

  const userChats = chats.filter(c => c.participants.includes(user?.id));
  const currentChat = chats.find(c => c.id === activeChat);

  const sendMessage = () => {
    if (!msg.trim() || !activeChat) return;
    const newMsg = { id: generateId(), senderId: user.id, text: msg, timestamp: new Date().toISOString() };
    const updated = chats.map(c => c.id === activeChat ? { ...c, messages: [...(c.messages || []), newMsg] } : c);
    DB.saveChats(updated);
    setChats(updated);
    setMsg("");
  };

  const getOtherName = (chat) => {
    const otherId = chat.participants.find(id => id !== user?.id);
    return chat.names?.[otherId] || "User";
  };

  if (!user) return (
    <div className="page" style={{ textAlign: "center", paddingTop: 60 }}>
      <Icon name="chat" size={48} />
      <h2 style={{ marginTop: 16 }}>Chat ke liye Login karein</h2>
      <p style={{ color: "var(--text-muted)", margin: "12px 0 20px" }}>Buyers aur sellers se directly baat karein</p>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth: 1000, padding: "20px" }}>
      <div className="chat-layout" style={{ height: "calc(100vh - 140px)" }}>
        <div className="chat-sidebar">
          <div className="chat-sidebar-header">
            💬 Conversations ({userChats.length})
          </div>
          <div className="chat-list">
            {userChats.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", color: "var(--text-muted)", fontSize: 14 }}>
                Abhi koi conversation nahi hai.<br />Property pe click karke chat shuru karein.
              </div>
            ) : userChats.map(chat => {
              const lastMsg = chat.messages?.[chat.messages.length - 1];
              return (
                <div key={chat.id} className={`chat-item ${activeChat === chat.id ? "active" : ""}`} onClick={() => setActiveChat(chat.id)}>
                  <div className="chat-avatar">{getOtherName(chat).charAt(0)}</div>
                  <div className="chat-info">
                    <div className="chat-name">{getOtherName(chat)}</div>
                    <div className="chat-preview">{lastMsg?.text || "Chat shuru karein..."}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="chat-main">
          {currentChat ? (
            <>
              <div className="chat-header">
                <div className="chat-avatar">{getOtherName(currentChat).charAt(0)}</div>
                <div>
                  <div style={{ fontWeight: 600 }}>{getOtherName(currentChat)}</div>
                  <div style={{ fontSize: 12, color: "var(--success)" }}>● Online</div>
                </div>
              </div>
              <div className="chat-messages">
                {(currentChat.messages || []).map(m => (
                  <div key={m.id} className={`msg ${m.senderId === user.id ? "msg-me" : "msg-them"}`}>
                    <div className="msg-bubble">{m.text}</div>
                    <div className="msg-time">{new Date(m.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="chat-input-area">
                <input className="form-input" placeholder="Message likhein..." value={msg}
                  onChange={e => setMsg(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendMessage()} />
                <button className="btn btn-primary" onClick={sendMessage}>
                  <Icon name="send" size={16} />
                </button>
              </div>
            </>
          ) : (
            <div className="empty-chat">
              <Icon name="chat" size={40} />
              <p>Left se koi conversation chunein</p>
              <p style={{ fontSize: 13 }}>Ya property dekho aur seller se baat karein</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── SERVICES PAGE ────────────────────────────────────────────────────────────
function ServicesPage({ setPage, openChat }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("builders");
  const builders = [
    { id: "b1", name: "Suresh Constructions", city: "Mumbai", rating: 4.8, projects: 45, speciality: ["Residential", "Commercial", "Renovation"], minBudget: "20L", phone: "+91 98001 23456", experience: "15 years", userId: "u4" },
    { id: "b2", name: "Modi Builders & Developers", city: "Bengaluru", rating: 4.6, projects: 32, speciality: ["Villas", "Apartments", "Interiors"], minBudget: "15L", phone: "+91 97654 32109", experience: "12 years", userId: "u5" },
    { id: "b3", name: "Raj Infra Projects", city: "Delhi", rating: 4.9, projects: 67, speciality: ["High-Rise", "Townships", "Smart Homes"], minBudget: "50L", phone: "+91 96543 21098", experience: "20 years", userId: "u6" },
    { id: "b4", name: "Patel Construction Co.", city: "Ahmedabad", rating: 4.5, projects: 28, speciality: ["Budget Homes", "Row Houses", "Plots"], minBudget: "10L", phone: "+91 95432 10987", experience: "8 years", userId: "u7" },
  ];
  const laborers = [
    { id: "l1", name: "Ramu Mistri", city: "Hyderabad", skills: ["Mason", "Bricklayer"], dailyRate: 800, rating: 4.7, available: true, experience: "10 years", phone: "+91 94321 09876", userId: "u8" },
    { id: "l2", name: "Shyam Painter", city: "Mumbai", skills: ["Painter", "Waterproofing"], dailyRate: 700, rating: 4.5, available: true, experience: "7 years", phone: "+91 93210 98765", userId: "u9" },
    { id: "l3", name: "Ganesh Electrician", city: "Pune", skills: ["Electrician", "Wiring"], dailyRate: 900, rating: 4.9, available: false, experience: "12 years", phone: "+91 92109 87654", userId: "u10" },
    { id: "l4", name: "Bharat Plumber", city: "Chennai", skills: ["Plumber", "Pipe Fitting"], dailyRate: 750, rating: 4.6, available: true, experience: "9 years", phone: "+91 91098 76543", userId: "u11" },
    { id: "l5", name: "Sunil Carpenter", city: "Delhi", skills: ["Carpenter", "Furniture"], dailyRate: 1000, rating: 4.8, available: true, experience: "15 years", phone: "+91 90987 65432", userId: "u12" },
  ];

  const handleContact = (serviceUserId, serviceName) => {
    if (!user) { setPage("login"); return; }
    openChat(serviceUserId, serviceName, null);
    setPage("chat");
  };

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <h2 className="section-title">Construction Services</h2>
      <p className="section-sub">Verified builders aur skilled workers se seedha contact karein</p>

      <div className="tabs">
        <button className={`tab ${activeTab === "builders" ? "active" : ""}`} onClick={() => setActiveTab("builders")}>
          🏗️ Builders & Developers
        </button>
        <button className={`tab ${activeTab === "labor" ? "active" : ""}`} onClick={() => setActiveTab("labor")}>
          🔨 Majdoor / Skilled Workers
        </button>
      </div>

      {activeTab === "builders" && (
        <div className="service-grid">
          {builders.map(b => (
            <div className="service-card" key={b.id}>
              <div className="service-icon builder"><Icon name="hammer" size={22} /></div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{b.name}</h3>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6 }}>
                <Icon name="location" size={12} /> {b.city} · {b.experience}
              </div>
              <div className="service-rating">
                <Icon name="star" size={14} /><Icon name="star" size={14} /><Icon name="star" size={14} /><Icon name="star" size={14} /><Icon name="star" size={14} />
                <span style={{ color: "var(--text)", fontWeight: 600 }}>{b.rating}</span>
                <span style={{ color: "var(--text-muted)" }}>({b.projects} projects)</span>
              </div>
              <div className="service-tags">
                {b.speciality.map(s => <span className="service-tag" key={s}>{s}</span>)}
              </div>
              <div style={{ background: "var(--bg)", borderRadius: 8, padding: "8px 12px", fontSize: 13, marginBottom: 14 }}>
                💰 Min Budget: <strong>₹{b.minBudget}</strong>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleContact(b.userId, b.name)}>
                  <Icon name="chat" size={14} /> Chat
                </button>
                <a href={`tel:${b.phone}`}>
                  <button className="btn btn-secondary btn-sm"><Icon name="phone" size={14} /></button>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "labor" && (
        <div className="service-grid">
          {laborers.map(l => (
            <div className="service-card" key={l.id}>
              <div className="service-icon labor"><Icon name="workers" size={22} /></div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>{l.name}</h3>
                <span style={{ fontSize: 12, padding: "3px 8px", borderRadius: 10, background: l.available ? "#D1FAE5" : "#FEE2E2", color: l.available ? "#065F46" : "#991B1B" }}>
                  {l.available ? "Available" : "Busy"}
                </span>
              </div>
              <div style={{ fontSize: 13, color: "var(--text-muted)", margin: "4px 0 6px" }}>
                <Icon name="location" size={12} /> {l.city} · {l.experience}
              </div>
              <div className="service-rating">
                <Icon name="star" size={14} />
                <span style={{ color: "var(--text)", fontWeight: 600 }}>{l.rating}</span>
              </div>
              <div className="service-tags">
                {l.skills.map(s => <span className="service-tag" key={s}>{s}</span>)}
              </div>
              <div style={{ background: "var(--bg)", borderRadius: 8, padding: "8px 12px", fontSize: 13, marginBottom: 14 }}>
                💵 Daily Rate: <strong>₹{l.dailyRate}/day</strong>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-accent btn-sm" style={{ flex: 1 }} onClick={() => handleContact(l.userId, l.name)} disabled={!l.available}>
                  <Icon name="chat" size={14} /> Book Karein
                </button>
                <a href={`tel:${l.phone}`}>
                  <button className="btn btn-secondary btn-sm"><Icon name="phone" size={14} /></button>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function DashboardPage({ setPage, setSelectedProp }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const props = DB.getProperties();
  const chats = DB.getChats();
  const myProps = props.filter(p => p.sellerId === user?.id);
  const myChats = chats.filter(c => c.participants.includes(user?.id));

  if (!user) return null;

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h2 className="section-title" style={{ marginBottom: 4 }}>Mera Dashboard</h2>
          <p style={{ color: "var(--text-muted)", textTransform: "capitalize" }}>
            👋 Namaste, {user.name}! Role: <strong>{user.role}</strong> · {user.city}
          </p>
        </div>
        {(user.role === "seller" || user.role === "builder") && (
          <button className="btn btn-primary" onClick={() => setPage("add-property")}>
            <Icon name="plus" size={16} /> Property Add
          </button>
        )}
      </div>

      <div className="dash-grid">
        <div className="dash-stat">
          <div className="label">🏠 Listed Properties</div>
          <div className="value">{myProps.length}</div>
          <div className="change">↑ Active Listings</div>
        </div>
        <div className="dash-stat">
          <div className="label">💬 Conversations</div>
          <div className="value">{myChats.length}</div>
          <div className="change">Total Chats</div>
        </div>
        <div className="dash-stat">
          <div className="label">👀 Total Views</div>
          <div className="value">{myProps.length * 47}</div>
          <div className="change">↑ +12% this week</div>
        </div>
        <div className="dash-stat">
          <div className="label">💰 Est. Value</div>
          <div className="value">{myProps.length > 0 ? formatPrice(myProps.reduce((a, p) => a + p.price, 0)) : "₹0"}</div>
          <div className="change">Total Portfolio</div>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === "overview" ? "active" : ""}`} onClick={() => setActiveTab("overview")}>Meri Properties</button>
        <button className={`tab ${activeTab === "profile" ? "active" : ""}`} onClick={() => setActiveTab("profile")}>Profile</button>
      </div>

      {activeTab === "overview" && (
        myProps.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🏘️</div>
            <h3>Koi property listed nahi hai</h3>
            <p style={{ marginBottom: 16 }}>Apni pehli property add karein aur hazar buyers tak pahunchein</p>
            {(user.role === "seller" || user.role === "builder") && (
              <button className="btn btn-primary" onClick={() => setPage("add-property")}>
                <Icon name="plus" size={16} /> Pehli Property Add Karein
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Property</th><th>Location</th><th>Price</th><th>Status</th><th>Listed</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myProps.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 500 }}>{p.title}</td>
                    <td style={{ color: "var(--text-muted)" }}>{p.area}, {p.city}</td>
                    <td style={{ fontWeight: 600, color: "var(--primary)" }}>{formatPrice(p.price)}</td>
                    <td><span className={`status-badge status-${p.status}`}>{p.status}</span></td>
                    <td style={{ color: "var(--text-muted)" }}>{timeAgo(p.listedAt)}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedProp(p.id); setPage("property-detail"); }}>
                        <Icon name="search" size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {activeTab === "profile" && (
        <div className="card" style={{ padding: 28, maxWidth: 500 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
            <div style={{ width: 72, height: 72, borderRadius: "50%", background: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700 }}>
              {user.name.charAt(0)}
            </div>
            <div>
              <h3 style={{ fontSize: 20, fontWeight: 700 }}>{user.name}</h3>
              <span className="tag" style={{ textTransform: "capitalize" }}>{user.role}</span>
            </div>
          </div>
          {[
            { icon: "📧", label: "Email", value: user.email },
            { icon: "📞", label: "Phone", value: user.phone },
            { icon: "📍", label: "Shahar", value: user.city },
            { icon: "🗓️", label: "Join Date", value: user.joinedAt ? new Date(user.joinedAt).toLocaleDateString("en-IN") : "Demo Account" },
          ].map(row => (
            <div key={row.label} style={{ display: "flex", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ marginRight: 8 }}>{row.icon}</span>
              <span style={{ color: "var(--text-muted)", minWidth: 80, fontSize: 14 }}>{row.label}</span>
              <span style={{ fontWeight: 500, fontSize: 14 }}>{row.value || "—"}</span>
            </div>
          ))}
          <div style={{ marginTop: 20 }}>
            <button className="btn btn-secondary btn-sm">✏️ Profile Edit Karein</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => DB.getCurrentUser());
  const [page, setPage] = useState("home");
  const [authPage, setAuthPage] = useState("login");
  const [selectedProp, setSelectedProp] = useState(null);
  const [searchParams, setSearchParams] = useState({});
  const [chatInit, setChatInit] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const showToast = (message, type = "success") => {
    const id = generateId();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const login = (user) => {
    setCurrentUser(user);
    DB.setCurrentUser(user);
    DB.setToken(`tok_${user.id}_${Date.now()}`);
    showToast(`Swagat hai, ${user.name}! 🎉`, "success");
    setPage("home");
  };

  const logout = () => {
    setCurrentUser(null);
    DB.clearToken();
    DB.clearCurrentUser();
    showToast("Successfully logout ho gaye", "success");
    setPage("home");
  };

  const openChat = (userId, userName, property) => {
    setChatInit({ userId, userName, property });
    setPage("chat");
  };

  const setSearch = (params) => {
    setSearchParams(params);
  };

  const authValue = { user: currentUser, login, logout };

  const renderPage = () => {
    if (!currentUser && (page === "login" || page === "register")) {
      return authPage === "login"
        ? <LoginPage onSwitchToRegister={() => setAuthPage("register")} />
        : <RegisterPage onSwitchToLogin={() => setAuthPage("login")} />;
    }
    if (!currentUser && ["dashboard", "add-property"].includes(page)) {
      return <LoginPage onSwitchToRegister={() => setAuthPage("register")} />;
    }
    switch (page) {
      case "home": return <HomePage setPage={setPage} setSearch={setSearch} />;
      case "listings": return <ListingsPage setPage={setPage} setSelectedProp={setSelectedProp} initialSearch={searchParams} />;
      case "property-detail": return <PropertyDetailPage propId={selectedProp} setPage={setPage} openChat={openChat} />;
      case "add-property": return <AddPropertyPage setPage={setPage} showToast={showToast} />;
      case "chat": return <ChatPage initialChat={chatInit} />;
      case "services": return <ServicesPage setPage={setPage} openChat={openChat} />;
      case "dashboard": return <DashboardPage setPage={setPage} setSelectedProp={setSelectedProp} />;
      case "login": return <LoginPage onSwitchToRegister={() => { setAuthPage("register"); setPage("register"); }} />;
      case "register": return <RegisterPage onSwitchToLogin={() => { setAuthPage("login"); setPage("login"); }} />;
      default: return <HomePage setPage={setPage} setSearch={setSearch} />;
    }
  };

  const isAuthPage = !currentUser && (page === "login" || page === "register");

  return (
    <AuthContext.Provider value={authValue}>
      <style>{styles}</style>
      <div className="app">
        {!isAuthPage && <Navbar page={page} setPage={setPage} unreadCount={unreadCount} />}
        <main style={{ flex: 1 }}>
          {renderPage()}
        </main>
        {!isAuthPage && (
          <footer style={{ background: "var(--secondary)", color: "rgba(255,255,255,0.7)", padding: "32px 20px", marginTop: 60 }}>
            <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between" }}>
              <div>
                <div className="logo" style={{ color: "white", fontSize: 22, marginBottom: 8 }}>🏠 Ghar<span style={{ color: "var(--accent)" }}>Market</span></div>
                <p style={{ fontSize: 13, maxWidth: 260, lineHeight: 1.6 }}>India ka sabse bada aur trusted real estate platform. Mumbai se Chennai tak.</p>
              </div>
              {[
                { title: "Properties", links: ["Buy", "Rent", "Commercial", "New Projects"] },
                { title: "Services", links: ["Builders", "Labor", "Interior", "Legal Help"] },
                { title: "Cities", links: ["Mumbai", "Delhi", "Bengaluru", "Hyderabad"] },
              ].map(col => (
                <div key={col.title}>
                  <div style={{ color: "white", fontWeight: 600, marginBottom: 10, fontSize: 14 }}>{col.title}</div>
                  {col.links.map(l => <div key={l} style={{ fontSize: 13, marginBottom: 6, cursor: "pointer" }}>{l}</div>)}
                </div>
              ))}
            </div>
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", marginTop: 28, paddingTop: 16, textAlign: "center", fontSize: 13 }}>
              © 2024 GharMarket · Sabhi rights reserved · Made with ❤️ for India
            </div>
          </footer>
        )}
        <ToastContainer toasts={toasts} />
      </div>
    </AuthContext.Provider>
  );
}
