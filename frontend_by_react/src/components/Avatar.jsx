import { useState } from "react";

// Shows the profile picture, or the first letter of the name if there is no picture
export default function Avatar({ name, src, online }) {
  const [imageFailed, setImageFailed] = useState(false);
  const color = name.charCodeAt(0) % 5; // picks one of the 5 colors in the CSS below

  return (
    <span className={`avatar tone-${color}`} aria-hidden="true">
      {src && !imageFailed ? (
        <img src={src} alt="" onError={() => setImageFailed(true)} />
      ) : (
        name[0].toUpperCase()
      )}
      {online && <i className="avatar-dot" />}
      <style href="avatar" precedence="component">{css}</style>
    </span>
  );
}

const css = `
.avatar {
  position: relative;
  flex: none;
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 50%;
  color: #10241e;
  font: 650 1.05rem/1 var(--display);
}
.avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.avatar-dot {
  position: absolute;
  right: -1px;
  bottom: -1px;
  width: 0.8rem;
  height: 0.8rem;
  border: 2px solid var(--surface);
  border-radius: 50%;
  background: var(--online);
}
.tone-0 { background: #ffdb9c; }
.tone-1 { background: #b4e0cf; }
.tone-2 { background: #f8c3b2; }
.tone-3 { background: #c3d4f4; }
.tone-4 { background: #dfcdef; }
`;
