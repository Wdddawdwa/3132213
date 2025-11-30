import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import mongoose from 'mongoose';
import 'dotenv/config';
import cron from 'node-cron';
import express from 'express';
import session from 'express-session';
import bodyParser from 'body-parser';
import Payment from './models/Payment.js';
import User from './models/User.js';
import logger from './logger.js';
import { createBackup, autoBackup, listBackups, restoreBackup } from './backup.js';

// Konfiguration
const DISCORD_TOKEN = process.env.DISCORD_TOKEN?.trim();
const MONGODB_URI = process.env.MONGODB_URI?.trim();
const ROLE_ID = process.env.ROLE_ID?.trim();
const UPDATE_CHANNEL_ID = process.env.UPDATE_CHANNEL_ID?.trim();
const GUILD_ID = process.env.GUILD_ID?.trim();
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-this-secret';

// Validierung
if (!DISCORD_TOKEN) {
    logger.error('❌ DISCORD_TOKEN fehlt in .env Datei!');
    process.exit(1);
}
if (!MONGODB_URI) {
    logger.error('❌ MONGODB_URI fehlt in .env Datei!');
    process.exit(1);
}
if (!GUILD_ID) {
    logger.error('❌ GUILD_ID fehlt in .env Datei!');
    process.exit(1);
}

// Discord Client Setup
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});

// MongoDB Verbindung mit Reconnect Logic
const connectMongoDB = async () => {
    try {
        await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        logger.success('✅ MongoDB verbunden');
    } catch (err) {
        logger.error('❌ MongoDB Verbindungsfehler:', err);
        logger.info('⏳ Versuche Reconnect in 5 Sekunden...');
        setTimeout(connectMongoDB, 5000);
    }
};

mongoose.connection.on('disconnected', () => {
    logger.warn('⚠️ MongoDB Verbindung verloren. Reconnecting...');
    connectMongoDB();
});

mongoose.connection.on('error', (err) => {
    logger.error('❌ MongoDB Error:', err);
});

connectMongoDB();

// Helper Functions
function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getWeeksRange() {
    const weeks = [];
    const today = new Date();
    
    for (let i = -2; i <= 2; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + (i * 7));
        weeks.push(getWeekNumber(date));
    }
    
    return weeks;
}

function formatWeekDisplay(weekString) {
    const [year, week] = weekString.split('-W');
    return `KW ${week} (${year})`;
}

// Mitglieder synchronisieren
async function syncMembers() {
    try {
        const guild = await client.guilds.fetch(GUILD_ID);
        await guild.members.fetch();
        
        const role = guild.roles.cache.get(ROLE_ID);
        if (!role) {
            logger.error('❌ Rolle nicht gefunden');
            return;
        }
        
        const membersWithRole = role.members;
        const currentWeek = getWeekNumber(new Date());
        
        // Für jeden Mitglied mit Rolle
        for (const [userId, member] of membersWithRole) {
            const username = member.displayName || member.user.displayName || member.nickname || member.user.username;
            
            // Nur erstellen wenn nicht vorhanden, bestehende nicht überschreiben
            await Payment.findOneAndUpdate(
                { userId, week: currentWeek },
                { 
                    $setOnInsert: { userId, week: currentWeek, paid: false },
                    $set: { username } // Username IMMER aktualisieren (falls Nickname geändert)
                },
                { upsert: true }
            );
        }
        
        // Entferne Mitglieder die Rolle nicht mehr haben
        const allPayments = await Payment.find({ week: currentWeek });
        for (const payment of allPayments) {
            if (!membersWithRole.has(payment.userId)) {
                await Payment.deleteMany({ userId: payment.userId });
            }
        }
        
        logger.success('✅ Mitglieder synchronisiert');
    } catch (error) {
        logger.error('❌ Fehler beim Synchronisieren:', error);
    }
}

