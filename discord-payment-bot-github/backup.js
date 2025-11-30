import mongoose from 'mongoose';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const backupDir = path.join(__dirname, 'backups');

// Erstelle Backup-Verzeichnis
if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
}

// Backup erstellen
export async function createBackup() {
    try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `backup-${timestamp}.json`;
        const filepath = path.join(backupDir, filename);
        
        // Hole alle Daten aus MongoDB
        const payments = await mongoose.connection.db.collection('payments').find({}).toArray();
        const users = await mongoose.connection.db.collection('users').find({}).toArray();
        
        const backup = {
            timestamp: new Date().toISOString(),
            payments,
            users
        };
        
        fs.writeFileSync(filepath, JSON.stringify(backup, null, 2), 'utf8');
        console.log(`✅ Backup erstellt: ${filename}`);
        
        // Behalte nur die letzten 7 Backups
        cleanOldBackups();
        
        return filepath;
    } catch (error) {
        console.error('❌ Backup-Fehler:', error);
        throw error;
    }
}

// Backup wiederherstellen
export async function restoreBackup(filename) {
    try {
        const filepath = path.join(backupDir, filename);
        
        if (!fs.existsSync(filepath)) {
            throw new Error('Backup-Datei nicht gefunden');
        }
        
        const backup = JSON.parse(fs.readFileSync(filepath, 'utf8'));
        
        // Lösche aktuelle Daten
        await mongoose.connection.db.collection('payments').deleteMany({});
        await mongoose.connection.db.collection('users').deleteMany({});
        
        // Stelle Daten wieder her
        if (backup.payments.length > 0) {
            await mongoose.connection.db.collection('payments').insertMany(backup.payments);
        }
        if (backup.users.length > 0) {
            await mongoose.connection.db.collection('users').insertMany(backup.users);
        }
        
        console.log(`✅ Backup wiederhergestellt: ${filename}`);
        return true;
    } catch (error) {
        console.error('❌ Wiederherstellungs-Fehler:', error);
        throw error;
    }
}

// Alte Backups löschen
function cleanOldBackups(keepCount = 7) {
    try {
        const files = fs.readdirSync(backupDir)
            .filter(f => f.startsWith('backup-'))
            .map(f => ({
                name: f,
                path: path.join(backupDir, f),
                time: fs.statSync(path.join(backupDir, f)).mtime.getTime()
            }))
            .sort((a, b) => b.time - a.time);
        
        // Lösche alte Backups
        files.slice(keepCount).forEach(file => {
            fs.unlinkSync(file.path);
            console.log(`🗑️ Altes Backup gelöscht: ${file.name}`);
        });
    } catch (error) {
        console.error('Fehler beim Bereinigen alter Backups:', error);
    }
}

// Liste alle Backups
export function listBackups() {
    try {
        const files = fs.readdirSync(backupDir)
            .filter(f => f.startsWith('backup-'))
            .map(f => ({
                name: f,
                size: fs.statSync(path.join(backupDir, f)).size,
                date: fs.statSync(path.join(backupDir, f)).mtime
            }))
            .sort((a, b) => b.date - a.date);
        
        return files;
    } catch (error) {
        console.error('Fehler beim Auflisten der Backups:', error);
        return [];
    }
}

// Auto-Backup bei Start
export async function autoBackup() {
    try {
        await createBackup();
        console.log('✅ Auto-Backup abgeschlossen');
    } catch (error) {
        console.error('❌ Auto-Backup fehlgeschlagen:', error);
    }
}
