import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import TalkBubbles from "../../components/TalkBubbles.jsx";
import "./Landing.css";

const TALK = [
  "are you at the station yet",
  "yes. there’s a goose on the platform",
  "a what",
  "it has a ticket",
  "photo or it didn’t happen",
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
            ChitChat delivers your messages the moment you send them, along with the
            photos, videos and PDFs that go with the story.
          </p>
          <Link to={user ? "/chat" : "/signup"} className="button">
            {user ? "Open your chats" : "Create an account"}
          </Link>
        </div>
        <div className="landing-panel">
          <TalkBubbles lines={TALK} />
        </div>
      </main>
    </div>
  );
}
