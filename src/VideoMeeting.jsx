import { useEffect, useRef, useState } from "react";

// ─── VIDEO MEETING (Jitsi Meet embed — free, no backend/signaling server needed) ──
// Har chat ke liye ek unique room name banta hai (chatId se), isliye sirf wahi
// dono log (jo us chat me hain) same room me milte hain. Koi bhi login user
// video meeting start ya join kar sakta hai.

const JITSI_SCRIPT_SRC = "https://meet.jit.si/external_api.js";

function loadJitsiScript() {
  return new Promise((resolve, reject) => {
    if (window.JitsiMeetExternalAPI) {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[src="${JITSI_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", reject);
      return;
    }
    const script = document.createElement("script");
    script.src = JITSI_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

// chatId se ek safe, unique room name banate hain
export function getMeetingRoomName(chatId) {
  return `GharMarket-${String(chatId).replace(/[^a-zA-Z0-9]/g, "")}`;
}

export default function VideoMeeting({ roomName, displayName, onClose }) {
  const containerRef = useRef(null);
  const apiRef = useRef(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  useEffect(() => {
    let cancelled = false;

    loadJitsiScript()
      .then(() => {
        if (cancelled || !containerRef.current) return;
        apiRef.current = new window.JitsiMeetExternalAPI("meet.jit.si", {
          roomName,
          parentNode: containerRef.current,
          width: "100%",
          height: "100%",
          userInfo: { displayName: displayName || "GharMarket User" },
          configOverwrite: {
            prejoinPageEnabled: false,
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
          },
        });

        apiRef.current.addEventListener("videoConferenceLeft", () => {
          onClose?.();
        });

        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      if (apiRef.current) {
        apiRef.current.dispose();
        apiRef.current = null;
      }
    };
  }, [roomName, displayName]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 20, 25, 0.92)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 20px",
          background: "var(--secondary, #2D3A4A)",
          color: "#fff",
        }}
      >
        <div style={{ fontWeight: 600, fontSize: 15 }}>
          🎥 Video Meeting
        </div>
        <button
          onClick={onClose}
          style={{
            background: "var(--primary, #C84B31)",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "8px 16px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          End Call ✕
        </button>
      </div>

      <div ref={containerRef} style={{ flex: 1, position: "relative" }}>
        {status === "loading" && (
          <div style={{ color: "#fff", textAlign: "center", paddingTop: "20%" }}>
            Meeting jod raha hoon...
          </div>
        )}
        {status === "error" && (
          <div style={{ color: "#fff", textAlign: "center", paddingTop: "20%" }}>
            Video meeting load nahi ho paayi. Internet connection check karke dobara try karein.
          </div>
        )}
      </div>
    </div>
  );
}
