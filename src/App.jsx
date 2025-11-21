import React, { useState, useEffect } from 'react';
import { signInAnonymous, auth } from './firebase';
import { createRoom, joinRoom, leaveRoom } from './utils/roomUtils';
import { useSyncedPlayer } from './hooks/useSyncedPlayer';
import RoomLobby from './components/RoomLobby';
import VirtualRoom from './components/VirtualRoom';
import RoomControls from './components/RoomControls';
import ConnectionStatus from './components/ConnectionStatus';

function App() {
  const [user, setUser] = useState(null);
  const [currentRoomCode, setCurrentRoomCode] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingStatus, setLoadingStatus] = useState('Initializing...');

  // Authenticate user on mount
  useEffect(() => {
    const authenticateUser = async () => {
      try {
        setLoadingStatus('Connecting to Firebase...');
        console.log('🔌 Connecting to Firebase...');

        // Check if already authenticated
        const currentUser = auth.currentUser;
        if (currentUser) {
          console.log('✅ Already authenticated:', currentUser.uid);
          setLoadingStatus('Already authenticated!');
          setUser(currentUser);
        } else {
          setLoadingStatus('Authenticating anonymously...');
          console.log('🔐 Signing in anonymously...');
          const user = await signInAnonymous();
          console.log('✅ Authenticated successfully:', user.uid);
          setLoadingStatus('Authentication successful!');
          setUser(user);
        }

        setLoadingStatus('Loading complete!');
        console.log('🎉 Ready to use Watch Party 3D!');
      } catch (error) {
        console.error('❌ Authentication error:', error);
        setLoadingStatus('Error: ' + error.message);
      } finally {
        setTimeout(() => setLoading(false), 500); // Small delay to show final status
      }
    };

    authenticateUser();

    // Listen for auth state changes
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        console.log('🔄 Auth state changed:', user.uid);
        setUser(user);
      }
    });

    return () => unsubscribe();
  }, []);

  // Use synced player hook
  const {
    videoUrl,
    isPlaying,
    playerRef,
    roomData,
    handlePlay,
    handlePause,
    handleSeek,
    handleVideoUrlChange
  } = useSyncedPlayer(currentRoomCode, user?.uid, isHost);

  // Handle room creation
  const handleCreateRoom = async (isPrivate) => {
    if (!user) return;

    try {
      console.log('🏠 Creating new room...', { isPrivate, userId: user.uid });
      const roomCode = await createRoom(user.uid, isPrivate);
      console.log('✅ Room created successfully:', roomCode);
      setCurrentRoomCode(roomCode);
      setIsHost(true);
      console.log('👑 You are now the host of room:', roomCode);
    } catch (error) {
      console.error('❌ Error creating room:', error);
      throw error;
    }
  };

  // Handle joining room
  const handleJoinRoom = async (roomCode) => {
    if (!user) return;

    try {
      console.log('🚪 Joining room:', roomCode, '| User:', user.uid);
      await joinRoom(roomCode, user.uid);
      console.log('✅ Successfully joined room:', roomCode);
      setCurrentRoomCode(roomCode);
      setIsHost(false);
      console.log('👤 You joined as a participant');
    } catch (error) {
      console.error('❌ Error joining room:', error);
      throw error;
    }
  };

  // Handle leaving room
  const handleLeaveRoom = async () => {
    if (!user || !currentRoomCode) return;

    try {
      await leaveRoom(currentRoomCode, user.uid);
      setCurrentRoomCode(null);
      setIsHost(false);
    } catch (error) {
      console.error('Error leaving room:', error);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="mb-6">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500"></div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Watch Party 3D</h2>
          <p className="text-purple-300 text-lg animate-pulse">{loadingStatus}</p>
          <div className="mt-6 text-gray-400 text-sm">
            <p>Check the console for detailed logs</p>
          </div>
        </div>
      </div>
    );
  }

  // Show lobby if not in a room
  if (!currentRoomCode) {
    return (
      <RoomLobby
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
      />
    );
  }

  // Show virtual room
  return (
    <div className="relative w-full h-screen bg-gray-900">
      <RoomControls
        roomCode={currentRoomCode}
        isHost={isHost}
        onVideoUrlChange={handleVideoUrlChange}
        onLeaveRoom={handleLeaveRoom}
        participants={roomData?.participants || []}
      />

      <ConnectionStatus roomData={roomData} isHost={isHost} />

      <VirtualRoom
        videoUrl={videoUrl}
        isPlaying={isPlaying}
        onPlay={handlePlay}
        onPause={handlePause}
        onSeek={handleSeek}
        playerRef={playerRef}
      />
    </div>
  );
}

export default App;
