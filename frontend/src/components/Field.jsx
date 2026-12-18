import { useState } from "react";

// ...props passes the rest (value, onChange, required and so on) to the input
export function Field({ id, label, hint, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-box">
        <input id={id} {...props} />
      </div>
      {hint && <small>{hint}</small>}
      <style href="field" precedence="component">{css}</style>
    </div>
  );
}

// Same as Field, with a Show/Hide button
export function PasswordField({ id, label, hint, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-box">
        <input id={id} type={visible ? "text" : "password"} {...props} />
        <button type="button" onClick={() => setVisible(!visible)}>
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {hint && <small>{hint}</small>}
      <style href="field" precedence="component">{css}</style>
    </div>
  );
}

const css = `
.field { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 0.4rem; }
.field label { font-size: 0.92rem; font-weight: 600; }
.field small { color: var(--muted); font-size: 0.82rem; line-height: 1.4; }
.field-box {
  display: flex;
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  background: var(--surface);
  transition: border-color 0.15s, box-shadow 0.15s;
}
.field-box:hover { border-color: var(--muted); }
.field-box:has(input:focus) { border-color: var(--link); box-shadow: 0 0 0 4px var(--ring); }
.field-box input {
  flex: 1;
  min-width: 0;
  padding: 0.7rem 0.9rem;
  border: 0;
  border-radius: inherit;
  outline: 0;
  background: none;
}
.field-box button { padding: 0 0.9rem; border-radius: inherit; color: var(--link); font-size: 0.87rem; font-weight: 600; }
`;
