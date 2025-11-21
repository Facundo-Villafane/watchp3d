import React, { useState } from 'react';

export default function RoomLobby({ onCreateRoom, onJoinRoom }) {
  const [roomCode, setRoomCode] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateRoom = async () => {
    setLoading(true);
    setError('');
    console.log('🔘 RoomLobby: Create room button clicked');

    try {
      console.log('🔘 RoomLobby: Calling onCreateRoom...');
      await onCreateRoom(isPrivate);
      console.log('🔘 RoomLobby: onCreateRoom completed successfully');
    } catch (err) {
      console.error('🔘 RoomLobby: Error in handleCreateRoom:', err);
      setError('Failed to create room: ' + err.message);
    } finally {
      console.log('🔘 RoomLobby: Setting loading to false');
      setLoading(false);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!roomCode.trim()) {
      setError('Please enter a room code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onJoinRoom(roomCode.toUpperCase());
    } catch (err) {
      setError('Failed to join room: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-800 rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Watch Party 3D</h1>
          <p className="text-gray-400">Watch videos together in a virtual room</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-200 text-sm">
            {error}
          </div>
        )}

        {/* Create Room Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Create a Room</h2>

          <div className="mb-4">
            <label className="flex items-center text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="mr-2 w-4 h-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"
                disabled={loading}
              />
              <span>Private room</span>
            </label>
          </div>

          <button
            onClick={handleCreateRoom}
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition duration-200 transform hover:scale-105 active:scale-95"
          >
            {loading ? 'Creating...' : 'Create New Room'}
          </button>
        </div>

        {/* Divider */}
        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-gray-800 text-gray-400">OR</span>
          </div>
        </div>

        {/* Join Room Section */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Join a Room</h2>

          <form onSubmit={handleJoinRoom}>
            <input
              type="text"
              placeholder="Enter room code (e.g., ABC123)"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              maxLength={6}
              disabled={loading}
              className="w-full bg-gray-700 text-white placeholder-gray-400 border border-gray-600 rounded-lg py-3 px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />

            <button
              type="submit"
              disabled={loading || !roomCode.trim()}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition duration-200 transform hover:scale-105 active:scale-95"
            >
              {loading ? 'Joining...' : 'Join Room'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
