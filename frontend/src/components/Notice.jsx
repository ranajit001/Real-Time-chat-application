// type is "error" or "success". Shows nothing when text is empty.
export default function Notice({ type, text }) {
  return (
    <div className="notice-area" role="status">
      {text && <p className={`notice notice-${type}`}>{text}</p>}
      <style href="notice" precedence="component">{css}</style>
    </div>
  );
}

const css = `
.notice-area:not(:has(p)) { position: absolute; }
.notice {
  padding: 0.65rem 0.9rem;
  border-radius: 0.75rem;
  background: color-mix(in srgb, currentColor 9%, transparent);
  font-size: 0.94rem;
  font-weight: 550;
}
.notice-error { color: var(--error); }
.notice-success { color: var(--success); }
`;
