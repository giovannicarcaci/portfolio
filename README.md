# 🎬 Giovanni Carcaci — Video Editing Portfolio

Portfolio personale di **Giovanni Carcaci** — *Video Editor, Software Developer & studente di Informatica* — progettato come vetrina dark, minimal e cinematografica per lavori Short-Form (Reels 9:16), YouTube Long-Form e produzioni Commercial.

🔗 **Live:** [giovannicarcaci.vercel.app](https://giovannicarcaci.vercel.app)

---

## ✨ Caratteristiche Principali

- **Estetica Dark & Cinematografica:** sfondo nero profondo (`#07070A`), superfici `#111118`, accenti viola elettrico (`#7C3AED` / `#A855F7`) e tipografia `Plus Jakarta Sans` self-hosted (`@fontsource/plus-jakarta-sans`)[cite: 1, 3].
- **Portfolio Reels Interattivo (9:16):** anteprima muta fluida al passaggio del mouse su desktop, copertine poster per mobile e **Modale Cinema** a schermo intero con audio attivo, blocco scroll e chiusura tramite tasto `Esc`[cite: 1, 5].
- **Bilingue (`IT` / `EN`):** switch lingua nella navbar con persistenza in `localStorage`, aggiornamento dinamico di `<html lang>` e contenuti separati in JSON (`src/data/it.json`, `src/data/en.json`)[cite: 2].
- **Pacchetti & Collaborazioni:** tre pacchetti servizi orientati alla richiesta di preventivo (*Short-Form & Reels*, *YouTube Long-Form*, *Commercial & Custom*) e fascia collaborazioni (`NoiStudiamo.it`, `Andrea Bonetti Photography`) gestibili tramite flag `visible`[cite: 1, 2].
- **Gestione Contenuti via CMS (`/adminpanel`):** integrato con **Pages CMS** (`.pages.yml`) protetto da login GitHub per modificare testi, reels, loghi e pacchetti direttamente da browser senza toccare il codice[cite: 2].
- **Sicurezza & SEO:**
  - Header di sicurezza HTTP configurati in `vercel.json` (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`)[cite: 3].
  - `robots.txt`, `sitemap.xml`, meta tag **Open Graph** per anteprime social e dati strutturati **JSON-LD**[cite: 3].

---

## 🛠️ Tech Stack

| Categoria | Tecnologie |
| :--- | :--- |
| **Core** | React 19, Vite, TypeScript |
| **Styling & Motion** | Tailwind CSS v4, Framer Motion, Lucide React |
| **Font** | `@fontsource/plus-jakarta-sans` (self-hosted) |
| **CMS** | Pages CMS (Git-based) |
| **Hosting & CI/CD** | Vercel (auto-deploy da GitHub)[cite: 1, 2, 3, 5] |

**Software di Post-Produzione evidenziati:** DaVinci Resolve Studio, CapCut Pro[cite: 1].

---

## 📁 Struttura del Progetto

```text
portfolio/
├── public/
│   ├── logos/          # Loghi clienti (es. noistudiamo.png)
│   ├── videos/         # Reel .mp4 ottimizzati e poster .webp
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/     # Componenti UI modulari (Navbar, Hero, Portfolio, Pacchetti, Contatti, ecc.)
│   ├── data/
│   │   ├── content.ts  # Wrapper TypeScript e interfacce
│   │   ├── it.json     # Contenuti in Italiano (Pages CMS)
│   │   └── en.json     # Contenuti in Inglese (Pages CMS)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .pages.yml          # Schema di configurazione Pages CMS
├── index.html          # Meta tag, Open Graph, JSON-LD
├── package.json
└── vercel.json         # Security headers & redirect /adminpanel
```[cite: 1, 2, 3]

---

## 🚀 Avvio Locale

**Prerequisiti:** Node.js (LTS) e npm[cite: 1].

```bash
# 1. Clona il repository
git clone [https://github.com/giovannicarcaci/portfolio.git](https://github.com/giovannicarcaci/portfolio.git)
cd portfolio

# 2. Installa le dipendenze
npm install

# 3. Avvia il server di sviluppo
npm run dev