// Wöchentliches Update senden
async function sendWeeklyUpdate() {
    try {
        const currentWeek = getWeekNumber(new Date());
        const payments = await Payment.find({ week: currentWeek }).sort({ username: 1 });
        
        const paid = payments.filter(p => p.paid);
        const unpaid = payments.filter(p => !p.paid);
        
        // Erstelle Listen mit Emojis
        const paidList = paid.length > 0 
            ? paid.map(p => `✅ ${p.username}`).join('\n')
            : '*Keine*';
            
        const unpaidList = unpaid.length > 0 
            ? unpaid.map(p => `❌ ${p.username}`).join('\n')
            : '*Keine*';
        
        // Berechne Prozentsatz
        const percentage = payments.length > 0 
            ? Math.round((paid.length / payments.length) * 100) 
            : 0;
        
        const embed = new EmbedBuilder()
            .setColor(percentage >= 80 ? 0x00ff00 : percentage >= 50 ? 0xffaa00 : 0xff0000)
            .setTitle(`📊 Wochenzahlungen ${formatWeekDisplay(currentWeek)}`)
            .setDescription(`**Fortschritt:** ${paid.length}/${payments.length} (${percentage}%)`)
            .addFields(
                {
                    name: `✅ Bezahlt (${paid.length})`,
                    value: paidList,
                    inline: true
                },
                {
                    name: `❌ Nicht bezahlt (${unpaid.length})`,
                    value: unpaidList,
                    inline: true
                }
            )
            .setFooter({ text: `Stand: ${new Date().toLocaleString('de-DE')}` })
            .setTimestamp();
        
        const channel = await client.channels.fetch(UPDATE_CHANNEL_ID);
        if (channel) {
            await channel.send({ embeds: [embed] });
            logger.success('✅ Wöchentliches Update gesendet');
        }
    } catch (error) {
        logger.error('❌ Fehler beim Update senden:', error);
    }
}

// Express Server Setup
const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 Stunden
}));

app.use(express.static('public'));

// Auth Middleware
function requireAuth(req, res, next) {
    if (req.session.authenticated) {
        next();
    } else {
        res.status(401).json({ error: 'Nicht authentifiziert' });
    }
}

// API Routes
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    const user = await User.findOne({ username, password });
    
    if (user) {
        req.session.authenticated = true;
        res.json({ success: true });
    } else {
        res.status(401).json({ error: 'Ungültige Anmeldedaten' });
    }
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

app.get('/api/check-auth', (req, res) => {
    res.json({ authenticated: !!req.session.authenticated });
});

// Health Check Endpoint
app.get('/health', async (req, res) => {
    const health = {
        uptime: process.uptime(),
        timestamp: Date.now(),
        status: 'OK',
        services: {
            discord: client.isReady() ? 'online' : 'offline',
            mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
            server: 'running'
        },
        memory: {
            usage: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
        }
    };
    
    const allServicesOk = health.services.discord === 'online' && 
                          health.services.mongodb === 'connected';
    
    res.status(allServicesOk ? 200 : 503).json(health);
});

// Status Endpoint für detaillierte Infos
app.get('/api/status', requireAuth, async (req, res) => {
    try {
        const totalPayments = await Payment.countDocuments();
        const totalUsers = await User.countDocuments();
        const currentWeek = getWeekNumber(new Date());
        const weekPayments = await Payment.find({ week: currentWeek });
        const backups = listBackups();
        
        res.json({
            bot: {
                username: client.user?.username || 'N/A',
                id: client.user?.id || 'N/A',
                uptime: process.uptime(),
                ping: client.ws.ping
            },
            database: {
                status: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
                totalPayments,
                totalUsers
            },
            currentWeek: {
                week: currentWeek,
                total: weekPayments.length,
                paid: weekPayments.filter(p => p.paid).length,
                unpaid: weekPayments.filter(p => !p.paid).length
            },
            backups: {
                count: backups.length,
                latest: backups[0]?.date || null
            },
            system: {
                nodeVersion: process.version,
                platform: process.platform,
                memory: process.memoryUsage(),
                cpuUsage: process.cpuUsage()
            }
        });
    } catch (error) {
        logger.error('Fehler beim Abrufen des Status:', error);
        res.status(500).json({ error: error.message });
    }
});

