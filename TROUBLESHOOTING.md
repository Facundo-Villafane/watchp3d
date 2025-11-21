# Troubleshooting - Watch Party 3D

## 🐛 Se queda en "Creating..." al crear sala

### Síntoma
Al hacer click en "Create New Room", el botón muestra "Creating..." pero nunca termina.

### Diagnóstico

Abre la consola del navegador (F12 → Console) y busca estos logs:

#### ✅ Si ves esto, está funcionando correctamente:
```
🔧 Initializing Firebase app...
✅ Firebase app initialized
🔧 Initializing Firestore...
✅ Firestore initialized: OK
🔧 Initializing Auth...
✅ Auth initialized: OK
🔌 Connecting to Firebase...
✅ Authenticated successfully: [user-id]
🏠 Creating new room...
📝 roomUtils.createRoom: Starting...
📝 roomUtils.createRoom: Generated room code: ABC123
📝 roomUtils.createRoom: Calling setDoc...
📝 roomUtils.createRoom: setDoc successful!
✅ Room created successfully: ABC123
```

#### ❌ Si NO ves los logs de Firebase initialization:
**Problema**: Firebase no se está inicializando.

**Solución**:
1. Verifica que `src/firebase.js` tiene las credenciales correctas
2. Refresca la página (Ctrl+R)
3. Limpia el cache del navegador (Ctrl+Shift+Del)

#### ❌ Si ves "setDoc failed" o errores de permisos:
**Problema**: Firestore no tiene los permisos correctos.

**Solución**:
1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto "watchp3d"
3. Ve a Firestore Database → Rules
4. Asegúrate que las reglas permiten escritura:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /rooms/{roomId} {
      allow read, write: if true;  // Para desarrollo
    }
  }
}
```

5. Click "Publish"
6. Espera 1-2 minutos para que se propaguen los cambios
7. Refresca tu app

#### ❌ Si se queda en "Calling setDoc..." sin continuar:
**Problema**: Firestore no está respondiendo (posible problema de red o configuración).

**Soluciones**:

**A. Verifica tu conexión a internet**
```bash
ping 8.8.8.8
```

**B. Verifica que Firestore esté habilitado en Firebase Console**
1. Ve a Firebase Console → Firestore Database
2. Si dice "Create database", créalo en modo test
3. Selecciona una región cercana

**C. Verifica las credenciales de Firebase**
En `src/firebase.js`, asegúrate que todos los campos estén correctos:
- `apiKey`: Debe ser una cadena larga
- `authDomain`: Debe terminar en `.firebaseapp.com`
- `projectId`: Debe coincidir con tu proyecto
- `appId`: Debe comenzar con números

**D. Revisa la consola de red del navegador**
1. F12 → Network tab
2. Filtra por "firestore"
3. Busca requests fallidos (en rojo)
4. Click en el request y ve la respuesta

#### ❌ Si ves errores de CORS:
**Problema**: Configuración de dominio en Firebase.

**Solución**:
1. Ve a Firebase Console → Authentication
2. Ve a "Settings" → "Authorized domains"
3. Asegúrate que `localhost` está en la lista
4. Si usas un puerto específico, agrégalo

#### ❌ Si ves "Anonymous auth not enabled":
**Problema**: Autenticación anónima no está habilitada.

**Solución**:
1. Ve a Firebase Console → Authentication
2. Ve a "Sign-in method" tab
3. Click en "Anonymous"
4. Toggle "Enable"
5. Click "Save"

## 🔍 Logs Esperados al Crear Sala (Paso a Paso)

### 1. Al cargar la página:
```
🔧 Initializing Firebase app...
✅ Firebase app initialized
🔧 Initializing Firestore...
✅ Firestore initialized: OK
🔧 Initializing Auth...
✅ Auth initialized: OK
🔌 Connecting to Firebase...
🔐 Signing in anonymously...
✅ Authenticated successfully: [uid]
🎉 Ready to use Watch Party 3D!
```

### 2. Al hacer click en "Create New Room":
```
🔘 RoomLobby: Create room button clicked
🔘 RoomLobby: Calling onCreateRoom...
🏠 Creating new room... { isPrivate: false, userId: "[uid]" }
📝 roomUtils.createRoom: Starting... { hostId: "[uid]", isPrivate: false }
📝 roomUtils.createRoom: Generated room code: ABC123
📝 roomUtils.createRoom: Created Firestore reference
📝 roomUtils.createRoom: Room data prepared: {...}
📝 roomUtils.createRoom: Calling setDoc...
📝 roomUtils.createRoom: setDoc successful!
📝 roomUtils.createRoom: Returning room code: ABC123
✅ Room created successfully: ABC123
👑 You are now the host of room: ABC123
🔘 RoomLobby: onCreateRoom completed successfully
🔘 RoomLobby: Setting loading to false
📡 Subscribing to room updates: ABC123
📥 Received room update: {...}
```

## 🆘 Si nada funciona

### Reset completo:

1. **Detén el servidor**:
   - Ctrl+C en la terminal donde corre `npm run dev`

2. **Limpia cache del navegador**:
   - Chrome: Ctrl+Shift+Del → Clear all
   - Firefox: Ctrl+Shift+Del → Clear everything

3. **Verifica Firebase Console**:
   - Firestore Database: Debe estar creado
   - Authentication: Anonymous debe estar habilitado
   - Rules: Deben permitir read/write

4. **Reinicia el servidor**:
   ```bash
   npm run dev
   ```

5. **Abre en incógnito**:
   - Ctrl+Shift+N (Chrome) o Ctrl+Shift+P (Firefox)
   - Ve a http://localhost:5173

6. **Revisa los logs desde el principio**

## 📊 Checklist de Verificación

Antes de reportar un bug, verifica:

- [ ] Firebase está inicializado (ves los logs 🔧)
- [ ] Auth funciona (ves "✅ Authenticated successfully")
- [ ] Firestore está habilitado en Firebase Console
- [ ] Anonymous Auth está habilitado en Firebase Console
- [ ] Las reglas de Firestore permiten escritura
- [ ] No hay errores de red en la pestaña Network
- [ ] La consola muestra todos los logs esperados
- [ ] Probaste en modo incógnito
- [ ] Probaste en otro navegador

## 🎯 Errores Comunes y Soluciones Rápidas

| Error | Causa | Solución |
|-------|-------|----------|
| "Failed to create room: Function setDoc() called with invalid data" | Datos inválidos para Firestore | Ya está arreglado (usamos Date.now() en lugar de serverTimestamp()) |
| "Permission denied" | Reglas de Firestore muy restrictivas | Cambia rules a `allow read, write: if true;` para desarrollo |
| "Auth not enabled" | Anonymous auth deshabilitado | Habilítalo en Firebase Console |
| Se queda en "Creating..." | Firestore no responde | Verifica conexión y credenciales |
| "Room not found" | El código no existe | Verifica que escribiste el código correctamente |

## 💡 Tips de Debugging

1. **Siempre revisa la consola primero** - La mayoría de problemas se ven ahí
2. **Busca el último log exitoso** - El problema está justo después
3. **Verifica Firebase Console** - Asegúrate que todo está configurado
4. **Prueba en incógnito** - Elimina problemas de cache
5. **Copia los logs** - Facilita pedir ayuda con los logs completos

## 🔗 Links Útiles

- [Firebase Console](https://console.firebase.google.com/)
- [Firestore Rules Documentation](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication Docs](https://firebase.google.com/docs/auth)
- [Debug Guide](DEBUG_GUIDE.md)
- [README](README.md)
