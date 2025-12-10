// src/components/GameDashboard.jsx
import React, { useState, useEffect } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";
import "./GameDashboard.css";

export default function GameDashboard() {
  const { user, logout } = useAuth();
  const [currentRoom, setCurrentRoom] = useState(null); // { id, roomCode, status }
  const [players, setPlayers] = useState([]);
  const [joinCode, setJoinCode] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const email = user?.email;

  const handleCreateRoom = async () => {
    if (!email) return;
    setStatusMessage("Creating room...");
    try {
      const res = await api.post("/game/create", null, {
        params: { email },
      });
      const apiRes = res.data;
      if (apiRes.success) {
        setCurrentRoom(apiRes.data);
        setStatusMessage(apiRes.message || "Room created");
        setPlayers([]); // reset
      } else {
        setStatusMessage(apiRes.message || "Failed to create room");
      }
    } catch (err) {
      console.error(err);
      setStatusMessage("Error creating room");
    }
  };

  const handleJoinRoom = async () => {
    if (!email || !joinCode.trim()) return;
    setStatusMessage("Joining room...");
    try {
      const res = await api.post("/game/join", null, {
        params: { roomCode: joinCode.trim(), email },
      });
      const apiRes = res.data;
      if (apiRes.success) {
        setCurrentRoom((prev) => ({
          ...(prev || {}),
          roomCode: joinCode.trim(),
        }));
        setStatusMessage(apiRes.message || "Joined room");
        await fetchPlayers(joinCode.trim());
      } else {
        setStatusMessage(apiRes.message || "Failed to join room");
      }
    } catch (err) {
      console.error(err);
      setStatusMessage("Error joining room");
    }
  };

  const fetchPlayers = async (roomCodeOverride) => {
    const code = roomCodeOverride || currentRoom?.roomCode;
    if (!code) return;
    try {
      const res = await api.get("/game/players", {
        params: { roomCode: code },
      });
      const apiRes = res.data;
      if (apiRes.success) {
        setPlayers(apiRes.data || []);
      } else {
        setStatusMessage(apiRes.message || "Failed to fetch players");
      }
    } catch (err) {
      console.error(err);
      setStatusMessage("Error fetching players");
    }
  };

  const handleLeaveRoom = async () => {
    if (!email || !currentRoom?.roomCode) return;
    setStatusMessage("Leaving room...");
    try {
      const res = await api.post("/game/leave", null, {
        params: { roomCode: currentRoom.roomCode, email },
      });
      const apiRes = res.data;
      if (apiRes.success) {
        setCurrentRoom(null);
        setPlayers([]);
        setStatusMessage(apiRes.message || "Left room");
      } else {
        setStatusMessage(apiRes.message || "Failed to leave room");
      }
    } catch (err) {
      console.error(err);
      setStatusMessage("Error leaving room");
    }
  };

  // Optional: auto-refresh players every few seconds when in a room
  useEffect(() => {
    if (!currentRoom?.roomCode) return;
    fetchPlayers();

    const interval = setInterval(fetchPlayers, 5000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRoom?.roomCode]);

  return (
    <div className="dashboard-root">
      <header className="dashboard-header">
        <div>
          <h1>WordBlitz Lobby ⚡</h1>
          <p>Logged in as <strong>{user?.name || user?.email}</strong></p>
        </div>
        <button className="secondary-btn" onClick={logout}>
          Logout
        </button>
      </header>

      <div className="dashboard-grid">
        {/* LEFT: Room actions */}
        <section className="card">
          <h2>Room Controls</h2>
          <p className="muted">
            Create a new room or join an existing one using a room code.
          </p>

          <div className="room-actions">
            <button className="primary-btn full" onClick={handleCreateRoom}>
              + Create New Room
            </button>

            <div className="join-wrapper">
              <input
                placeholder="Enter room code to join"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
              />
              <button className="secondary-btn" onClick={handleJoinRoom}>
                Join
              </button>
            </div>
          </div>

          {currentRoom && (
            <div className="current-room">
              <h3>Current Room</h3>
              <p>
                <span className="label">Code:</span>{" "}
                <span className="code">{currentRoom.roomCode}</span>
              </p>
              <p>
                <span className="label">Status:</span>{" "}
                <span className="status">{currentRoom.status}</span>
              </p>

              <button className="danger-btn" onClick={handleLeaveRoom}>
                Leave Room
              </button>
            </div>
          )}

          {statusMessage && (
            <p className="status-message">{statusMessage}</p>
          )}
        </section>

        {/* RIGHT: Players list */}
        <section className="card">
          <h2>Players in Room</h2>
          {!currentRoom?.roomCode ? (
            <p className="muted">Create or join a room to see players.</p>
          ) : (
            <>
              <div className="players-header">
                <span>{players.length} player(s)</span>
                <button
                  className="tiny-btn"
                  onClick={() => fetchPlayers()}
                >
                  Refresh
                </button>
              </div>
              <ul className="players-list">
                {players.length === 0 ? (
                  <li className="muted">No players yet.</li>
                ) : (
                  players.map((p) => (
                    <li key={p.id}>
                      <span className="player-email">{p.email}</span>
                      <span className="player-score">
                        Score: {p.score}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </>
          )}
        </section>
      </div>

      {/* Placeholder for future gameplay UI */}
      <section className="card mt">
        <h2>Game Area (Coming Next)</h2>
        <p className="muted">
          Once your WebSocket real-time game logic is ready, this section
          will show the 5-second word rounds, timer, input box, and live updates.
        </p>
      </section>
    </div>
  );
}
