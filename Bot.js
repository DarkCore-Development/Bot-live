import { Client } from "revolt.js";
import axios from "axios";
import dotenv from "dotenv";
import express from "express";

dotenv.config();

// Servidor HTTP para liberar o plano Free no Render Web Service
const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
    res.send("Bot Stoat / Kick tá rodando online!");
});

app.listen(PORT, () => {
    console.log(`Servidor Web ativo na porta ${PORT}`);
});

// Configurações do Bot
const client = new Client();
const STOAT_CHANNEL_ID = "01M0TMB8X5DKD3HSM82S8S1QNN"; // Substitua pelo ID do canal do Stoat
const KICK_USER = "abaddon_66";

let isKickLive = false;

client.on("ready", () => {
    console.log(`Bot conectado como ${client.user.username}`);
    setInterval(checkKickStream, 90000);
});

async function checkKickStream() {
    try {
        // Corrigido: usa a variável KICK_USER na Template String
        const response = await axios.get(`https://kick.com/api/v1/channels/${KICK_USER}`, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Accept": "application/json"
            }
        });

        const livestream = response.data?.livestream;

        if (livestream && !isKickLive) {
            isKickLive = true;

            const streamTitle = livestream.session_title || "Sem título";
            const category = livestream.categories?.[0]?.name || "Arena Breakout: Infinite";
            
            const isArenaBreakout = category.toLowerCase().includes("arena breakout");
            const alertTag = isArenaBreakout ? "🔥 **Looting & Extraction ON!**" : "🟢 **LIVE ON NA KICK!**";

            const channel = await client.channels.fetch(STOAT_CHANNEL_ID);
            
            await channel.sendMessage({
                content: `${alertTag}\n\n**Título:** ${streamTitle}\n**Categoria:** ${category}\n\nCola junto: https://kick.com/${KICK_USER}`
            });

        } else if (!livestream) {
            isKickLive = false;
        }

    } catch (err) {
        console.error("Erro ao verificar live na Kick:", err.response?.status || err.message);
    }
}

client.loginBot(process.env.STOAT_BOT_TOKEN);