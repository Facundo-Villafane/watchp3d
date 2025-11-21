import React, { useState } from 'react';

export default function RoomControls({ roomCode, isHost, onVideoUrlChange, onLeaveRoom, participants }) {
  const [videoInput, setVideoInput] = useState('');
  const [showParticipants, setShowParticipants] = useState(false);

  const handleSetVideo = (e) => {
    e.preventDefault();
    if (videoInput.trim() && isHost) {
      onVideoUrlChange(videoInput.trim());
    }
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
    // Could add a toast notification here
  };

  return (
    <>
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 bg-gray-900/90 backdrop-blur-sm text-white p-4 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          {/* Room info */}
          <div className="flex items-center gap-4">
            <div>
              <div className="text-xs text-gray-400">Room Code</div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-wider">{roomCode}</span>
                <button
                  onClick={copyRoomCode}
                  className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded transition"
                  title="Copy room code"
                >
                  Copy
                </button>
              </div>
            </div>

            <div className="h-8 w-px bg-gray-700"></div>

            <div>
              <div className="text-xs text-gray-400">Role</div>
              <div className="text-sm font-semibold">
                {isHost ? '👑 Host' : '👤 Participant'}
              </div>
            </div>
          </div>

          {/* Video input (host only) */}
          {isHost && (
            <form onSubmit={handleSetVideo} className="flex gap-2 flex-1 max-w-xl">
              <input
                type="text"
                placeholder="Paste YouTube URL or video link..."
                value={videoInput}
                onChange={(e) => setVideoInput(e.target.value)}
                className="flex-1 bg-gray-800 text-white placeholder-gray-400 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="submit"
                disabled={!videoInput.trim()}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed px-6 py-2 rounded-lg font-semibold transition"
              >
                Load Video
              </button>
            </form>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowParticipants(!showParticipants)}
              className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg font-semibold transition relative"
            >
              👥 Participants
              <span className="ml-2 bg-purple-600 rounded-full px-2 py-0.5 text-xs">
                {participants?.length || 0}
              </span>
            </button>

            <button
              onClick={onLeaveRoom}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold transition"
            >
              Leave
            </button>
          </div>
        </div>
      </div>

      {/* Participants panel */}
      {showParticipants && (
        <div className="absolute top-20 right-4 bg-gray-800/95 backdrop-blur-sm rounded-lg shadow-2xl p-4 z-10 w-64">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-semibold">Participants</h3>
            <button
              onClick={() => setShowParticipants(false)}
              className="text-gray-400 hover:text-white transition"
            >
              ✕
            </button>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {participants?.map((participant, index) => (
              <div
                key={participant.id}
                className="flex items-center justify-between bg-gray-700/50 rounded-lg p-2"
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-sm font-semibold">
                    {index + 1}
                  </div>
                  <div className="text-sm text-gray-300">
                    User {participant.id.slice(0, 6)}
                  </div>
                </div>
                {participant.isHost && (
                  <span className="text-xs bg-yellow-600 px-2 py-1 rounded">Host</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions overlay (bottom) */}
      <div className="absolute bottom-4 left-4 bg-gray-900/80 backdrop-blur-sm text-white text-xs p-3 rounded-lg z-10 max-w-xs">
        <div className="font-semibold mb-1">Camera Controls</div>
        <div className="text-gray-300 space-y-0.5">
          <div>🖱️ Left click + drag to rotate</div>
          <div>🖱️ Right click + drag to pan</div>
          <div>🖱️ Scroll to zoom</div>
        </div>
      </div>
    </>
  );
}
