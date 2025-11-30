import mongoose from 'mongoose';
import 'dotenv/config';
import readline from 'readline';
import User from './models/User.js';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function setup() {
    try {
        console.log('🔧 Dashboard-Benutzer Setup\n');
        
        // MongoDB verbinden
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB verbunden\n');
        
        const username = await question('Benutzername: ');
        const password = await question('Passwort: ');
        
        if (!username || !password) {
            console.log('❌ Benutzername und Passwort sind erforderlich!');
            process.exit(1);
        }
        
        // Check if user exists
        const existingUser = await User.findOne({ username });
        
        if (existingUser) {
            console.log('\n⚠️  Benutzer existiert bereits. Passwort wird aktualisiert...');
            existingUser.password = password;
            await existingUser.save();
            console.log('✅ Passwort aktualisiert!');
        } else {
            const user = new User({ username, password });
            await user.save();
            console.log('\n✅ Benutzer erfolgreich erstellt!');
        }
        
        console.log('\n📝 Login-Daten:');
        console.log(`   Benutzername: ${username}`);
        console.log(`   Passwort: ${password}`);
        console.log('\n🌐 Dashboard: http://localhost:' + (process.env.PORT || 3000));
        
    } catch (error) {
        console.error('❌ Fehler:', error);
    } finally {
        rl.close();
        mongoose.disconnect();
        process.exit(0);
    }
}

setup();
