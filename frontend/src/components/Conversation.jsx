import { useEffect, useRef } from "react";
import { formatDay, formatLastSeen, formatTime } from "../pages/chat/format.js";
import Avatar from "./Avatar.jsx";
import Composer from "./Composer.jsx";
import PersonLabel from "./PersonLabel.jsx";

export default function Conversation({
  user,
  selectedUser,
  messages,
  isOnline,
  connected,
  onSend,
  onBack,
}) {
  const listRef = useRef(null); // the scrolling box with the messages

  function scrollToBottom() {
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }

  // Show the newest message whenever one is added
  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  return (
    <section className="conversation">
      <header className="conversation-top">
        <button className="icon-button back" onClick={onBack} aria-label="Back to chats">
          <i className="fa-solid fa-chevron-left" />
        </button>
        <Avatar name={selectedUser.username} src={selectedUser.profilePic} online={isOnline} />
        <PersonLabel
          name={selectedUser.username}
          detail={isOnline ? "Online" : formatLastSeen(selectedUser.last_seen)}
        />
      </header>

      <div className="messages" ref={listRef}>
        {messages.length === 0 && (
          <p className="messages-empty">No messages yet. Say hello to {selectedUser.username}.</p>
        )}

        {messages.map((message, index) => {
          const isMine = message.sender_username === user.username;
          const day = formatDay(message.createdAt);
          const isNewDay = index === 0 || formatDay(messages[index - 1].createdAt) !== day;

          return (
            <div className="message-row" key={message._id}>
              {isNewDay && <p className="day">{day}</p>}
              <div className={isMine ? "bubble mine" : "bubble theirs"}>
                {message.image && <Attachment url={message.image} onLoad={scrollToBottom} />}
                {message.text && <p>{message.text}</p>}
                <time>{formatTime(message.createdAt)}</time>
              </div>
            </div>
          );
        })}
      </div>

      <Composer user={user} selectedUser={selectedUser} connected={connected} onSend={onSend} />
      <style href="conversation" precedence="component">{css}</style>
    </section>
  );
}

// Shows a video, a PDF link or a photo, depending on how the link ends
function Attachment({ url, onLoad }) {
  if (!url.startsWith("http")) return null; // links come from other users, so allow only web links

  if (url.endsWith(".mp4") || url.endsWith(".mpeg") || url.endsWith(".mpg")) {
    return <video src={url} controls onLoadedMetadata={onLoad} />;
  }
  if (url.endsWith(".pdf")) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="file-link">
        <i className="fa-solid fa-file" /> Open PDF
      </a>
    );
  }
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img src={url} alt="Shared photo" onLoad={onLoad} />
    </a>
  );
}

const css = `
.conversation-top { display: flex; align-items: center; gap: 0.75rem; padding: 0.8rem 1.25rem; border-bottom: 1px solid var(--line); }
.conversation-top .back { display: none; }

.messages {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  overflow-y: auto;
  padding: 1rem max(1rem, calc((100% - 52rem) / 2));
}
.messages-empty { margin: auto; color: var(--muted); }
.message-row { display: grid; }
.day { margin: 1rem auto; color: var(--muted); font-size: 0.8rem; font-weight: 600; }

.bubble {
  display: flow-root;
  width: fit-content;
  max-width: min(32rem, 80%);
  padding: 0.5rem 0.85rem;
  border-radius: 1.15rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.bubble p { display: inline; white-space: pre-wrap; }
.bubble time { float: right; margin: 0.45rem 0 -0.1rem 0.8rem; font-size: 0.7rem; line-height: 1.2; opacity: 0.75; }
.bubble.theirs { border-bottom-left-radius: 0.3rem; background: var(--raised); }
.bubble.mine { justify-self: end; border-bottom-right-radius: 0.3rem; background: var(--mine); color: #fff; }
.bubble:has(img, video) { padding: 0.35rem 0.35rem 0.5rem; }
.bubble:has(img, video) p { margin-left: 0.5rem; }
.bubble:has(img, video) time { margin-right: 0.5rem; }
.bubble img, .bubble video { display: block; max-width: 100%; max-height: 20rem; margin-bottom: 0.3rem; border-radius: 0.85rem; }
.file-link { display: flex; align-items: center; gap: 0.5rem; color: inherit; font-weight: 600; }
.bubble :focus-visible { outline-color: currentColor; }

@media (max-width: 48rem) {
  .conversation-top { padding: 0.7rem 1rem; }
  .conversation-top .back { display: grid; margin-left: -0.5rem; }
}
`;
