# Discord Payment Bot 💰

Ein Discord Bot mit Web-Dashboard zur Verwaltung von Wochenzahlungen.

## Features ✨

- 📊 **Web-Dashboard** - Übersichtliches Interface zur Verwaltung
- 🔄 **Automatische Sync** - Mitglieder mit bestimmter Rolle werden automatisch erfasst
- 📅 **5-Wochen Kalender** - 2 Wochen vorher, aktuelle, 2 Wochen nachher
- ✅ **Zahlungsstatus** - Einfach zwischen Bezahlt/Nicht bezahlt wechseln
- 📝 **Notiz-System** - Notizen zu jedem Mitglied hinzufügen
- ⏰ **Wöchentliche Updates** - Automatische Discord-Nachricht jeden Montag 00:10 Uhr
- 🗄️ **MongoDB Datenbank** - Alle Daten sicher gespeichert
- 🔐 **Login-Schutz** - Nur autorisierte Benutzer haben Zugriff

## Installation 🚀

### Voraussetzungen
- Node.js 18 oder höher
- MongoDB (lokal oder Atlas)
- Discord Bot Token

### Setup

1. **Dependencies installieren:**
```bash
npm install
```

2. **`.env` Datei erstellen:**
```bash
cp .env.example .env
```

3. **`.env` Datei ausfüllen:**
```env
DISCORD_TOKEN=dein_bot_token
MONGODB_URI=mongodb://localhost:27017/payment-bot
ROLE_ID=deine_rollen_id
UPDATE_CHANNEL_ID=deine_kanal_id
GUILD_ID=deine_guild_id
PORT=3000
SESSION_SECRET=zufaelliger-geheimer-string
```

4. **Dashboard-Benutzer erstellen:**
```bash
node setup-user.js
```

5. **Bot starten:**
```bash
npm start
```

6. **Dashboard öffnen:**
```
http://localhost:3000
```

## Discord Bot Setup 🤖

1. Gehe zum [Discord Developer Portal](https://discord.com/developers/applications)
2. Erstelle eine neue Application
3. Gehe zu "Bot" und erstelle einen Bot
4. Kopiere den Token in die `.env` Datei
5. Aktiviere unter "Privileged Gateway Intents":
   - ✅ SERVER MEMBERS INTENT
   - ✅ PRESENCE INTENT
6. Gehe zu "OAuth2" → "URL Generator"
7. Wähle:
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Send Messages`, `Embed Links`
8. Kopiere die URL und lade den Bot auf deinen Server ein

## MongoDB Setup 📦

### Lokal (empfohlen für Tests):
```bash
# MongoDB installieren und starten
# Verwende: mongodb://localhost:27017/payment-bot
```

### MongoDB Atlas (empfohlen für Production):
1. Gehe zu [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Erstelle einen kostenlosen Cluster
3. Erstelle einen Database User
4. Whitelist deine IP (oder 0.0.0.0/0 für alle)
5. Kopiere die Connection String in die `.env`

## Verwendung 📖

### Dashboard Login
1. Öffne `http://localhost:3000`
2. Melde dich mit deinem Benutzernamen und Passwort an

### Woche auswählen
- Wähle eine Woche aus dem Dropdown (5 Wochen Zeitraum)
- Die aktuelle Woche ist vorausgewählt

### Zahlungsstatus ändern
- Klicke auf "Bezahlt" oder "Rückgängig" Button
- Status wird sofort aktualisiert

### Notizen hinzufügen
- Klicke auf "Notiz" Button
- Gib deine Notiz ein und speichere

### Wöchentliches Update
- Jeden Montag um 00:10 Uhr
- Wird automatisch in den konfigurierten Kanal gesendet
- Zeigt alle bezahlten und nicht bezahlten Mitglieder

## Deployment 🌐

### DisCloud
1. Erstelle `discloud.config`:
```
ID=deine_app_id
TYPE=bot
MAIN=index.js
NAME=Payment Bot
RAM=512
AUTORESTART=true
VERSION=latest
APT=tools
```

2. Setze Environment Variables auf DisCloud

### Railway / Render
1. Verbinde dein GitHub Repository
2. Setze Environment Variables
3. Deploy!

## Troubleshooting 🔧

### Bot geht nicht online
- Überprüfe DISCORD_TOKEN
- Stelle sicher, dass alle Intents aktiviert sind

### Dashboard lädt nicht
- Überprüfe PORT in .env
- Stelle sicher, dass MongoDB läuft

### Mitglieder werden nicht synchronisiert
- Überprüfe ROLE_ID und GUILD_ID
- Stelle sicher, dass der Bot auf dem Server ist
- Bot braucht SERVER MEMBERS INTENT

### Wöchentliches Update wird nicht gesendet
- Überprüfe UPDATE_CHANNEL_ID
- Bot braucht Berechtigung "Send Messages" im Kanal
- Server-Zeit muss richtig eingestellt sein

## Support 💬

Bei Problemen oder Fragen, erstelle ein Issue im Repository.

## Lizenz 📄

ISC
