import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logsDir = path.join(__dirname, 'logs');

// Erstelle logs Verzeichnis wenn nicht vorhanden
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

class Logger {
    constructor() {
        this.logFile = path.join(logsDir, `bot-${this.getDateString()}.log`);
        this.errorFile = path.join(logsDir, `error-${this.getDateString()}.log`);
    }

    getDateString() {
        const date = new Date();
        return date.toISOString().split('T')[0];
    }

    getTimestamp() {
        return new Date().toISOString();
    }

    writeToFile(file, message) {
        try {
            fs.appendFileSync(file, message + '\n', 'utf8');
        } catch (err) {
            console.error('Fehler beim Schreiben in Log-Datei:', err);
        }
    }

    formatMessage(level, ...args) {
        const message = args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' ');
        return `[${this.getTimestamp()}] [${level}] ${message}`;
    }

    log(...args) {
        const message = this.formatMessage('INFO', ...args);
        console.log(message);
        this.writeToFile(this.logFile, message);
    }

    info(...args) {
        this.log(...args);
    }

    error(...args) {
        const message = this.formatMessage('ERROR', ...args);
        console.error(message);
        this.writeToFile(this.logFile, message);
        this.writeToFile(this.errorFile, message);
    }

    warn(...args) {
        const message = this.formatMessage('WARN', ...args);
        console.warn(message);
        this.writeToFile(this.logFile, message);
    }

    success(...args) {
        const message = this.formatMessage('SUCCESS', ...args);
        console.log(message);
        this.writeToFile(this.logFile, message);
    }

    debug(...args) {
        if (process.env.DEBUG === 'true') {
            const message = this.formatMessage('DEBUG', ...args);
            console.log(message);
            this.writeToFile(this.logFile, message);
        }
    }

    // Alte Logs bereinigen (älter als 7 Tage)
    cleanOldLogs(daysToKeep = 7) {
        try {
            const files = fs.readdirSync(logsDir);
            const now = Date.now();
            const maxAge = daysToKeep * 24 * 60 * 60 * 1000;

            files.forEach(file => {
                const filePath = path.join(logsDir, file);
                const stats = fs.statSync(filePath);
                const age = now - stats.mtime.getTime();

                if (age > maxAge) {
                    fs.unlinkSync(filePath);
                    this.log(`Alte Log-Datei gelöscht: ${file}`);
                }
            });
        } catch (err) {
            this.error('Fehler beim Bereinigen alter Logs:', err);
        }
    }
}

export default new Logger();
