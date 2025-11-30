# 🚀 Bot Sicher Starten - Anleitung

## ✅ Alle Sicherheitsfeatures sind jetzt aktiv!

### Was wurde verbessert:

1. **🛡️ Error Handling**
   - Automatischer MongoDB Reconnect bei Verbindungsverlust
   - Discord Error & Warning Handler
   - Graceful Shutdown bei SIGTERM/SIGINT
   - Uncaught Exception Handler (Bot läuft weiter)

2. **🔄 Auto-Restart mit PM2**
   - Automatischer Neustart bei Crashes
   - Memory Limit (500MB) mit Auto-Restart
   - Täglicher Restart um 3 Uhr nachts (optional)
   - Exponential Backoff bei wiederholten Crashes

3. **📝 Logging System**
   - Alle Events werden in `logs/` gespeichert
   - Separate Error-Logs
   - Automatische Bereinigung alter Logs (7 Tage)
   - Timestamps für alle Log-Einträge

4. **❤️ Health Check System**
   - `/health` - Öffentlicher Health-Check Endpoint
   - `/api/status` - Detaillierter Status (Login erforderlich)
   - Überwacht: Discord, MongoDB, Memory, CPU

---

## 📦 Installation

```powershell
# Dependencies installieren (PM2 für Process Management)
npm install
```

---

## 🎯 Bot Starten - 3 Methoden

### **Methode 1: Einfach (für Tests)**
```powershell
npm start
```
**Hinweis:** Bot läuft nur solange Terminal offen ist.

---

### **Methode 2: PM2 (EMPFOHLEN für 24/7)**
```powershell
# PM2 mit Bot starten
npm run pm2:start

# Status prüfen
npm run pm2:status

# Logs live ansehen
npm run pm2:logs

# Bot manuell neustarten
npm run pm2:restart

# Bot stoppen
npm run pm2:stop
```

**Vorteile:**
- ✅ Bot läuft im Hintergrund
- ✅ Automatischer Restart bei Crash
- ✅ Log-Management
- ✅ Memory Monitoring
- ✅ Läuft auch nach Terminal-Schließung weiter

---

### **Methode 3: Als Windows Service (fortgeschritten)**
Für permanentes Laufen auch nach PC-Neustart:

```powershell
# PM2 Startup konfigurieren
pm2 startup

# Bot starten und in Autostart aufnehmen
npm run pm2:start
pm2 save
```

---

## 📊 Monitoring & Status

### Health Check (im Browser)
```
http://localhost:3000/health
```
**Zeigt:** Discord Status, MongoDB Status, Uptime, Memory

### Detaillierter Status (nach Login)
```
http://localhost:3000/api/status
```
**Zeigt:** Bot Info, Database Stats, Current Week Stats, System Info

### PM2 Dashboard
```powershell
# Einfache Übersicht
pm2 status

# Erweiterte Übersicht
pm2 monit

# Logs in Echtzeit
pm2 logs discord-payment-bot
```

---

## 📁 Log-Dateien

Alle Logs werden gespeichert in `logs/`:
- `bot-YYYY-MM-DD.log` - Alle Bot-Aktivitäten
- `error-YYYY-MM-DD.log` - Nur Fehler
- Alte Logs werden nach 7 Tagen automatisch gelöscht

```powershell
# Logs ansehen (PowerShell)
Get-Content logs\bot-2025-11-30.log -Tail 50
Get-Content logs\error-2025-11-30.log
```

---

## 🔧 Problembehandlung

### Bot startet nicht
```powershell
# .env Datei überprüfen
Get-Content .env

# MongoDB Verbindung testen
# Stelle sicher, dass MONGODB_URI korrekt ist

# Discord Token prüfen
# Stelle sicher, dass DISCORD_TOKEN gültig ist
```

### Bot läuft, aber reagiert nicht
```powershell
# Logs prüfen
npm run pm2:logs

# Oder direkt:
pm2 logs discord-payment-bot --lines 100
```

### Bot crasht ständig
```powershell
# Error Logs ansehen
Get-Content logs\error-*.log

# PM2 Status prüfen
pm2 status

# Bot manuell stoppen und mit Terminal starten (für Debug)
npm run pm2:stop
npm start
```

### Memory Probleme
Der Bot startet automatisch neu bei >500MB Memory-Verbrauch.
In `ecosystem.config.cjs` anpassen falls nötig:
```javascript
max_memory_restart: '500M'  // z.B. auf '1G' erhöhen
```

---

## 🎮 Wichtige Befehle (Übersicht)

```powershell
# Start & Stop
npm start              # Normal starten
npm run pm2:start      # PM2 starten
npm run pm2:stop       # PM2 stoppen
npm run pm2:restart    # PM2 neustarten

# Monitoring
npm run pm2:status     # Status anzeigen
npm run pm2:logs       # Logs anzeigen
pm2 monit              # Live-Monitor

# PM2 Management
pm2 list               # Alle Prozesse
pm2 delete all         # Alle entfernen
pm2 save               # Config speichern
```

---

## ✨ Features die jetzt automatisch laufen

- ✅ **MongoDB Auto-Reconnect** - Bei Verbindungsverlust wird automatisch reconnected
- ✅ **Member-Sync alle 10 Min** - Discord-Rollen werden synchronisiert
- ✅ **Wöchentliches Update** - Montags 00:10 Uhr automatisch
- ✅ **Log-Bereinigung** - Alte Logs werden nach 7 Tagen gelöscht
- ✅ **Health Monitoring** - Über `/health` Endpoint
- ✅ **Graceful Shutdown** - Sauberes Herunterfahren bei Stop

---

## 🔐 Sicherheits-Tipps

1. **Niemals die .env Datei teilen!**
2. **Regelmäßig Logs checken** (`logs/` Ordner)
3. **Health Check nutzen** - Bookmark: `http://localhost:3000/health`
4. **PM2 für 24/7 nutzen** - Nicht einfaches `npm start`
5. **Backups der MongoDB** - Regelmäßig sichern

---

## 📞 Schnelle Hilfe

**Bot läuft nicht:**
1. `.env` Datei vorhanden? → Überprüfe alle Umgebungsvariablen
2. `npm install` ausgeführt? → Dependencies installieren
3. MongoDB erreichbar? → Verbindung testen
4. Discord Token gültig? → Im Discord Developer Portal prüfen

**Bot crasht:**
1. `pm2 logs discord-payment-bot` → Fehler finden
2. `logs/error-*.log` → Error-Logs lesen
3. Memory-Limit erhöhen in `ecosystem.config.cjs`

**Nach Änderungen:**
```powershell
npm run pm2:restart
```

---

🎉 **Fertig! Dein Bot ist jetzt super-stabil und läuft perfekt!**
