import { useEffect, useRef, useState } from "react";

/*
  Voice and video calls with WebRTC. Maya calls Omar:
  1. Maya's browser sends an "offer"          (startCall)
  2. Omar accepts and sends back an "answer"  (acceptCall)
  3. Both browsers are connected, and voice and video go directly between them
*/
export default function Call({ socket, selectedUser }) {
  const [otherUser, setOtherUser] = useState(null); // who I am in a call with
  const [isVideo, setIsVideo] = useState(false); // video call or voice call
  const [status, setStatus] = useState(""); // Incoming, Calling…, Connecting… or On call
  const [offer, setOffer] = useState(null); // the offer I received
  const [muted, setMuted] = useState(false); // my microphone is off
  const [cameraOff, setCameraOff] = useState(false); // my camera is off

  const peerRef = useRef(null); // the connection to the other browser
  const mediaRef = useRef(null); // my microphone and camera
  const myVideoRef = useRef(null); // <video> that shows me
  const theirVideoRef = useRef(null); // <video> that plays the other person

  // 1. I press the phone or the camera button
  async function startCall(withVideo) {
    const username = selectedUser.username;
    setOtherUser(username);
    setIsVideo(withVideo);
    setStatus("Calling…");

    try {
      const peer = await createPeer(withVideo);
      const myOffer = await peer.createOffer();
      await sendToOther(peer, username, myOffer, withVideo);
    } catch {
      callFailed(username);
    }
  }

  // 2. I accept a call
  async function acceptCall() {
    setStatus("Connecting…");

    try {
      const peer = await createPeer(isVideo);
      await peer.setRemoteDescription(offer); // save their offer
      const myAnswer = await peer.createAnswer();
      await sendToOther(peer, otherUser, myAnswer, isVideo);
    } catch {
      callFailed(otherUser);
    }
  }

  // 3. Messages from the other person
  useEffect(() => {
    function onCall({ from, type, description, withVideo, reason }) {
      if (type === "offer" && otherUser) {
        socket.emit("call", { to: from, type: "end", reason: "busy" });
      } else if (type === "offer") {
        setOtherUser(from);
        setIsVideo(withVideo);
        setOffer(description);
        setStatus("Incoming");
      } else if (type === "answer" && from === otherUser) {
        peerRef.current.setRemoteDescription(description); // save their answer
      } else if (type === "end" && from === otherUser) {
        closeCall();
        if (reason) alert(`${from} is ${reason}`); // busy or offline
      }
    }

    // They closed the app
    function onOffline({ username }) {
      if (username === otherUser) closeCall();
    }

    socket.on("call", onCall);
    socket.on("userOffline", onOffline);
    return () => {
      socket.off("call", onCall);
      socket.off("userOffline", onOffline);
    };
  }, [otherUser]);

  // Leaving the chat page also ends the call
  useEffect(() => {
    return () => closeCall();
  }, []);

  // Make the connection: send my voice and video, play theirs
  async function createPeer(withVideo) {
    // The STUN server tells my browser its public address
    const peer = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    peerRef.current = peer;

    const media = await navigator.mediaDevices.getUserMedia({ audio: true, video: withVideo });
    mediaRef.current = media;
    media.getTracks().forEach((track) => peer.addTrack(track, media));
    myVideoRef.current.srcObject = media;

    peer.ontrack = (e) => {
      theirVideoRef.current.srcObject = e.streams[0];
    };
    peer.onconnectionstatechange = () => {
      if (peer.connectionState === "connected") setStatus("On call");
      if (peer.connectionState === "failed") closeCall();
    };
    return peer;
  }

  // Send my offer or answer through the socket
  async function sendToOther(peer, username, description, withVideo) {
    await peer.setLocalDescription(description);
    await new Promise((resolve) => setTimeout(resolve, 1000)); // 1 second to find my address
    if (peer.signalingState === "closed") return; // the call already ended

    socket.emit("call", {
      to: username,
      type: description.type, // "offer" or "answer"
      description: peer.localDescription,
      withVideo,
    });
  }

  // Turn my microphone off or on
  function toggleMute() {
    const micTrack = mediaRef.current.getAudioTracks()[0];
    micTrack.enabled = muted; // if it is muted now, enable it
    setMuted(!muted);
  }

  // Turn my camera off or on (the voice continues)
  function toggleCamera() {
    const cameraTrack = mediaRef.current.getVideoTracks()[0];
    cameraTrack.enabled = cameraOff; // if it is off now, enable it
    setCameraOff(!cameraOff);
  }

  function hangUp() {
    socket.emit("call", { to: otherUser, type: "end" });
    closeCall();
  }

  function closeCall() {
    peerRef.current?.close();
    mediaRef.current?.getTracks().forEach((track) => track.stop()); // microphone and camera off
    setOtherUser(null);
    setMuted(false);
    setCameraOff(false);
  }

  function callFailed(username) {
    const alreadyEnded = peerRef.current?.signalingState === "closed";
    socket.emit("call", { to: username, type: "end" });
    closeCall();
    if (!alreadyEnded) alert("Call failed. Please allow the microphone and camera.");
  }

  // Not in a call: show the two call buttons when a chat is open
  if (!otherUser) {
    return (
      <div className="call-buttons">
        {selectedUser && (
          <>
            <button className="icon-button" onClick={() => startCall(false)} aria-label={`Voice call ${selectedUser.username}`}>
              <i className="fa-solid fa-phone" />
            </button>
            <button className="icon-button" onClick={() => startCall(true)} aria-label={`Video call ${selectedUser.username}`}>
              <i className="fa-solid fa-video" />
            </button>
          </>
        )}
        <style href="call" precedence="component">{css}</style>
      </div>
    );
  }

  // In a call: a small box for voice, a big one for video
  const showVideo = isVideo && status !== "Incoming";

  return (
    <div className={showVideo ? "call call-video" : "call"}>
      {/* A voice call also plays through this <video>, it is just hidden */}
      <video className="their-video" ref={theirVideoRef} autoPlay playsInline />
      <video className="my-video" ref={myVideoRef} autoPlay playsInline muted />

      <div className="call-bar">
        <span>
          <strong>{otherUser}</strong> {status} {isVideo ? "(video)" : "(voice)"}
        </span>
        {status === "Incoming" && <button onClick={acceptCall}>Accept</button>}
        {status === "On call" && (
          <button className={muted ? "call-off" : ""} onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
            <i className={muted ? "fa-solid fa-microphone-slash" : "fa-solid fa-microphone"} />
          </button>
        )}
        {status === "On call" && isVideo && (
          <button className={cameraOff ? "call-off" : ""} onClick={toggleCamera} aria-label={cameraOff ? "Start video" : "Stop video"}>
            <i className={cameraOff ? "fa-solid fa-video-slash" : "fa-solid fa-video"} />
          </button>
        )}
        <button className="call-end" onClick={hangUp}>End</button>
      </div>
      <style href="call" precedence="component">{css}</style>
    </div>
  );
}

