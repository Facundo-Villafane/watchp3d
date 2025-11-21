# Quick Start Guide

## 1. Install Dependencies

```bash
npm install
```

## 2. Set Up Firebase (Required)

### Create Firebase Project

1. Visit [Firebase Console](https://console.firebase.google.com/)
2. Create new project or select existing
3. Enable **Firestore Database** (Start in test mode)
4. Enable **Anonymous Authentication**

### Get Firebase Config

1. Project Settings → Your apps → Web app
2. Copy the config object
3. Paste into `src/firebase.js` (replace the placeholder config)

```javascript
// In src/firebase.js - Replace this:
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",                              // ← Replace
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",       // ← Replace
  projectId: "YOUR_PROJECT_ID",                        // ← Replace
  storageBucket: "YOUR_PROJECT_ID.appspot.com",        // ← Replace
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",       // ← Replace
  appId: "YOUR_APP_ID"                                 // ← Replace
};
```

## 3. Run the App

```bash
npm run dev
```

Open http://localhost:5173

## 4. Test It Out

1. **Create a room** (you'll be the host)
2. **Copy the room code** (e.g., ABC123)
3. **Open another browser/incognito window**
4. **Join the room** with the code
5. As host, **paste a YouTube URL** and hit "Load Video"
6. **Press play** - watch it sync across both windows!

## Troubleshooting

**"Room not found"**: Check room code spelling

**Video won't load**: Try a different YouTube video (some have embedding restrictions)

**Firebase errors**: Verify you've:
- Enabled Firestore Database
- Enabled Anonymous Auth
- Updated firebase.js with your real config

**3D room not rendering**: Try Chrome or Firefox (requires WebGL support)

## Next Steps

- Read [README.md](README.md) for full documentation
- Customize the 3D room in `src/components/VirtualRoom.jsx`
- Add security rules in Firebase Console (see README)
- Deploy to Vercel/Netlify when ready

Enjoy your Watch Party! 🎉
