import { useState } from "react";
import { API_URL } from "../api.js";

// The same file rules as the backend
const ALLOWED_TYPES = ["image/png", "image/jpeg", "application/pdf", "video/mp4", "video/mpeg"];
const MAX_SIZE = 20 * 1024 * 1024; // 20 MB

export default function Composer({ user, selectedUser, connected, onSend }) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  function handleFiles(e) {
    const picked = Array.from(e.target.files);
    const allowed = picked.filter((file) => ALLOWED_TYPES.includes(file.type) && file.size <= MAX_SIZE);

    if (allowed.length < picked.length) {
      setError("You can send PNG, JPEG, PDF, MP4 and MPEG files up to 20 MB each.");
    } else {
      setError("");
    }
    setFiles([...files, ...allowed]);
    e.target.value = ""; // so the same file can be picked again
  }

  function removeFile(file) {
    setFiles(files.filter((other) => other !== file));
  }

  // Uploads one file and returns its link
  async function uploadFile(file) {
    const formData = new FormData();
    formData.append("files", file);

    const response = await fetch(`${API_URL}/upload/upload-multiple`, {
      method: "POST",
      headers: { Authorization: `Bearer ${user.token}` },
      body: formData,
    });
    if (!response.ok) throw new Error("Upload failed");

    const data = await response.json();
    return data.urls[0];
  }

  async function handleSend() {
    const message = text.trim();
    if (sending || !connected) return;
    if (!message && files.length === 0) return;

    setSending(true);
    setError("");

    try {
      if (files.length === 0) {
        onSend(message);
      }
      // Each file becomes its own message. The text goes with the first one.
      for (let i = 0; i < files.length; i++) {
        const fileUrl = await uploadFile(files[i]);
        onSend(i === 0 ? message : "", fileUrl);
        setText("");
        setFiles(files.slice(i + 1)); // keep only the files not sent yet
      }
      setText("");
    } catch {
      setError("The file didn't upload. Try again.");
    }

    setSending(false);
  }

  // Enter sends, Shift + Enter makes a new line
  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="composer">
      {error && <p className="composer-error" role="alert">{error}</p>}

      {files.length > 0 && (
        <ul className="picked">
          {files.map((file, index) => (
            <li key={index}>
              <i className="fa-solid fa-file" />
              <span>{file.name}</span>
              <button onClick={() => removeFile(file)} disabled={sending} aria-label={`Remove ${file.name}`}>
                <i className="fa-solid fa-xmark" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="composer-row">
        <label className="icon-button attach" title="Attach files">
          <i className="fa-solid fa-paperclip" />
          <input
            type="file"
            multiple
            accept={ALLOWED_TYPES.join(",")}
            onChange={handleFiles}
            disabled={sending}
            aria-label="Attach files"
          />
        </label>
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          readOnly={sending}
          placeholder={sending ? "Sending…" : `Message ${selectedUser.username}`}
          aria-label={`Message ${selectedUser.username}`}
        />
        <button
          className="send"
          onClick={handleSend}
          disabled={sending || !connected || (!text.trim() && files.length === 0)}
          aria-label="Send"
        >
          <i className="fa-solid fa-arrow-up" />
        </button>
      </div>
      <style href="composer" precedence="component">{css}</style>
    </div>
  );
}

const css = `
.composer { width: 100%; max-width: 54rem; margin: 0 auto; padding: 0.5rem 1rem calc(var(--badge-space) - 0.75rem); }
.composer-error { margin-bottom: 0.6rem; color: var(--error); font-size: 0.94rem; font-weight: 550; }
.composer-row {
  display: flex;
  align-items: flex-end;
  gap: 0.25rem;
  padding: 0.3rem;
  border: 1px solid var(--line);
  border-radius: 1.1rem;
  background: var(--surface);
  transition: border-color 0.15s, box-shadow 0.15s;
}
.composer-row:has(textarea:focus) { border-color: var(--link); box-shadow: 0 0 0 4px var(--ring); }
.attach { position: relative; cursor: pointer; }
.attach input { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
.attach:has(input:focus-visible) { outline: 2px solid var(--link); }
.composer textarea { field-sizing: content; flex: 1; min-width: 0; max-height: 9rem; padding: 0.5rem 0.4rem; border: 0; outline: 0; background: none; resize: none; }
.send {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.8rem;
  background: var(--action);
  color: var(--on-action);
  transition: background 0.15s, color 0.15s;
}
.send:disabled { background: var(--raised); color: var(--muted); }

.picked { display: flex; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.6rem; }
.picked li { flex: none; display: flex; align-items: center; gap: 0.5rem; max-width: 14rem; padding: 0.35rem; border-radius: 0.75rem; background: var(--raised); font-size: 0.85rem; }
.picked span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.picked button { display: grid; place-items: center; width: 2rem; height: 2rem; border-radius: 0.5rem; }

@media (max-width: 48rem) {
  .composer { padding-bottom: var(--badge-space); }
}
`;
