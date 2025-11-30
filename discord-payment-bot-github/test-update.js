import 'dotenv/config';
import { Client, GatewayIntentBits, EmbedBuilder } from 'discord.js';
import mongoose from 'mongoose';
import Payment from './models/Payment.js';

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});

function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function formatWeekDisplay(weekString) {
    const [year, week] = weekString.split('-W');
    return `KW ${week} (${year})`;
}

async function sendTestUpdate() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB verbunden');
        
        await client.login(process.env.DISCORD_TOKEN);
        console.log('✅ Bot angemeldet');
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const currentWeek = getWeekNumber(new Date());
        const payments = await Payment.find({ week: currentWeek }).sort({ username: 1 });
        
        const paid = payments.filter(p => p.paid);
        const unpaid = payments.filter(p => !p.paid);
        
        const paidList = paid.length > 0 
            ? paid.map(p => `✅ ${p.username}`).join('\n')
            : '*Keine*';
            
        const unpaidList = unpaid.length > 0 
            ? unpaid.map(p => `❌ ${p.username}`).join('\n')
            : '*Keine*';
        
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
            .setFooter({ text: `TEST - Stand: ${new Date().toLocaleString('de-DE')}` })
            .setTimestamp();
        
        const channel = await client.channels.fetch(process.env.UPDATE_CHANNEL_ID);
        if (channel) {
            await channel.send({ embeds: [embed] });
            console.log('✅ Test-Update gesendet!');
        }
        
        await mongoose.disconnect();
        client.destroy();
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Fehler:', error);
        process.exit(1);
    }
}

sendTestUpdate();
