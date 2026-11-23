
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    loadMessages();
  }, []);

  async function loadMessages() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Please log in to view your messages.");

      setUserId(user.id);

      const { data, error: messagesError } = await supabase
        .from("user_messages")
        .select("*")
        .eq("recipient_id", user.id)
        .order("created_at", { ascending: false });

      if (messagesError) throw messagesError;

      setMessages(data || []);

      if (selectedMessage) {
        const updated = (data || []).find(
          (item) => item.id === selectedMessage.id
        );
        setSelectedMessage(updated || null);
      }
    } catch (err) {
      setError(err.message || "Unable to load your messages.");
    } finally {
      setLoading(false);
    }
  }

  async function openMessage(item) {
    setSelectedMessage(item);

    if (item.read_at) return;

    const readAt = new Date().toISOString();

    const { error: updateError } = await supabase
      .from("user_messages")
      .update({ read_at: readAt })
      .eq("id", item.id)
      .eq("recipient_id", userId)
      .is("read_at", null);

    if (updateError) {
      setError("Message opened, but we couldn't update its read status.");
      return;
    }

    const updatedMessage = { ...item, read_at: readAt };

    setMessages((previous) =>
      previous.map((message) =>
        message.id === item.id ? updatedMessage : message
      )
    );

    setSelectedMessage(updatedMessage);
  }

  const unreadCount = messages.filter((item) => !item.read_at).length;

  if (loading) {
    return (
      <div className="inbox-loading">
        <div className="inbox-spinner" />
        <p>Loading your messages...</p>
      </div>
    );
  }

  return (
    <main className="everly-inbox">
      <style>{`
        .everly-inbox {
          min-height: 100vh;
          padding: 32px;
          background: #fff8fa;
          color: #35232a;
          font-family: Inter, system-ui, sans-serif;
        }

        .everly-inbox * {
          box-sizing: border-box;
        }

        .inbox-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }

        .inbox-header h1 {
          margin: 0;
          font-size: 27px;
        }

        .inbox-header p {
          color: #987c85;
          margin: 7px 0 0;
        }

        .inbox-refresh,
        .inbox-back {
          border: 1px solid #f0dce2;
          background: white;
          padding: 11px 16px;
          border-radius: 12px;
          cursor: pointer;
          color: #b74765;
          font-weight: 600;
        }

        .inbox-summary {
          background: white;
          border: 1px solid #f3e5e9;
          border-radius: 16px;
          padding: 18px;
          margin-bottom: 20px;
        }

        .inbox-summary strong {
          color: #e85d75;
          font-size: 22px;
        }

        .inbox-layout {
          display: grid;
          grid-template-columns: minmax(260px, 0.8fr) minmax(0, 1.2fr);
          gap: 20px;
          align-items: start;
        }

        .inbox-panel {
          background: white;
          border: 1px solid #f2e4e8;
          border-radius: 18px;
          padding: 20px;
          min-width: 0;
        }

        .inbox-panel h2 {
          margin: 0 0 16px;
          font-size: 18px;
        }

        .inbox-list {
          display: grid;
          gap: 10px;
        }

        .inbox-item {
          width: 100%;
          border: 1px solid #f0e4e8;
          border-radius: 13px;
          padding: 14px;
          text-align: left;
          background: white;
          cursor: pointer;
          color: inherit;
        }

        .inbox-item.active {
          border-color: #e85d75;
          background: #fff5f7;
        }

        .inbox-item.unread {
          background: #fff8fa;
        }

        .inbox-item strong {
          display: block;
          margin-bottom: 7px;
        }

        .inbox-item p {
          color: #987c85;
          font-size: 13px;
          margin: 0 0 8px;
          overflow-wrap: anywhere;
        }

        .inbox-item small {
          color: #a78d95;
          font-size: 11px;
        }

        .inbox-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #e85d75;
          margin-right: 7px;
        }

        .inbox-content {
          min-height: 300px;
        }

        .inbox-content h2 {
          font-size: 22px;
          margin: 12px 0;
        }

        .inbox-content p {
          line-height: 1.8;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
        }

        .inbox-date {
          color: #a78d95;
          font-size: 12px;
        }

        .inbox-empty {
          text-align: center;
          color: #987c85;
          padding: 45px 15px;
        }

        .inbox-empty span {
          display: block;
          font-size: 38px;
          margin-bottom: 12px;
        }

        .inbox-error {
          background: #fff0f0;
          color: #b42335;
          padding: 13px;
          border-radius: 10px;
          margin-bottom: 16px;
        }

        .inbox-loading {
          min-height: 70vh;
          display: grid;
          place-content: center;
          justify-items: center;
          color: #987c85;
        }

        .inbox-spinner {
          width: 30px;
          height: 30px;
          border: 3px solid #f5dce3;
          border-top-color: #e85d75;
          border-radius: 50%;
          animation: inbox-spin .8s linear infinite;
        }

        @keyframes inbox-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 700px) {
          .everly-inbox {
            padding: 17px;
          }

          .inbox-layout {
            grid-template-columns: 1fr;
          }

          .inbox-header h1 {
            font-size: 22px;
          }

          .inbox-panel {
            padding: 16px;
          }
        }
      `}</style>

      <header className="inbox-header">
        <div>
          <h1>💌 Your Messages</h1>
          <p>Important updates and notes from Everly.</p>
        </div>

        <button className="inbox-refresh" onClick={loadMessages}>
          ↻ Refresh
        </button>
      </header>

      {error && <div className="inbox-error">{error}</div>}

      <section className="inbox-summary">
        <strong>{unreadCount}</strong>
        <div>{unreadCount === 1 ? "unread message" : "unread messages"}</div>
      </section>

      <div className="inbox-layout">
        <section className="inbox-panel">
          <h2>Inbox ({messages.length})</h2>

          {messages.length === 0 ? (
            <div className="inbox-empty">
              <span>💌</span>
              <strong>Your inbox is empty</strong>
              <p>When Everly sends you a message, it will appear here.</p>
            </div>
          ) : (
            <div className="inbox-list">
              {messages.map((item) => (
                <button
                  key={item.id}
                  className={`inbox-item ${
                    selectedMessage?.id === item.id ? "active" : ""
                  } ${!item.read_at ? "unread" : ""}`}
                  onClick={() => openMessage(item)}
                >
                  <strong>
                    {!item.read_at && <span className="inbox-dot" />}
                    {item.title}
                  </strong>

                  <p>
                    {item.message.length > 75
                      ? item.message.slice(0, 75) + "..."
                      : item.message}
                  </p>

                  <small>
                    {new Date(item.created_at).toLocaleString()}
                  </small>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="inbox-panel inbox-content">
          {selectedMessage ? (
            <>
              <button
                className="inbox-back"
                onClick={() => setSelectedMessage(null)}
              >
                ← Back to inbox
              </button>

              <h2>{selectedMessage.title}</h2>

              <div className="inbox-date">
                {new Date(selectedMessage.created_at).toLocaleString()}
              </div>

              <p>{selectedMessage.message}</p>

              <small>
                {selectedMessage.read_at ? "✓ Read" : "Unread"}
              </small>
            </>
          ) : (
            <div className="inbox-empty">
              <span>📩</span>
              <strong>Select a message</strong>
              <p>Choose a message from your inbox to read it.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
