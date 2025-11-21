# Debug Guide - Watch Party 3D

## 📊 Verbose Logging

La aplicación ahora incluye logging detallado para ayudarte a entender qué está pasando en cada momento.

## 🔍 Dónde Ver Los Logs

### En el Navegador
1. Abre las **DevTools** (F12 o Ctrl+Shift+I)
2. Ve a la pestaña **Console**
3. Verás logs en tiempo real con emojis para fácil identificación

### En Pantalla
- En la esquina inferior derecha verás un panel de **Connection Status**
- Muestra el estado de conexión, participantes, y reproducción
- Se auto-oculta después de 3 segundos
- Click en "📊 Status" para mostrarlo de nuevo

## 📝 Tipos de Logs

### 🔌 Conexión a Firebase
```
🔌 Connecting to Firebase...
✅ Authenticated successfully: [user-id]
🎉 Ready to use Watch Party 3D!
```

### 🏠 Crear Sala
```
🏠 Creating new room... { isPrivate: false, userId: "..." }
✅ Room created successfully: ABC123
👑 You are now the host of room: ABC123
```

### 🚪 Unirse a Sala
```
🚪 Joining room: ABC123 | User: [user-id]
✅ Successfully joined room: ABC123
👤 You joined as a participant
```

### 📡 Suscripción a Updates
```
📡 Subscribing to room updates: ABC123
📥 Received room update: {
  videoUrl: "https://youtube.com/...",
  isPlaying: true,
  currentTime: 45.2,
  participants: 2
}
```

### 🎬 Control de Video (Solo Host)
```
🎬 Loading new video: https://youtube.com/watch?v=...
✅ Video URL synced to Firestore

▶️ Play triggered by host at 0.00s
✅ Play state synced to Firestore

⏸️ Pause triggered by host at 45.23s
✅ Pause state synced to Firestore

⏩ Seek triggered by host to 120.00s
✅ Seek state synced to Firestore
```

### 🔄 Sincronización Automática
```
🔄 Syncing video - drift: 3.45s
```
Cuando el video se desvía más de 2 segundos, se resincroniza automáticamente.

### ⏭️ Updates Locales
```
⏭️ Skipping update (local action)
```
Cuando un update viene de tu propia acción, se ignora para evitar loops.

## 🐛 Diagnóstico de Problemas

### ❌ Error: "Room not found"
**Causa**: El código de sala no existe o fue escrito incorrectamente.

**Solución**:
- Verifica el código de sala (6 caracteres)
- Asegúrate de que la sala fue creada correctamente
- Revisa los logs de creación de sala

### ❌ Error: "Authentication error"
**Logs a revisar**:
```
🔌 Connecting to Firebase...
❌ Authentication error: [error details]
```

**Causa**: Problema con la configuración de Firebase.

**Solución**:
1. Verifica `src/firebase.js` tiene las credenciales correctas
2. Confirma que Anonymous Auth está habilitado en Firebase Console
3. Revisa el estado de Firebase en la consola de red (DevTools > Network)

### 🟡 Video no se sincroniza
**Logs a revisar**:
```
📡 Subscribing to room updates: [room-code]
📥 Received room update: {...}
```

**Causa**: Los updates de Firestore no están llegando.

**Solución**:
1. Verifica que estás viendo logs de "Received room update"
2. Si no ves updates, revisa las reglas de Firestore
3. Asegúrate de que el host está ejecutando las acciones

### ⚠️ Drift Detection
Si ves muchos logs de sincronización:
```
🔄 Syncing video - drift: 5.23s
🔄 Syncing video - drift: 4.12s
```

**Causa**: Conexión lenta o problemas de red.

**Solución**:
- Revisa tu conexión a internet
- Reduce la calidad del video en YouTube
- El sistema se auto-corrige cada 5 segundos

## 💡 Tips de Debugging

### Ver Solo Logs Específicos
En la consola del navegador, puedes filtrar:
- `🔌` para conexión
- `🏠` para salas
- `📡` para sincronización
- `▶️⏸️` para controles de video

### Limpiar Console
- `Ctrl + L` (Windows/Linux)
- `Cmd + K` (Mac)

### Guardar Logs
1. Click derecho en la consola
2. "Save as..." para exportar logs completos

## 🔧 Verificación de Estado

### Checklist de Conexión Exitosa
- [ ] `🔌 Connecting to Firebase...`
- [ ] `✅ Authenticated successfully`
- [ ] `🎉 Ready to use Watch Party 3D!`
- [ ] Panel de status muestra "Connected" (verde)

### Checklist de Sala Exitosa (Host)
- [ ] `🏠 Creating new room...`
- [ ] `✅ Room created successfully: [CODE]`
- [ ] `👑 You are now the host`
- [ ] `📡 Subscribing to room updates`
- [ ] Panel muestra "👑 Host"

### Checklist de Unirse (Guest)
- [ ] `🚪 Joining room: [CODE]`
- [ ] `✅ Successfully joined room`
- [ ] `👤 You joined as a participant`
- [ ] `📡 Subscribing to room updates`
- [ ] Panel muestra "👤 Guest"

### Checklist de Video (Host)
- [ ] `🎬 Loading new video: [URL]`
- [ ] `✅ Video URL synced to Firestore`
- [ ] `📥 Received room update` (con videoUrl)
- [ ] Video aparece en pantalla 3D

### Checklist de Sincronización
- [ ] Host hace play: `▶️ Play triggered`
- [ ] Guest recibe: `📥 Received room update` con `isPlaying: true`
- [ ] Video se reproduce en ambos lados
- [ ] Drift es < 2 segundos (no hay logs de sync frecuentes)

## 📞 Soporte

Si los logs muestran errores que no puedes resolver:
1. Copia los logs completos de la consola
2. Toma screenshot del panel de Connection Status
3. Anota los pasos exactos para reproducir el problema
4. Revisa Firebase Console > Firestore para ver el estado de la sala

## 🎓 Entendiendo el Flujo

```
1. App Start
   └─> 🔌 Connect to Firebase
       └─> 🔐 Auth Anonymous
           └─> ✅ Ready

2. Create Room (Host)
   └─> 🏠 Create in Firestore
       └─> 📡 Subscribe to updates
           └─> ✅ Room active

3. Join Room (Guest)
   └─> 🚪 Join in Firestore
       └─> 📡 Subscribe to updates
           └─> ✅ Joined

4. Load Video (Host)
   └─> 🎬 Update Firestore
       └─> 📡 All users receive update
           └─> 🖼️ Video loads in 3D

5. Play/Pause (Host)
   └─> ▶️/⏸️ Update Firestore
       └─> 📡 All users receive update
           └─> 🎥 Sync playback

6. Auto-Sync (Every 5s)
   └─> Check drift
       └─> If > 2s: 🔄 Resync
```

¡Disfruta debugueando! 🐛✨