// Backup API Endpoints
app.post('/api/backup/create', requireAuth, async (req, res) => {
    try {
        const filepath = await createBackup();
        res.json({ success: true, filepath });
    } catch (error) {
        logger.error('Backup-Fehler:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/backup/list', requireAuth, (req, res) => {
    try {
        const backups = listBackups();
        res.json({ backups });
    } catch (error) {
        logger.error('Fehler beim Auflisten der Backups:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/backup/restore', requireAuth, async (req, res) => {
    try {
        const { filename } = req.body;
        await restoreBackup(filename);
        res.json({ success: true });
    } catch (error) {
        logger.error('Wiederherstellungs-Fehler:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/weeks', requireAuth, (req, res) => {
    const weeks = getWeeksRange();
    const current = getWeekNumber(new Date());
    res.json({ weeks, current });
});

app.get('/api/payments/:week', requireAuth, async (req, res) => {
    try {
        const { week } = req.params;
        
        // Sync members für diese Woche - aber bestehende Daten nicht überschreiben
        const guild = await client.guilds.fetch(GUILD_ID);
        const role = guild.roles.cache.get(ROLE_ID);
        
        if (role) {
            for (const [userId, member] of role.members) {
                const username = member.displayName || member.user.displayName || member.nickname || member.user.username;
                
                // Nur erstellen wenn nicht vorhanden, bestehende nicht überschreiben
                await Payment.findOneAndUpdate(
                    { userId, week },
                    { 
                        $setOnInsert: { userId, week, paid: false },
                        $set: { username } // Username IMMER aktualisieren
                    },
                    { upsert: true }
                );
            }
        }
        
        const payments = await Payment.find({ week }).sort({ username: 1 });
        const total = payments.length;
        const paid = payments.filter(p => p.paid).length;
        const unpaid = total - paid;
        
        res.json({
            payments,
            stats: { total, paid, unpaid }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/payment/:id/toggle', requireAuth, async (req, res) => {
    let oldPayment = null;
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) {
            return res.status(404).json({ error: 'Zahlung nicht gefunden' });
        }
        
        // Backup des alten Status
        oldPayment = { ...payment.toObject() };
        
        payment.paid = !payment.paid;
        payment.updatedAt = new Date();
        await payment.save();
        
        logger.info(`💰 Status geändert: ${payment.username} - ${payment.paid ? 'Bezahlt' : 'Nicht bezahlt'}`);
        
        res.json({ success: true, paid: payment.paid });
    } catch (error) {
        logger.error('❌ Fehler beim Toggle:', error);
        
        // Rollback bei Fehler
        if (oldPayment) {
            try {
                await Payment.findByIdAndUpdate(req.params.id, oldPayment);
                logger.warn('⚠️ Rollback durchgeführt');
            } catch (rollbackError) {
                logger.error('❌ Rollback fehlgeschlagen:', rollbackError);
            }
        }
        
        res.status(500).json({ error: 'Fehler beim Ändern des Status. Bitte erneut versuchen.' });
    }
});

app.post('/api/payment/:id/note', requireAuth, async (req, res) => {
    let oldNote = null;
    try {
        const { note } = req.body;
        const payment = await Payment.findById(req.params.id);
        
        if (!payment) {
            return res.status(404).json({ error: 'Zahlung nicht gefunden' });
        }
        
        // Backup der alten Notiz
        oldNote = payment.note;
        
        payment.note = note || '';
        payment.updatedAt = new Date();
        await payment.save();
        
        logger.info(`📝 Notiz aktualisiert: ${payment.username}`);
        
        res.json({ success: true });
    } catch (error) {
        logger.error('❌ Fehler beim Speichern der Notiz:', error);
        
        // Rollback bei Fehler
        if (oldNote !== null) {
            try {
                await Payment.findByIdAndUpdate(req.params.id, { note: oldNote });
                logger.warn('⚠️ Rollback durchgeführt');
            } catch (rollbackError) {
                logger.error('❌ Rollback fehlgeschlagen:', rollbackError);
            }
        }
        
        res.status(500).json({ error: 'Fehler beim Speichern der Notiz. Bitte erneut versuchen.' });
    }
});

// Discord Bot Events
client.on('error', error => {
    logger.error('❌ Discord Client Error:', error);
});

client.on('warn', warning => {
    logger.warn('⚠️ Discord Warning:', warning);
});

client.on('shardError', error => {
    logger.error('❌ Discord Websocket Error:', error);
});

client.once('ready', async () => {
    logger.success(`✅ Bot online als ${client.user.tag}`);
    
    // Alte Logs bereinigen
    logger.cleanOldLogs(7);
    
    // Auto-Backup beim Start
    await autoBackup();
    
    // Members vorab cachen für schnelleren Zugriff
    const guild = await client.guilds.fetch(GUILD_ID);
    await guild.members.fetch();
    logger.info('✅ Members gecached');
    
    // Initiale Synchronisation
    await syncMembers();
    
    // Synchronisiere alle 5 Minuten (häufiger für schnellere Updates)
    setInterval(syncMembers, 5 * 60 * 1000);
    
    // Backup alle 6 Stunden
    setInterval(async () => {
        logger.info('🔄 Erstelle automatisches Backup...');
        await autoBackup();
    }, 6 * 60 * 60 * 1000);
    
    // Cron Job: Montag 00:10 Uhr
    cron.schedule('10 0 * * 1', async () => {
        logger.info('⏰ Wöchentliches Update wird gesendet...');
        // Backup vor Update
        await createBackup();
        await sendWeeklyUpdate();
        await syncMembers();
        
        // Alte Wochen bereinigen (älter als 12 Wochen)
        const twelveWeeksAgo = new Date();
        twelveWeeksAgo.setDate(twelveWeeksAgo.getDate() - 84); // 12 Wochen * 7 Tage
        const oldWeek = getWeekNumber(twelveWeeksAgo);
        
        const deletedCount = await Payment.deleteMany({
            week: { $lt: oldWeek }
        });
        
        if (deletedCount.deletedCount > 0) {
            logger.info(`🗑️ ${deletedCount.deletedCount} alte Zahlungseinträge gelöscht (älter als ${oldWeek})`);
        }
    });
});

// Discord Login mit Error Handling
client.login(DISCORD_TOKEN).catch(err => {
    logger.error('❌ Discord Login Fehler:', err);
    process.exit(1);
});

// Server starten
const server = app.listen(PORT, () => {
    logger.success(`✅ Web-Server läuft auf http://localhost:${PORT}`);
});

// Process Error Handlers
process.on('uncaughtException', (error) => {
    logger.error('❌ Uncaught Exception:', error);
    logger.error(error.stack);
    // Bot weiterlaufen lassen, nur loggen
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    // Bot weiterlaufen lassen, nur loggen
});

process.on('SIGTERM', () => {
    logger.warn('⚠️ SIGTERM Signal empfangen, fahre herunter...');
    server.close(() => {
        logger.info('✅ HTTP Server geschlossen');
        client.destroy();
        mongoose.connection.close(false, () => {
            logger.info('✅ MongoDB Verbindung geschlossen');
            process.exit(0);
        });
    });
});

process.on('SIGINT', () => {
    logger.warn('⚠️ SIGINT Signal empfangen, fahre herunter...');
    server.close(() => {
        logger.info('✅ HTTP Server geschlossen');
        client.destroy();
        mongoose.connection.close(false, () => {
            logger.info('✅ MongoDB Verbindung geschlossen');
            process.exit(0);
        });
    });
});

logger.success('🚀 Bot gestartet und bereit!');