const css = `
.call-buttons { position: fixed; top: 1.6rem; right: 1.75rem; display: flex; }
.chat .conversation-top { padding-right: 7rem; }

.call {
  position: fixed;
  top: 1.25rem;
  right: 1.25rem;
  z-index: 10;
  max-width: calc(100% - 2.5rem);
  overflow: hidden;
  border-radius: 1.1rem;
  background: #0f4a3c;
  color: #fff;
}
.call-bar { display: flex; align-items: center; gap: 0.6rem; padding: 0.7rem 0.7rem 0.7rem 1.1rem; overflow-wrap: anywhere; }
.call-bar span { flex: 1; }
.call-bar button { padding: 0.45rem 0.9rem; border-radius: 0.7rem; background: #1f8f60; font-weight: 600; }
.call-bar .call-off { background: #fff; color: #0f4a3c; }
.call-bar .call-end { background: #c9402c; }
.call video { position: absolute; width: 1px; height: 1px; opacity: 0; }

.call-video { --bar-bottom: calc(var(--badge-space) - 1.25rem); inset: 1.25rem; display: flex; flex-direction: column; max-width: none; }
.call-video .their-video { position: static; flex: 1; width: 100%; min-height: 0; opacity: 1; background: #08261f; object-fit: contain; }
.call-video .call-bar { padding-bottom: var(--bar-bottom); }
.call-video .my-video {
  right: 1rem;
  bottom: calc(var(--bar-bottom) + 4.05rem);
  width: clamp(6.5rem, 18vw, 13rem);
  height: auto;
  border: 2px solid #fff;
  border-radius: 0.9rem;
  opacity: 1;
  transform: scaleX(-1); /* like a mirror */
}

@media (max-width: 48rem) {
  .call-buttons { top: 0.75rem; right: 0.9rem; }
  .call-video { --bar-bottom: var(--badge-space); inset: 0; border-radius: 0; }
}
`;
