# 🧓 Marcel — Guide de déploiement

## Structure du projet

```
marcel-app/
├── server.js          ← Backend Node.js (Express + Anthropic)
├── package.json       ← Dépendances
├── .env.example       ← Modèle de configuration
├── .gitignore         ← Ignore .env et node_modules
└── public/
    └── index.html     ← Frontend (HTML/CSS/JS)
```

---

## 1. Prérequis

- **Node.js** v18+ → https://nodejs.org (téléchargez la version LTS)
- **Une clé API Anthropic** → https://console.anthropic.com

---

## 2. Lancer en local

```bash
# 1. Aller dans le dossier
cd marcel-app

# 2. Installer les dépendances
npm install

# 3. Créer le fichier de config
cp .env.example .env

# 4. Éditer .env et mettre votre clé API
#    ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx

# 5. Lancer le serveur
npm start
# → http://localhost:3000
```

Pour le développement (redémarre automatiquement à chaque modification) :
```bash
npm run dev
```

---

## 3. Déploiement en production

### Option A — Railway (le plus simple, gratuit pour commencer)

1. Créez un compte sur https://railway.app
2. Cliquez **New Project → Deploy from GitHub**
3. Pushez votre code sur GitHub (sans le `.env` !)
4. Dans Railway, allez dans **Variables** et ajoutez :
   ```
   ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
   ```
5. Railway détecte automatiquement le `package.json` et lance `npm start`
6. Votre URL est disponible dans **Settings → Domains**

### Option B — Render (gratuit, un peu plus lent au démarrage)

1. Compte sur https://render.com
2. **New → Web Service → Connect GitHub repo**
3. Paramètres :
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`
4. Ajoutez la variable d'environnement `ANTHROPIC_API_KEY`
5. Cliquez **Create Web Service**

### Option C — VPS (DigitalOcean, OVH, etc.)

```bash
# Sur le serveur
git clone <votre-repo>
cd marcel-app
npm install
cp .env.example .env
nano .env   # Ajoutez votre clé API

# Lancer en permanence avec PM2
npm install -g pm2
pm2 start server.js --name marcel
pm2 save
pm2 startup   # Pour démarrer au reboot

# Nginx en reverse proxy (optionnel, pour le port 80)
# proxy_pass http://localhost:3000;
```

---

## 4. ⚠️ Sécurité — points importants

- **Ne commitez JAMAIS `.env`** sur GitHub → le `.gitignore` s'en occupe
- La clé API Anthropic n'est **jamais envoyée au navigateur** — elle reste côté serveur
- Le streaming SSE est géré côté serveur, le client ne voit que le texte

---

## 5. Personnaliser Marcel

Pour changer la personnalité de Marcel, éditez la constante `MARCEL_SYSTEM` dans `server.js`.

Pour changer les suggestions, éditez les boutons `.sugg` dans `public/index.html`.
