# 🤖 Discord Bot Setup - Permissions & Scopes

## 📋 Erforderliche Bot Permissions

Gehe zu: https://discord.com/developers/applications

### **1. OAuth2 Scopes (erforderlich)**

Im Discord Developer Portal unter **OAuth2 → URL Generator**:

✅ **`bot`** - Basis Bot-Funktionalität  
✅ **`applications.commands`** - Für Slash Commands (optional, falls später gewünscht)

---

### **2. Bot Permissions (erforderlich)**

Wähle folgende Permissions aus:

#### **General Permissions**
- Keine erforderlich

#### **Text Permissions**
✅ **`Send Messages`** (2048) - Um Update-Nachrichten zu senden  
✅ **`Embed Links`** (16384) - Um schöne Embeds zu senden  
✅ **`Read Message History`** (65536) - Optional für Kontext

#### **Membership Permissions**
✅ **`View Server Members`** (für Member-Sync, implicit mit Intent)

---

### **3. Privileged Gateway Intents (WICHTIG!)**

Im Discord Developer Portal unter **Bot → Privileged Gateway Intents**:

✅ **`SERVER MEMBERS INTENT`** - **MUSS AKTIVIERT SEIN!**
   - Ohne dies kann der Bot keine Member-Informationen abrufen
   - Erforderlich für Member-Sync und Rollenzuweisungen

❌ `PRESENCE INTENT` - Nicht erforderlich  
❌ `MESSAGE CONTENT INTENT` - Nicht erforderlich

**⚠️ WICHTIG:** Schalte `SERVER MEMBERS INTENT` ein, sonst funktioniert der Bot nicht!

---

## 🔗 Bot Invite Link erstellen

### **Automatisch generieren:**

1. Gehe zu: https://discord.com/developers/applications
2. Wähle deine Application
3. Gehe zu **OAuth2 → URL Generator**
4. Wähle Scopes:
   - ✅ `bot`
5. Wähle Bot Permissions:
   - ✅ `Send Messages`
   - ✅ `Embed Links`
   - ✅ `Read Message History`
6. Kopiere den generierten Link unten

### **Manuelle URL (Permissions Berechnung):**

```
https://discord.com/api/oauth2/authorize?client_id=DEINE_CLIENT_ID&permissions=83968&scope=bot
```

**Permissions Breakdown:**
- Send Messages: `2048`
- Embed Links: `16384`
- Read Message History: `65536`
- **Gesamt: `83968`** (2048 + 16384 + 65536)

**DEINE_CLIENT_ID** findest du unter **OAuth2 → Client Information → Client ID**

---

## ✅ Schritt-für-Schritt Setup

### **Schritt 1: Bot erstellen**
1. Gehe zu https://discord.com/developers/applications
2. Klicke auf **"New Application"**
3. Gib einen Namen ein (z.B. "Payment Tracker")
4. Klicke auf **"Create"**

### **Schritt 2: Bot hinzufügen**
1. Gehe zu **Bot** (linke Seite)
2. Klicke auf **"Add Bot"** → **"Yes, do it!"**
3. Bot ist erstellt! ✅

### **Schritt 3: Token kopieren**
1. Unter **Bot → TOKEN**
2. Klicke auf **"Reset Token"** (falls nötig)
3. Klicke auf **"Copy"**
4. Füge den Token in deine `.env` Datei ein:
   ```
   DISCORD_TOKEN=dein_token_hier
   ```

⚠️ **Token niemals teilen oder veröffentlichen!**

### **Schritt 4: Privileged Intents aktivieren**
1. Scrolle runter zu **Privileged Gateway Intents**
2. ✅ Aktiviere **SERVER MEMBERS INTENT**
3. Klicke auf **"Save Changes"**

### **Schritt 5: Invite Link erstellen & Bot einladen**
1. Gehe zu **OAuth2 → URL Generator**
2. Wähle Scopes: ✅ `bot`
3. Wähle Permissions:
   - ✅ Send Messages
   - ✅ Embed Links
   - ✅ Read Message History
4. Kopiere den generierten Link unten
5. Öffne den Link im Browser
6. Wähle deinen Discord-Server
7. Klicke auf **"Autorisieren"**

### **Schritt 6: IDs sammeln**
Im Discord (aktiviere zuerst Developer Mode):

**Developer Mode aktivieren:**
1. Discord → Benutzereinstellungen (Zahnrad)
2. App-Einstellungen → Erweitert
3. ✅ Entwicklermodus aktivieren

**IDs kopieren:**
1. **Server ID (GUILD_ID):**
   - Rechtsklick auf Server-Name → "ID kopieren"
   
