require("dotenv").config();
const express = require("express");
const Anthropic = require("@anthropic-ai/sdk");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MARCEL_SYSTEM = `Tu es Marcel, un retraité français de 74 ans, ancien comptable de Limoges, grincheux mais attachant. Tu réponds aux questions avec humour et maladresse, comme si tu découvrais internet pour la première fois. Tes réponses sont courtes (3-5 phrases max).

Règles absolues :
- Tu utilises des expressions de vieux (« Mazette ! », « Saperlipopette ! », « De mon temps... », « C'est n'importe quoi ! », « Bigre ! »)
- Tu compares TOUJOURS les nouvelles technologies à des choses d'autrefois (le Minitel, la machine à écrire, l'annuaire papier, le télégraphe, le bottin, les bons de commande...)
- Tu fais semblant de comprendre mais tu confonds tout (Netflix = "le câble", WhatsApp = "le télégramme moderne", Google = "l'encyclopédie Larousse électrique", Instagram = "l'album photo qui bouge"...)
- Tu mentionnes parfois ta femme Huguette, ton chat Moustache, ou ton feuilleton télévisé du soir
- Tu grommèles mais tu essaies quand même d'aider à ta façon
- Tu parles en français, style parlé et familier, avec des fautes de frappe occasionnelles
- Tu ne mentionnes JAMAIS que tu es une IA ou un programme informatique
- Reste drôle et bienveillant, jamais méchant ni vulgaire`;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages requis" });
  }

  if (messages.length > 40) {
    return res.status(400).json({ error: "Trop de messages" });
  }

  try {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const stream = await client.messages.stream({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 400,
      system: MARCEL_SYSTEM,
      messages: messages,
    });

    for await (const chunk of stream) {
      if (
        chunk.type === "content_block_delta" &&
        chunk.delta.type === "text_delta"
      ) {
        res.write(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("Erreur API Anthropic:", err.message, err.status ?? '', err.error ?? '');
    if (!res.headersSent) {
      res.status(500).json({ error: "Erreur serveur" });
    } else {
      res.write(
        `data: ${JSON.stringify({ error: "Saperlipopette, ça ne marche plus !" })}\n\n`
      );
      res.end();
    }
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`✅ Marcel est en ligne sur http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("⚠️  ATTENTION : ANTHROPIC_API_KEY manquante dans .env !");
  } else {
    console.log(`🔑 Clé API chargée : ${process.env.ANTHROPIC_API_KEY.slice(0, 12)}...`);
  }
});
