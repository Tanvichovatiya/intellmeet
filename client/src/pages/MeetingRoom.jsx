import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getMeetingByRoom, getMessages, sendMessage } from "../api/meetingsApi";
import { connectSocket, disconnectSocket } from "../lib/socket";
import { useAuthStore } from "../store/authStore";
import Alert from "../components/ui/Alert";
import Spinner from "../components/ui/Spinner";

export default function MeetingRoom() {
  const { roomId } = useParams();
  const user = useAuthStore((s) => s.user);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const socketRef = useRef(null);
  const remoteSocketRef = useRef(null);

  const [meeting, setMeeting] = useState(null);
  const [error, setError] = useState("");
  const [chat, setChat] = useState([]);
  const [message, setMessage] = useState("");
  const [mediaOn, setMediaOn] = useState(false);

  useEffect(() => {
    let stream;
    const socket = connectSocket();
    socketRef.current = socket;

    const setup = async () => {
      try {
        const { data } = await getMeetingByRoom(roomId);
        setMeeting(data.meeting);

        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        setMediaOn(true);

        const pc = new RTCPeerConnection({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
        });
        pcRef.current = pc;
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));

        pc.ontrack = (e) => {
          if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0];
        };

        pc.onicecandidate = (e) => {
          if (e.candidate && remoteSocketRef.current) {
            socket.emit("webrtc:ice-candidate", {
              roomId,
              targetSocketId: remoteSocketRef.current,
              payload: e.candidate,
            });
          }
        };

        socket.emit("meeting:join", { roomId, displayName: user?.name }, async (res) => {
          if (!res?.success) {
            setError(res?.message || "Could not join room");
            return;
          }
          const msgs = await getMessages(data.meeting._id, { limit: 50 });
          setChat(msgs.data.data || []);
        });

        socket.on("meeting:participant-joined", async ({ socketId }) => {
          remoteSocketRef.current = socketId;
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit("webrtc:offer", { roomId, targetSocketId: socketId, payload: offer });
        });

        socket.on("webrtc:offer", async ({ from, payload }) => {
          remoteSocketRef.current = from;
          await pc.setRemoteDescription(payload);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit("webrtc:answer", { roomId, targetSocketId: from, payload: answer });
        });

        socket.on("webrtc:answer", async ({ payload }) => {
          await pc.setRemoteDescription(payload);
        });

        socket.on("webrtc:ice-candidate", async ({ payload }) => {
          try {
            await pc.addIceCandidate(payload);
          } catch {
            /* ignore */
          }
        });

        socket.on("chat:message", (msg) => {
          setChat((c) => [...c, msg]);
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to join meeting");
      }
    };

    setup();

    return () => {
      socket.emit("meeting:leave", { roomId });
      disconnectSocket();
      stream?.getTracks().forEach((t) => t.stop());
      pcRef.current?.close();
    };
  }, [roomId, user?.name]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim() || !meeting) return;
    const content = message.trim();
    setMessage("");
    try {
      await sendMessage(meeting._id, { content });
      socketRef.current?.emit("chat:message", {
        meetingId: meeting._id,
        roomId,
        content,
      });
    } catch {
      setError("Failed to send message");
    }
  };

  if (!meeting && !error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      <section className="flex-1 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">{meeting?.title || "Meeting"}</h1>
          <Link to="/meetings" className="btn-secondary text-sm">
            Leave
          </Link>
        </div>
        <Alert message={error} />
        <div className="grid gap-4 sm:grid-cols-2">
          <video ref={localVideoRef} autoPlay muted playsInline className="aspect-video w-full rounded-xl bg-slate-900" />
          <video ref={remoteVideoRef} autoPlay playsInline className="aspect-video w-full rounded-xl bg-slate-900" />
        </div>
        {!mediaOn && <p className="text-sm text-amber-400">Allow camera/mic when prompted.</p>}
      </section>

      <aside className="card flex h-[400px] w-full flex-col lg:w-80">
        <h2 className="mb-3 font-semibold text-white">Chat</h2>
        <ul className="flex-1 space-y-2 overflow-y-auto text-sm">
          {chat.map((m) => (
            <li key={m._id || m.createdAt} className="rounded-lg bg-slate-800/50 px-3 py-2">
              <span className="font-medium text-brand-300">{m.sender?.name || "User"}: </span>
              {m.content}
            </li>
          ))}
        </ul>
        <form onSubmit={handleSend} className="mt-3 flex gap-2">
          <input className="input-field flex-1" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Message..." />
          <button type="submit" className="btn-primary">
            Send
          </button>
        </form>
      </aside>
    </div>
  );
}
