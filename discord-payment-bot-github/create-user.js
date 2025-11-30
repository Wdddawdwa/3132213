import mongoose from 'mongoose';
import 'dotenv/config';
import User from './models/User.js';

async function createUser() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB verbunden');
        
        const username = '1';
        const password = '1';
        
        const existingUser = await User.findOne({ username });
        
        if (existingUser) {
            existingUser.password = password;
            await existingUser.save();
            console.log('✅ Benutzer aktualisiert!');
        } else {
            const user = new User({ username, password });
            await user.save();
            console.log('✅ Benutzer erstellt!');
        }
        
        console.log('\n📝 Login-Daten:');
        console.log('   Benutzername: 1');
        console.log('   Passwort: 1');
        console.log('\n🌐 Dashboard: http://localhost:3000');
        
    } catch (error) {
        console.error('❌ Fehler:', error);
    } finally {
        mongoose.disconnect();
        process.exit(0);
    }
}

createUser();
