import { useState, useEffect, useRef, useCallback } from 'react';
import { subscribeToRoom, updateVideoState } from '../utils/roomUtils';

const SYNC_THRESHOLD = 2; // seconds - if drift is more than this, sync
const SYNC_INTERVAL = 5000; // ms - check sync every 5 seconds

export const useSyncedPlayer = (roomCode, userId, isHost) => {
  const [videoUrl, setVideoUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [roomData, setRoomData] = useState(null);

  const playerRef = useRef(null);
  const syncTimerRef = useRef(null);
  const lastUpdateRef = useRef(Date.now());
  const isLocalUpdateRef = useRef(false);

  // Subscribe to room updates
  useEffect(() => {
    if (!roomCode) return;

    console.log('📡 Subscribing to room updates:', roomCode);

    const unsubscribe = subscribeToRoom(roomCode, (data) => {
      if (!data) {
        console.log('⚠️ Room data is null');
        return;
      }

      console.log('📥 Received room update:', {
        videoUrl: data.videoUrl || '(none)',
        isPlaying: data.isPlaying,
        currentTime: data.currentTime,
        participants: data.participants?.length
      });

      setRoomData(data);

      // Don't update if this was triggered by our own action
      if (isLocalUpdateRef.current) {
        console.log('⏭️ Skipping update (local action)');
        isLocalUpdateRef.current = false;
        return;
      }

      // Update local state from remote
      setVideoUrl(data.videoUrl || '');
      setIsPlaying(data.isPlaying || false);

      // Sync video time if player is ready
      if (playerRef.current && data.currentTime !== undefined) {
        const playerTime = playerRef.current.getCurrentTime();
        const drift = Math.abs(playerTime - data.currentTime);

        // Only seek if drift is significant
        if (drift > SYNC_THRESHOLD) {
          console.log(`🔄 Syncing video - drift: ${drift.toFixed(2)}s`);
          playerRef.current.seekTo(data.currentTime, 'seconds');
        }
      }

      lastUpdateRef.current = Date.now();
    });

    return () => {
      console.log('📡 Unsubscribing from room updates');
      unsubscribe();
    };
  }, [roomCode]);

  // Periodic sync check
  useEffect(() => {
    if (!roomCode || !playerRef.current || !isPlaying) return;

    syncTimerRef.current = setInterval(() => {
      if (playerRef.current && roomData) {
        const playerTime = playerRef.current.getCurrentTime();
        const expectedTime = roomData.currentTime + (Date.now() - lastUpdateRef.current) / 1000;
        const drift = Math.abs(playerTime - expectedTime);

        if (drift > SYNC_THRESHOLD) {
          console.log('Syncing video - drift detected:', drift);
          playerRef.current.seekTo(expectedTime, 'seconds');
        }
      }
    }, SYNC_INTERVAL);

    return () => {
      if (syncTimerRef.current) {
        clearInterval(syncTimerRef.current);
      }
    };
  }, [roomCode, isPlaying, roomData]);

  // Handle play
  const handlePlay = useCallback(() => {
    if (!isHost || !playerRef.current) return;

    const time = playerRef.current.getCurrentTime();
    console.log('▶️ Play triggered by host at', time.toFixed(2) + 's');
    isLocalUpdateRef.current = true;

    updateVideoState(roomCode, videoUrl, true, time)
      .then(() => console.log('✅ Play state synced to Firestore'))
      .catch(err => console.error('❌ Error updating play state:', err));
  }, [roomCode, videoUrl, isHost]);

  // Handle pause
  const handlePause = useCallback(() => {
    if (!isHost || !playerRef.current) return;

    const time = playerRef.current.getCurrentTime();
    console.log('⏸️ Pause triggered by host at', time.toFixed(2) + 's');
    isLocalUpdateRef.current = true;

    updateVideoState(roomCode, videoUrl, false, time)
      .then(() => console.log('✅ Pause state synced to Firestore'))
      .catch(err => console.error('❌ Error updating pause state:', err));
  }, [roomCode, videoUrl, isHost]);

  // Handle seek
  const handleSeek = useCallback((seconds) => {
    if (!isHost) return;

    console.log('⏩ Seek triggered by host to', seconds.toFixed(2) + 's');
    isLocalUpdateRef.current = true;

    updateVideoState(roomCode, videoUrl, isPlaying, seconds)
      .then(() => console.log('✅ Seek state synced to Firestore'))
      .catch(err => console.error('❌ Error updating seek state:', err));
  }, [roomCode, videoUrl, isPlaying, isHost]);

  // Handle video URL change
  const handleVideoUrlChange = useCallback((newUrl) => {
    if (!isHost) return;

    console.log('🎬 Loading new video:', newUrl);
    isLocalUpdateRef.current = true;
    setVideoUrl(newUrl);

    updateVideoState(roomCode, newUrl, false, 0)
      .then(() => console.log('✅ Video URL synced to Firestore'))
      .catch(err => console.error('❌ Error updating video URL:', err));
  }, [roomCode, isHost]);

  return {
    videoUrl,
    isPlaying,
    currentTime,
    playerRef,
    roomData,
    handlePlay,
    handlePause,
    handleSeek,
    handleVideoUrlChange
  };
};
