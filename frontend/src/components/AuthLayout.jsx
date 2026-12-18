import Logo from "./Logo.jsx";
import TalkBubbles from "./TalkBubbles.jsx";

export default function AuthLayout({ className, title, intro, talk, children, footer }) {
  return (
    <div className={`auth ${className}`}>
      <aside className="auth-aside">
        <TalkBubbles lines={talk} />
      </aside>
      <main className="auth-main">
        <Logo />
        <div className="auth-body">
          <h1>{title}</h1>
          <p className="auth-intro">{intro}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </main>
      <style href="auth-layout" precedence="component">{css}</style>
    </div>
  );
}

const css = `
.auth {
  min-height: 100dvh;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  background: var(--surface);
}
.auth-aside {
  position: sticky;
  top: 0.75rem;
  display: grid;
  align-items: end;
  height: calc(100dvh - 1.5rem);
  margin: 0.75rem 0 0.75rem 0.75rem;
  padding: clamp(1.5rem, 3vw, 2.75rem);
  border-radius: 1.5rem;
  background: var(--pine);
}
.auth-main { display: flex; flex-direction: column; padding: 1.75rem clamp(1.25rem, 4vw, 3rem); }
.auth-body { width: 100%; max-width: 24rem; margin: auto; padding: 2rem 0; }
.auth-body h1 { font-size: 2.1rem; }
.auth-intro { margin: 0.5rem 0 1.75rem; color: var(--muted); overflow-wrap: anywhere; }
.auth-intro strong { color: var(--ink); font-weight: 600; }
.auth-body form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.1rem; }
.auth-footer { margin-top: 0.75rem; color: var(--muted); font-size: 0.95rem; }
.auth-footer a { font-weight: 600; }
@media (max-width: 48rem) {
  .auth { grid-template-columns: minmax(0, 1fr); }
  .auth-aside { display: none; }
}
`;
