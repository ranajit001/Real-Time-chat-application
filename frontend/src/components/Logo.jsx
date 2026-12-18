import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" className="logo">
      <img src="/favicon.svg" alt="" width="28" height="28" />
      ChitChat
      <style href="logo" precedence="component">{css}</style>
    </Link>
  );
}

const css = `
.logo {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 0.5rem;
  color: inherit;
  font: 650 1.2rem/1 var(--display);
  letter-spacing: -0.02em;
  text-decoration: none;
}
`;
