
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

export default function AdminMessages() {
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const [recipient, setRecipient] = useState("");
  const [broadcast, setBroadcast] = useState(false);
  const [search, setSearch] = useState("");

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("You must be logged in.");

      if (user.app_metadata?.role !== "admin") {
        throw new Error("You are not authorized to access this page.");
      }

      setCurrentUser(user);

      const { data: directory, error: directoryError } =
        await supabase.rpc("get_admin_user_directory");

      if (directoryError) throw directoryError;

      setUsers(directory || []);

      const { data: history, error: historyError } =
        await supabase
          .from("user_messages")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100);

      if (historyError) throw historyError;

      setMessages(history || []);
    } catch (err) {
      setError(err.message || "Unable to load messaging dashboard.");
    } finally {
      setLoading(false);
    }
  }

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      if (user.id === currentUser?.id) return false;

      const query = search.toLowerCase();

      return (
        (user.display_name || "").toLowerCase().includes(query) ||
        (user.email || "").toLowerCase().includes(query)
      );
    });
  }, [users, search, currentUser]);

  async function sendMessage(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim() || !message.trim()) {
      setError("Please enter a title and message.");
      return;
    }

    if (!broadcast && !recipient) {
      setError("Please select a recipient.");
      return;
    }

    const recipients = broadcast
      ? users.filter((user) => user.id !== currentUser.id)
      : users.filter((user) => user.id === recipient);

    if (recipients.length === 0) {
      setError("No valid recipients found.");
      return;
    }

    setSending(true);

    try {
      const now = new Date().toISOString();

      const records = recipients.map((user) => ({
        id: crypto.randomUUID(),
        recipient_id: user.id,
        sender_id: currentUser.id,
        title: title.trim(),
        message: message.trim(),
        created_at: now,
        read_at: null,
      }));

      const { error: insertError } = await supabase
        .from("user_messages")
        .insert(records);

      if (insertError) throw insertError;

      setSuccess(
        broadcast
          ? `Message successfully sent to ${recipients.length} users!`
          : "Message successfully sent!"
      );

      setTitle("");
      setMessage("");
      setRecipient("");
      setBroadcast(false);

      await loadData();
    } catch (err) {
      setError(err.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  }

  const totalMessages = messages.length;
  const unreadMessages = messages.filter((m) => !m.read_at).length;
  const readMessages = totalMessages - unreadMessages;

  if (loading) {
    return (
      <div className="everly-loading">
        <div className="everly-spinner" />
        <p>Loading Everly messages...</p>
      </div>
    );
  }

  return (
    <div className="everly-messages">
      <style>{`
        .everly-messages {
          min-height: 100vh;
          padding: 32px;
          background: #fff8fa;
          color: #35232a;
          font-family: Inter, system-ui, sans-serif;
        }

        .everly-messages * {
          box-sizing: border-box;
        }

        .everly-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 28px;
        }

        .everly-header h1 {
          margin: 0;
          font-size: 27px;
        }

        .everly-header p {
          color: #987c85;
          margin: 7px 0 0;
        }

        .everly-refresh {
          border: 1px solid #f0dce2;
          background: white;
          padding: 11px 17px;
          border-radius: 12px;
          cursor: pointer;
          color: #b74765;
        }

        .everly-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 25px;
        }

        .everly-stat {
          background: white;
          border: 1px solid #f3e5e9;
          padding: 20px;
          border-radius: 17px;
        }

        .everly-stat span {
          color: #987c85;
          font-size: 13px;
        }

        .everly-stat h2 {
          margin: 9px 0 0;
          font-size: 26px;
        }

        .everly-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.1fr) minmax(280px, .9fr);
          gap: 20px;
          align-items: start;
        }

        .everly-panel {
          background: white;
          border: 1px solid #f2e4e8;
          border-radius: 19px;
          padding: 23px;
          min-width: 0;
        }

        .everly-panel h2 {
          margin: 0 0 7px;
          font-size: 19px;
        }

        .everly-muted {
          color: #987c85;
          font-size: 13px;
          margin: 0 0 22px;
        }

        .everly-field {
          margin-bottom: 18px;
        }

        .everly-field label {
          display: block;
          margin-bottom: 8px;
          font-size: 13px;
          font-weight: 600;
        }

        .everly-field input,
        .everly-field textarea,
        .everly-field select {
          width: 100%;
          padding: 13px 14px;
          border: 1px solid #ead8de;
          border-radius: 11px;
          background: #fffafb;
          color: #35232a;
          font: inherit;
          outline: none;
        }

        .everly-field input:focus,
        .everly-field textarea:focus,
        .everly-field select:focus {
          border-color: #e85d75;
        }

        .everly-field textarea {
          min-height: 150px;
          resize: vertical;
        }

        .everly-toggle {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px;
          background: #fff4f7;
          border-radius: 11px;
          margin-bottom: 20px;
          font-size: 14px;
        }

        .everly-toggle input {
          accent-color: #e85d75;
        }

        .everly-send {
          width: 100%;
          padding: 15px;
          border: none;
          border-radius: 12px;
          background: #e85d75;
          color: white;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
        }

        .everly-send:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .everly-alert {
          padding: 13px;
          border-radius: 10px;
          margin-bottom: 16px;
          font-size: 13px;
        }

        .everly-error {
          background: #fff0f0;
          color: #b42335;
        }

        .everly-success {
          background: #effaf2;
          color: #237a43;
        }

        .everly-search {
          margin: 15px 0;
        }

        .everly-user-list {
          max-height: 260px;
          overflow-y: auto;
          display: grid;
          gap: 8px;
        }

        .everly-user {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 11px;
          border: 1px solid #f0e4e8;
          border-radius: 11px;
          cursor: pointer;
          text-align: left;
          background: white;
          width: 100%;
        }

        .everly-user.selected {
          border-color: #e85d75;
          background: #fff5f7;
        }

        .everly-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #ffe4eb;
          color: #b74765;
          font-weight: 700;
          flex-shrink: 0;
        }

        .everly-user-info {
          min-width: 0;
        }

        .everly-user-info strong,
        .everly-user-info small {
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .everly-user-info small {
          color: #987c85;
          margin-top: 4px;
        }

        .everly-history {
          margin-top: 22px;
        }

        .everly-history-item {
          padding: 15px 0;
          border-bottom: 1px solid #f2e7ea;
        }

        .everly-history-item:last-child {
          border-bottom: none;
        }

        .everly-history-item strong {
          display: block;
          margin-bottom: 6px;
        }

        .everly-history-item p {
          color: #987c85;
          font-size: 13px;
          margin: 5px 0;
          overflow-wrap: anywhere;
        }

        .everly-history-item small {
          color: #a78d95;
          font-size: 11px;
        }

        .everly-loading {
          min-height: 70vh;
          display: grid;
          place-content: center;
          justify-items: center;
          color: #987c85;
        }

        .everly-spinner {
          width: 30px;
          height: 30px;
          border: 3px solid #f5dce3;
          border-top-color: #e85d75;
          border-radius: 50%;
          animation: everly-spin .8s linear infinite;
        }

        @keyframes everly-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 850px) {
          .everly-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .everly-messages {
            padding: 17px;
          }

          .everly-stats {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .everly-stat {
            padding: 15px;
          }

          .everly-header h1 {
            font-size: 22px;
          }

          .everly-panel {
            padding: 17px;
          }
        }
      `}</style>

      <header className="everly-header">
        <div>
          <h1>💗 Admin Messages</h1>
          <p>Stay connected with your Everly community.</p>
        </div>

        <button
          className="everly-refresh"
          onClick={loadData}
        >
          ↻ Refresh
        </button>
      </header>

      <section className="everly-stats">
        <div className="everly-stat">
          <span>Total Messages</span>
          <h2>{totalMessages}</h2>
        </div>

        <div className="everly-stat">
          <span>Read Messages</span>
          <h2>{readMessages}</h2>
        </div>

        <div className="everly-stat">
          <span>Unread Messages</span>
          <h2>{unreadMessages}</h2>
        </div>
      </section>

      <div className="everly-layout">

        <section className="everly-panel">
          <h2>Compose Message</h2>
          <p className="everly-muted">
            Send a message to an Everly user.
          </p>

          {error && (
            <div className="everly-alert everly-error">
              {error}
            </div>
          )}

          {success && (
            <div className="everly-alert everly-success">
              {success}
            </div>
          )}

          <form onSubmit={sendMessage}>

            <label className="everly-toggle">
              <input
                type="checkbox"
                checked={broadcast}
                onChange={(e) => {
                  setBroadcast(e.target.checked);
                  setRecipient("");
                }}
              />
              <span>
                <strong>Broadcast message</strong>
                <br />
                <small>Send to all registered users.</small>
              </span>
            </label>

            {!broadcast && (
              <div className="everly-field">
                <label>Select recipient</label>

                <input
                  className="everly-search"
                  placeholder="Search users by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <div className="everly-user-list">
                  {filteredUsers.map((user) => (
                    <button
                      type="button"
                      key={user.id}
                      className={`everly-user ${
                        recipient === user.id ? "selected" : ""
                      }`}
                      onClick={() => setRecipient(user.id)}
                    >
                      <span className="everly-avatar">
                        {(user.display_name || user.email || "?")
                          .charAt(0).toUpperCase()}
                      </span>

                      <span className="everly-user-info">
                        <strong>
                          {user.display_name || "Everly User"}
                        </strong>
                        <small>{user.email}</small>
                      </span>

                      {recipient === user.id && <span>✓</span>}
                    </button>
                  ))}

                  {filteredUsers.length === 0 && (
                    <p className="everly-muted">
                      No users found.
                    </p>
                  )}
                </div>
              </div>
            )}

            {broadcast && (
              <div className="everly-alert everly-success">
                This message will be sent to{" "}
                {users.filter((u) => u.id !== currentUser?.id).length}
                {" "}registered users.
              </div>
            )}

            <div className="everly-field">
              <label>Message title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter message title..."
                maxLength={150}
                required
              />
            </div>

            <div className="everly-field">
              <label>Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                required
              />
            </div>

            <button
              className="everly-send"
              type="submit"
              disabled={sending}
            >
              {sending
                ? "Sending..."
                : broadcast
                  ? "📢 Send Broadcast"
                  : "💌 Send Message"}
            </button>

          </form>
        </section>

        <section className="everly-panel">
          <h2>Message History</h2>
          <p className="everly-muted">
            Your latest 100 messages.
          </p>

          <div className="everly-history">
            {messages.length === 0 ? (
              <p className="everly-muted">
                No messages have been sent yet.
              </p>
            ) : (
              messages.map((item) => {
                const user = users.find(
                  (u) => u.id === item.recipient_id
                );

                return (
                  <div
                    className="everly-history-item"
                    key={item.id}
                  >
                    <strong>{item.title}</strong>

                    <p>
                      To: {user?.display_name || user?.email || item.recipient_id}
                    </p>

                    <p>{item.message}</p>

                    <small>
                      {new Date(item.created_at).toLocaleString()}
                      {" · "}
                      {item.read_at ? "✓ Read" : "● Unread"}
                    </small>
                  </div>
                );
              })
            )}
          </div>
        </section>

      </div>
    </div>
  );
}
