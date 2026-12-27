import { useEffect, useRef, useState } from "react";
import { api } from "../api";

function loadScript() {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

// Renders nothing until GOOGLE_CLIENT_ID is set on the backend
export default function GoogleButton({ onSignedIn, onError }) {
  const box = useRef(null);
  const [clientId, setClientId] = useState("");
  const handlers = useRef({});

  useEffect(() => {
    handlers.current = { onSignedIn, onError };
  });

  useEffect(() => {
    api("/config").then((c) => setClientId(c.googleClientId)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!clientId) return;
    loadScript().then(() => {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            const { user } = await api("/auth/google", { method: "POST", body: { credential } });
            handlers.current.onSignedIn(user);
          } catch (err) {
            handlers.current.onError(err.message);
          }
        },
      });
      if (box.current) window.google.accounts.id.renderButton(box.current, { theme: "filled_black", size: "large", width: 320 });
    }).catch(() => handlers.current.onError("Could not load Google sign-in"));
  }, [clientId]);

  if (!clientId) return null;
  return (
    <>
      <div className="or-divider"><div className="or-line" />or continue with<div className="or-line" /></div>
      <div ref={box} style={{ display: "flex", justifyContent: "center" }} />
    </>
  );
}
