import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { db } from '../firebase';

// Generate unique room code (6 alphanumeric characters)
export const generateRoomCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Create a new room
export const createRoom = async (hostId, isPrivate = false) => {
  console.log('📝 roomUtils.createRoom: Starting...', { hostId, isPrivate });

  const roomCode = generateRoomCode();
  console.log('📝 roomUtils.createRoom: Generated room code:', roomCode);

  const roomRef = doc(db, 'rooms', roomCode);
  console.log('📝 roomUtils.createRoom: Created Firestore reference');

  const now = Date.now();

  const roomData = {
    code: roomCode,
    hostId: hostId,
    isPrivate: isPrivate,
    videoUrl: '',
    isPlaying: false,
    currentTime: 0,
    lastUpdateTime: now,
    participants: [
      {
        id: hostId,
        joinedAt: now,
        isHost: true
      }
    ],
    createdAt: now
  };

  console.log('📝 roomUtils.createRoom: Room data prepared:', roomData);
  console.log('📝 roomUtils.createRoom: Calling setDoc...');

  try {
    // Add timeout to detect if Firestore is not responding
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Firestore timeout - Check your Firestore rules in Firebase Console')), 10000)
    );

    await Promise.race([
      setDoc(roomRef, roomData),
      timeoutPromise
    ]);

    console.log('📝 roomUtils.createRoom: setDoc successful!');
  } catch (error) {
    console.error('📝 roomUtils.createRoom: setDoc failed:', error);
    console.error('💡 Hint: Go to Firebase Console → Firestore → Rules and allow read/write access');
    throw error;
  }

  console.log('📝 roomUtils.createRoom: Returning room code:', roomCode);
  return roomCode;
};

// Join existing room
export const joinRoom = async (roomCode, userId) => {
  const roomRef = doc(db, 'rooms', roomCode);
  const roomSnap = await getDoc(roomRef);

  if (!roomSnap.exists()) {
    throw new Error('Room not found');
  }

  const participant = {
    id: userId,
    joinedAt: Date.now(),
    isHost: false
  };

  await updateDoc(roomRef, {
    participants: arrayUnion(participant)
  });

  return roomSnap.data();
};

// Leave room
export const leaveRoom = async (roomCode, userId) => {
  const roomRef = doc(db, 'rooms', roomCode);
  const roomSnap = await getDoc(roomRef);

  if (!roomSnap.exists()) return;

  const roomData = roomSnap.data();
  const participant = roomData.participants.find(p => p.id === userId);

  if (participant) {
    await updateDoc(roomRef, {
      participants: arrayRemove(participant)
    });
  }
};

// Update video state
export const updateVideoState = async (roomCode, videoUrl, isPlaying, currentTime) => {
  const roomRef = doc(db, 'rooms', roomCode);

  await updateDoc(roomRef, {
    videoUrl: videoUrl || '',
    isPlaying: isPlaying,
    currentTime: currentTime,
    lastUpdateTime: Date.now()
  });
};

// Subscribe to room updates
export const subscribeToRoom = (roomCode, callback) => {
  const roomRef = doc(db, 'rooms', roomCode);

  return onSnapshot(roomRef, (doc) => {
    if (doc.exists()) {
      callback(doc.data());
    } else {
      callback(null);
    }
  });
};
