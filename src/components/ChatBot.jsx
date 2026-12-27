import { useEffect, useRef, useState } from "react";
import { api } from "../api";

const GREETING = { role: "model", text: "Hi! I'm your DriveEase assistant. Ask me about cars, prices or booking." };
const SUGGESTIONS = ["SUVs in Hyderabad", "Cheapest car in Delhi", "How do I cancel?"];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, busy, open]);

  const ask = async (question) => {
    if (!question.trim() || busy) return;
    const next = [...messages, { role: "user", text: question.trim() }];
    setMessages(next);
    setText("");
    setBusy(true);
    try {
      // the greeting is not sent: the conversation starts with the user
      const { reply } = await api("/chat", { method: "POST", body: { messages: next.slice(1) } });
      setMessages([...next, { role: "model", text: reply }]);
    } catch (err) {
      setMessages([...next, { role: "model", text: err.message }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="chat">
      {open && (
        <div className="chat-box">
          <div className="chat-head">
            <div className="chat-avatar">🚗</div>
            <div>
              <div>DriveEase Assistant</div>
              <small>Cars, prices and booking help</small>
            </div>
          </div>
          <div className="chat-log">
            {messages.map((m, i) => <div key={i} className={`chat-msg ${m.role}`}>{m.text}</div>)}
            {messages.length === 1 && (
              <div className="chat-chips">
                {SUGGESTIONS.map((s) => <button key={s} onClick={() => ask(s)}>{s}</button>)}
              </div>
            )}
            {busy && <div className="chat-msg model chat-typing"><i /><i /><i /></div>}
            <div ref={end} />
          </div>
          <form className="chat-form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <input value={text} maxLength={500} placeholder="Type your question…" onChange={(e) => setText(e.target.value)} />
            <button disabled={busy || !text.trim()} aria-label="Send">➤</button>
          </form>
        </div>
      )}
      <button className="chat-toggle" aria-label="Open chat" onClick={() => setOpen(!open)}>{open ? "✕" : "💬"}</button>
    </div>
  );
}