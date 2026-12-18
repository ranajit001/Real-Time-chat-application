// Decorative conversation: lines alternate between the two people.
export default function TalkBubbles({ lines }) {
  return (
    <div className="talk" aria-hidden="true">
      {lines.map((line, index) => (
        <p key={line} style={{ animationDelay: `${index * 0.35}s` }}>{line}</p>
      ))}
      <style href="talk-bubbles" precedence="component">{css}</style>
    </div>
  );
}

const css = `
.talk { display: grid; gap: 0.6rem; }
.talk p {
  justify-self: start;
  max-width: 22ch;
  padding: 0.65em 1em;
  border-radius: 1.15em;
  border-bottom-left-radius: 0.3em;
  background: #fff;
  color: #10241e;
  font: 550 clamp(1rem, 1.5vw, 1.2rem)/1.3 var(--display);
}
.talk p:nth-child(even) {
  justify-self: end;
  border-radius: 1.15em;
  border-bottom-right-radius: 0.3em;
  background: var(--amber);
  color: var(--on-amber);
}
@media (prefers-reduced-motion: no-preference) {
  .talk p { animation: talk-arrive 0.35s ease-out backwards; }
}
@keyframes talk-arrive { from { opacity: 0; transform: translateY(0.6rem); } }
`;
