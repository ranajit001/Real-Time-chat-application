import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import TalkBubbles from "../../components/TalkBubbles.jsx";
import "./Landing.css";

const TALK = [
  "are you at the station yet",
  "yes. there’s a goose on the platform",
  "a what",
  "it has a ticket",
  "video call me right now",
];

export default function Landing({ user }) {
  return (
    <div className="landing">
      <header className="landing-bar">
        <Logo />
        {!user && <Link to="/login" className="text-link">Log in</Link>}
      </header>

      <main className="landing-main">
        <div className="landing-copy">
          <h1>Say it while it’s still funny.</h1>
          <p>
            Message your friends in real time. When typing isn’t enough, start a voice or
            video call right from the chat.
          </p>
          <ul className="landing-features">
            <li><i className="fa-solid fa-message" /> Messages and files</li>
            <li><i className="fa-solid fa-phone" /> Voice calls</li>
            <li><i className="fa-solid fa-video" /> Video calls</li>
          </ul>
          <Link to={user ? "/chat" : "/signup"} className="button">
            {user ? "Open your chats" : "Create an account"}
          </Link>
          <small>The server may take 1 to 2 minutes to start on your first visit.</small>
        </div>
        <div className="landing-panel">
          <TalkBubbles lines={TALK} />
        </div>
      </main>
    </div>
  );
}
