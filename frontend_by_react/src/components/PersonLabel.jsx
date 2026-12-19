// A name with one line of detail under it; both shorten with "…" when space is tight.
export default function PersonLabel({ name, detail }) {
  return (
    <span className="person-label">
      <strong>{name}</strong>
      <span>{detail}</span>
      <style href="person-label" precedence="component">{css}</style>
    </span>
  );
}

const css = `
.person-label { flex: 1; min-width: 0; display: grid; line-height: 1.35; }
.person-label > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.person-label strong { font-weight: 600; }
.person-label span { color: var(--muted); font-size: 0.86rem; }
`;
