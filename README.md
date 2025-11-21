# Watch Party 3D

A real-time synchronized video watching experience in a 3D virtual room. Watch YouTube videos together with friends in an immersive 3D environment!

## Features

- **3D Virtual Room**: Navigate a virtual space with a shared screen using Three.js
- **Real-time Synchronization**: Video playback syncs across all participants automatically
- **Room System**: Create private/public rooms with unique 6-character codes
- **Host Controls**: Room host can control video playback and URL
- **Multi-platform Support**: Works with YouTube and other video sources via react-player
- **Anonymous Auth**: Quick join without account creation
- **Participant List**: See who's watching with you
- **Verbose Logging**: Detailed console logs with emojis for easy debugging
- **Connection Status Panel**: Real-time status display in the UI

## Tech Stack

- **Frontend**: React 18 + Vite
- **3D Graphics**: Three.js with React Three Fiber & Drei
- **Video Player**: react-player
- **Backend**: Firebase (Firestore + Auth)
- **Styling**: Tailwind CSS

## Project Structure

```
watchparty3d/
├── src/
│   ├── components/
│   │   ├── VirtualRoom.jsx        # 3D room with video screen
│   │   ├── RoomLobby.jsx          # Room creation/join UI
│   │   ├── RoomControls.jsx       # In-room controls & participants
│   │   └── ConnectionStatus.jsx   # Real-time status panel
│   ├── hooks/
│   │   └── useSyncedPlayer.js     # Video synchronization logic
│   ├── utils/
│   │   └── roomUtils.js           # Firestore operations
│   ├── firebase.js                # Firebase configuration
│   ├── App.jsx                    # Main app component
│   ├── main.jsx                   # Entry point
│   └── index.css                  # Global styles
├── Documentation/
│   ├── README.md                  # This file
│   ├── SETUP_QUICK_START.md       # Quick start guide
│   └── DEBUG_GUIDE.md             # Debugging & logging guide
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing one)
3. Enable **Firestore Database**:
   - Go to Firestore Database
   - Click "Create database"
   - Start in **test mode** (for development)
   - Choose a location

4. Enable **Anonymous Authentication**:
   - Go to Authentication
   - Click "Get started"
   - Go to "Sign-in method" tab
   - Enable "Anonymous"

5. Get your Firebase configuration:
   - Go to Project Settings (gear icon)
   - Scroll down to "Your apps"
   - Click the web icon (</>)
   - Register your app
   - Copy the configuration object

### 3. Configure Firebase in Your App

Option A: Update `src/firebase.js` directly:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};
```

Option B: Use environment variables (recommended for production):

1. Copy `.env.example` to `.env`
2. Fill in your Firebase credentials
3. Update `src/firebase.js` to use `import.meta.env` variables

### 4. Firestore Security Rules (Optional but Recommended)

In Firebase Console > Firestore Database > Rules, update to:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /rooms/{roomId} {
      // Allow read for anyone
      allow read: if true;

      // Allow create for authenticated users
      allow create: if request.auth != null;

      // Allow update/delete only for host
      allow update, delete: if request.auth != null &&
        request.auth.uid == resource.data.hostId;
    }
  }
}
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 6. Build for Production

```bash
npm run build
npm run preview  # Preview production build
```

## Usage

### Creating a Room

1. Click "Create New Room"
2. Optionally check "Private room"
3. Share the generated room code with friends

### Joining a Room

1. Get the room code from a friend
2. Enter it in the "Join a Room" section
3. Click "Join Room"

### Watching Videos

1. As the **host**, paste a video URL (YouTube, etc.) in the top bar
2. Click "Load Video"
3. Use the video controls - they sync for everyone!

### 3D Navigation

- **Left click + drag**: Rotate camera
- **Right click + drag**: Pan camera
- **Scroll wheel**: Zoom in/out

## Debugging & Monitoring

### Console Logs

The app includes verbose logging with emojis for easy identification:

- 🔌 Firebase connection
- 🏠 Room creation
- 🚪 Joining rooms
- 📡 Real-time updates
- ▶️⏸️ Video controls
- 🔄 Auto-sync events

**To view logs**: Open browser DevTools (F12) → Console tab

### Connection Status Panel

A real-time status panel appears in the bottom-right corner showing:
- Firebase connection status
- Number of participants
- Your role (Host/Guest)
- Video and playback state

The panel auto-hides after 3 seconds. Click "📊 Status" to show it again.

### Full Debug Guide

See [DEBUG_GUIDE.md](DEBUG_GUIDE.md) for:
- Complete log reference
- Troubleshooting steps
- Error diagnosis
- Flow diagrams

## Firestore Data Structure

```javascript
// Collection: rooms
{
  [roomCode]: {
    code: string,              // 6-character room code
    hostId: string,            // User ID of host
    isPrivate: boolean,        // Private or public room
    videoUrl: string,          // Current video URL
    isPlaying: boolean,        // Playback state
    currentTime: number,       // Video timestamp (seconds)
    lastUpdateTime: timestamp, // Last sync update
    participants: [            // Array of participants
      {
        id: string,
        joinedAt: timestamp,
        isHost: boolean
      }
    ],
    createdAt: timestamp
  }
}
```

## Synchronization Logic

The app uses a drift-correction algorithm:

1. **Real-time Updates**: Firestore listeners detect play/pause/seek events
2. **Periodic Sync**: Every 5 seconds, clients check if their playback has drifted
3. **Threshold**: If drift > 2 seconds, client automatically re-syncs
4. **Host Authority**: Only the host can change video URL and control playback

## Troubleshooting

### "Room not found" error
- Double-check the room code
- The room may have expired (no cleanup implemented yet)

### Video won't play
- Ensure the URL is from a supported source (YouTube works best)
- Check browser console for CORS or embedding errors

### Sync issues
- Check your internet connection
- Verify Firestore rules allow reads/writes
- Check browser console for Firebase errors

### 3D room not loading
- Ensure WebGL is supported in your browser
- Try a different browser (Chrome/Firefox recommended)
- Check console for Three.js errors

## Known Limitations

- No room persistence/cleanup (rooms stay forever)
- No user nicknames/avatars
- No chat functionality
- No volume sync (each user controls their own volume)
- No mobile optimization

## Future Enhancements

- [ ] Room expiration/cleanup
- [ ] User profiles and avatars
- [ ] In-room text/voice chat
- [ ] Multiple video sources
- [ ] Playlist support
- [ ] Mobile responsive design
- [ ] Custom room themes
- [ ] Screen sharing

## License

MIT

## Contributing

Feel free to open issues and pull requests!
