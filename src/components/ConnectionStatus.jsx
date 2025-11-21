import React, { useState, useEffect } from 'react';

export default function ConnectionStatus({ roomData, isHost }) {
  const [isVisible, setIsVisible] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  useEffect(() => {
    if (roomData) {
      setConnectionStatus('connected');

      // Auto-hide after 3 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [roomData]);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-20 right-4 bg-gray-800/80 hover:bg-gray-700/80 text-white px-3 py-2 rounded-lg text-xs z-10 transition"
        title="Show connection status"
      >
        📊 Status
      </button>
    );
  }

  return (
    <div className="fixed bottom-20 right-4 bg-gray-800/95 backdrop-blur-sm text-white p-4 rounded-lg shadow-2xl z-10 w-80 border border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">Connection Status</h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-400 hover:text-white transition text-xs"
        >
          ✕
        </button>
      </div>

      <div className="space-y-2 text-xs">
        {/* Connection Status */}
        <div className="flex items-center justify-between bg-gray-700/50 rounded p-2">
          <span className="text-gray-300">Firebase</span>
          <span className={`flex items-center gap-1 ${
            connectionStatus === 'connected' ? 'text-green-400' : 'text-yellow-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' : 'bg-yellow-400'
            }`}></span>
            {connectionStatus === 'connected' ? 'Connected' : 'Connecting...'}
          </span>
        </div>

        {/* Room Info */}
        {roomData && (
          <>
            <div className="flex items-center justify-between bg-gray-700/50 rounded p-2">
              <span className="text-gray-300">Participants</span>
              <span className="text-purple-400 font-semibold">
                {roomData.participants?.length || 0}
              </span>
            </div>

            <div className="flex items-center justify-between bg-gray-700/50 rounded p-2">
              <span className="text-gray-300">Role</span>
              <span className={isHost ? 'text-yellow-400' : 'text-blue-400'}>
                {isHost ? '👑 Host' : '👤 Guest'}
              </span>
            </div>

            <div className="flex items-center justify-between bg-gray-700/50 rounded p-2">
              <span className="text-gray-300">Video</span>
              <span className={roomData.videoUrl ? 'text-green-400' : 'text-gray-500'}>
                {roomData.videoUrl ? '✓ Loaded' : '- None'}
              </span>
            </div>

            {roomData.videoUrl && (
              <div className="flex items-center justify-between bg-gray-700/50 rounded p-2">
                <span className="text-gray-300">Playback</span>
                <span className={roomData.isPlaying ? 'text-green-400' : 'text-gray-400'}>
                  {roomData.isPlaying ? '▶️ Playing' : '⏸️ Paused'}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-700 text-xs text-gray-400">
        💡 Tip: Check browser console for detailed logs
      </div>
    </div>
  );
}
