import { useState } from "react";
import { formatLastSeen, formatTime } from "../pages/chat/format.js";
import Avatar from "./Avatar.jsx";
import Logo from "./Logo.jsx";
import PersonLabel from "./PersonLabel.jsx";

export default function Sidebar({
  user,
  contacts,
  searchResults,
  selectedUser,
  messages,
  onlineUsers,
  unread,
  onSearch,
  onOpenChat,
  onLogout,
}) {
  const [searchText, setSearchText] = useState("");

  function handleSearch(e) {
    const text = e.target.value.replace(/[^a-zA-Z0-9_]/g, ""); // characters allowed in usernames
    setSearchText(text);
    if (text) onSearch(text);
  }

  function handleOpen(person) {
    onOpenChat(person);
    setSearchText("");
  }

  // While searching show the matches (without myself), otherwise show my contacts
  let people = contacts;
  if (searchText) {
    people = searchResults.filter(
      (person) =>
        person.username !== user.username &&
        person.username.toLowerCase().includes(searchText.toLowerCase())
    );
  }

  // The small line under a name: last message, or online / last seen
  function getDetail(person, lastMessage) {
    if (lastMessage) {
      const text = lastMessage.text || "Sent a file";
      return lastMessage.sender_username === user.username ? `You: ${text}` : text;
    }
    if (onlineUsers.includes(person.username)) return "Online";
    return formatLastSeen(person.last_seen);
  }

  return (
    <aside className="sidebar">
      <Logo />

      <div className="search">
        <i className="fa-solid fa-magnifying-glass" />
        <input
          value={searchText}
          onChange={handleSearch}
          placeholder="Find someone by username"
          aria-label="Find someone by username"
          autoCapitalize="none"
        />
        {searchText && (
          <button onClick={() => setSearchText("")} aria-label="Clear search">
            <i className="fa-solid fa-xmark" />
          </button>
        )}
      </div>

      <ul className="people">
        {people.length === 0 && (
          <li className="sidebar-empty">
            {searchText ? "No users found." : "No chats yet. Search for a username to start one."}
          </li>
        )}

        {people.map((person) => {
          const isSelected = selectedUser?.username === person.username;
          const unreadCount = isSelected ? 0 : unread[person.username];
          const lastMessage = messages.findLast(
            (message) =>
              message.sender_username === person.username ||
              message.reciver_username === person.username
          );

          return (
            <li key={person.username}>
              <button
                className={unreadCount ? "person person-unread" : "person"}
                aria-current={isSelected}
                onClick={() => handleOpen(person)}
              >
                <Avatar
                  name={person.username}
                  src={person.profilePic}
                  online={onlineUsers.includes(person.username)}
                />
                <PersonLabel name={person.username} detail={getDetail(person, lastMessage)} />
                <span className="person-meta">
                  {lastMessage && <time>{formatTime(lastMessage.createdAt)}</time>}
                  {unreadCount > 0 && <b aria-label={`${unreadCount} unread`}>{unreadCount}</b>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="me">
        <Avatar name={user.username} src={user.profilePic} />
        <PersonLabel name={user.name} detail={`@${user.username}`} />
        <button className="icon-button" onClick={onLogout} aria-label="Log out" title="Log out">
          <i className="fa-solid fa-right-from-bracket" />
        </button>
      </div>
      <style href="sidebar" precedence="component">{css}</style>
    </aside>
  );
}

const css = `
.sidebar { display: flex; flex-direction: column; min-height: 0; }
.sidebar > .logo { padding: 0.9rem 0.75rem 1.1rem; }

.search {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0 0.25rem 0.75rem;
  padding-left: 0.85rem;
  border: 1px solid var(--line);
  border-radius: 0.8rem;
  background: var(--surface);
  color: var(--muted);
  transition: border-color 0.15s, box-shadow 0.15s;
}
.search:has(input:focus) { border-color: var(--link); box-shadow: 0 0 0 4px var(--ring); }
.search input { flex: 1; min-width: 0; padding: 0.6rem 0; border: 0; outline: 0; background: none; color: var(--ink); font-size: 0.95rem; }
.search button { display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 0.8rem; }
.sidebar-empty { padding: 0.75rem; color: var(--muted); }

.people { flex: 1; display: grid; align-content: start; gap: 2px; overflow-y: auto; padding: 0 0.25rem; }
.person {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.6rem 0.7rem;
  border-radius: 0.9rem;
  text-align: left;
  transition: background 0.15s;
}
.person:hover { background: color-mix(in srgb, var(--surface) 55%, transparent); }
.person[aria-current="true"] { background: var(--surface); }
.person:focus-visible { outline-offset: -2px; }
.person-unread .person-label span { color: var(--ink); font-weight: 600; }
.person-meta { align-self: stretch; display: grid; align-content: start; justify-items: end; gap: 0.2rem; color: var(--muted); font-size: 0.76rem; }
.person-meta b {
  min-width: 1.25rem;
  padding: 0 0.35rem;
  border-radius: 1rem;
  background: var(--amber);
  color: var(--on-amber);
  font-weight: 700;
  line-height: 1.25rem;
  text-align: center;
}
.me { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 0.7rem 0.25rem; }

@media (max-width: 48rem) {
  .me { padding-bottom: calc(var(--badge-space) - 0.75rem); }
}
`;