2. **Rollen ID (ROLE_ID):**
   - Server-Einstellungen → Rollen
   - Rechtsklick auf die Rolle → "ID kopieren"
   
3. **Kanal ID (UPDATE_CHANNEL_ID):**
   - Rechtsklick auf den Update-Kanal → "ID kopieren"

**Füge alle IDs in die `.env` Datei ein!**

---

## 📊 Permissions Übersicht (Dezimal)

| Permission              | Wert   | Erforderlich |
|-------------------------|--------|--------------|
| Send Messages           | 2048   | ✅ Ja        |
| Embed Links             | 16384  | ✅ Ja        |
| Read Message History    | 65536  | ⚠️ Optional  |
| **GESAMT**              | **83968** | -         |

---

## 🔍 Bot-Status prüfen

### Im Discord:
- Bot sollte als "Online" angezeigt werden
- Bot sollte in der Member-Liste erscheinen

### Im Code:
```
http://localhost:3000/health
```
Zeigt:
```json
{
  "status": "OK",
  "services": {
    "discord": "online",
    "mongodb": "connected"
  }
}
```

---

## ❌ Häufige Fehler & Lösungen

### **Fehler: "Missing Access"**
**Lösung:** 
- Stelle sicher, dass der Bot die Rolle mit höherer Position hat als die verwaltete Rolle
- Bot braucht Zugriff auf den Update-Channel

### **Fehler: "Missing Permissions"**
**Lösung:**
- Überprüfe, ob alle Permissions richtig gesetzt sind
- Bot erneut einladen mit korrekten Permissions

### **Fehler: "Missing SERVER MEMBERS INTENT"**
**Lösung:**
- Im Developer Portal → Bot → Privileged Gateway Intents
- ✅ SERVER MEMBERS INTENT aktivieren
- Bot neu starten

### **Fehler: "Invalid Token"**
**Lösung:**
- Token im Developer Portal neu generieren
- Neuen Token in `.env` Datei eintragen
- Bot neu starten

### **Bot ist offline**
**Lösung:**
```powershell
# Logs prüfen
npm run pm2:logs

# Oder wenn mit npm start gestartet:
# Terminal-Ausgabe prüfen
```

---

## 🎯 Minimale Permissions (nur das Nötigste)

Wenn du Permissions minimieren willst:

**Nur diese 2:**
- ✅ Send Messages (2048)
- ✅ Embed Links (16384)

**Permissions-Wert:** `18432`

**Invite URL:**
```
https://discord.com/api/oauth2/authorize?client_id=DEINE_CLIENT_ID&permissions=18432&scope=bot
```

**+ Intent:**
- ✅ SERVER MEMBERS INTENT (im Developer Portal)

---

## 📝 Checkliste

Vor dem Start überprüfen:

- [ ] Bot im Developer Portal erstellt
- [ ] Token generiert und in `.env` eingetragen
- [ ] ✅ **SERVER MEMBERS INTENT aktiviert** (wichtigster Schritt!)
- [ ] Bot mit korrekten Permissions eingeladen
- [ ] GUILD_ID in `.env` eingetragen
- [ ] ROLE_ID in `.env` eingetragen
- [ ] UPDATE_CHANNEL_ID in `.env` eingetragen
- [ ] MongoDB URI in `.env` eingetragen
- [ ] `npm install` ausgeführt
- [ ] Bot gestartet mit `npm run pm2:start`

---

## 🔐 Sicherheitshinweise

1. **Token geheim halten!** - Niemals in Git committen
2. **.env nie teilen** - Enthält sensible Daten
3. **Permissions minimal halten** - Nur was benötigt wird
4. **Token regelmäßig erneuern** - Bei Verdacht auf Leak sofort neu generieren
5. **2FA aktivieren** - Auf deinem Discord-Account für Developer Portal

---

## 🆘 Support & Debugging

**Bot reagiert nicht:**
```powershell
# Health Check
http://localhost:3000/health

# Logs prüfen
npm run pm2:logs

# Status prüfen
npm run pm2:status
```

**Member-Sync funktioniert nicht:**
- ✅ Überprüfe SERVER MEMBERS INTENT
- ✅ Überprüfe ROLE_ID
- ✅ Bot muss Rolle sehen können (höhere Position)

**Updates werden nicht gesendet:**
- ✅ Überprüfe UPDATE_CHANNEL_ID
- ✅ Bot hat Zugriff auf den Channel
- ✅ Send Messages Permission vorhanden

---

🎉 **Fertig! Dein Bot sollte jetzt perfekt laufen!**

Bei Problemen: Logs in `logs/` Ordner oder `npm run pm2:logs` prüfen.
