# Bolo Khata (बोलो खाता)

**A voice-first udhaar (credit) ledger for kirana shop owners in India.**

Shop owners give credit to regular customers dozens of times a day and still track it in a paper notebook. Bolo Khata lets them keep the khata by speaking one sentence in their own language, while they keep serving customers.

> "Ramesh bhaiya, do kilo chawal aur ek tel, teen sau bees rupaye udhaar"
> → *"Kaunsa Ramesh? Ramesh dhobi ya Ramesh auto wale?"* → "dhobi" → *"Ramesh dhobi, ₹320 udhaar, chawal, tel. Kul baaki ₹1,450. Sahi hai?"* → "haan" → saved ✓

## Run it (one command)

```bash
docker compose up --build
```

Open **http://localhost:3000**. No API keys or `.env` file needed. Demo customers and entries load automatically.

Without Docker:

```bash
npm install
npm start
```

**Deploy your own copy:** [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/h4ck3rx99-stack/bolo-khata)

Use **Chrome (desktop or Android)** for the mic. Speech-to-text and text-to-speech use the browser's built-in Web Speech API. Other browsers can use the "Ya yahan likhiye" text box, which runs the same flow.

## Core voice flow

1. Tap the big mic and speak an entry in Hindi, Hinglish, English, Kannada or Tamil (or a mix).
2. The app picks out the **customer, rupee amount and items**. Item quantities like "do kilo" are not mistaken for the amount.
3. It **reads the entry back** in the language you used and shows a confirm card with the new total.
4. Say **"haan / ok / sari / houdu"** to save, **"nahi"** to cancel, or correct it: *"teen sau nahi, chaar sau"*.
5. If there's no reply within 6 seconds, the entry is saved as an **unconfirmed draft**, so nothing is lost.

You can also say:

| Say | What happens |
|---|---|
| `Sunita ne 500 diye` | Records a payment, reads back the new balance |
| `Imran ka kitna baaki hai?` | Speaks the balance and the date of the last entry |
| `Is hafte kisne paisa nahi diya?` | Speaks the top 3 dues, shows the full list |
| `Aaj kitna udhaar gaya?` | Today's credit and payments |
| `galat hai, hatao` | Undoes the last entry (within 1 minute) |
| `sabko reminder bhejo` | Prepares a WhatsApp reminder per customer, in their language, for the owner to preview and send |

## When things go wrong

| Problem | What the app does |
|---|---|
| Noisy shop / low recognition confidence | Says "Thoda zor se boliye" and listens once more instead of guessing |
| Two customers with the same name | Asks "Kaunsa Ramesh? Ramesh dhobi ya Ramesh auto wale?" using saved nicknames |
| New name | "Naya grahak hai: Suresh. Sahi hai?" and creates the customer |
| Amount missing or unclear | Never saves. Asks "Kitne rupaye?" |
| Numbers in any language | "three fifty", "saade teen sau", "teen sau pachas", "munnooru aivattu" all become ₹350. Also dedh, dhai, sawa and paune |
| Language switch mid-sentence | The whole sentence is parsed together; the reply uses the dominant language |
| Offline | Entries are saved on the phone, marked "pending sync", and sent to the server when back online |
| Customer is asked for something but the owner moves on | A clear new command ("sabko reminder bhejo") starts fresh instead of getting stuck |

## How it works

```
Browser (Chrome)                                   Node server
┌───────────────────────────────────────┐          ┌──────────────────────────┐
│ Web Speech API  ── speech-to-text ──┐ │          │ Express API              │
│                                     ▼ │  JSON    │  /api/state, /entries,   │
│ parser.js  (rules, no key)  → intent, │ ───────▶ │  /customers              │
│            name, amount, items, lang  │          │ data/db.json (volume)    │
│ app.js     conversation state machine │          │ /api/parse  (optional    │
│ speechSynthesis ── reads back ──────▶ │          │   Gemini, if key is set) │
│ localStorage offline queue            │          └──────────────────────────┘
└───────────────────────────────────────┘
```

- **`public/parser.js`** is a multilingual rule parser: number words in Hindi, English, Kannada and Tamil (Latin and native scripts), Devanagari digits, fractions, currency detection, item dictionary, and Indic-to-Latin transliteration so "रमेश" matches the customer "Ramesh". It runs in the browser, so it costs nothing and works without a key.
- **`public/app.js`** is the voice conversation state machine (confirm, choose customer, new customer, ask amount, drafts, undo), plus UI and the offline queue.
- **`server.js`** is the Express API with a JSON-file store. Writes are idempotent, so offline replays never duplicate.
- **Optional AI**: set `GEMINI_API_KEY` (see `.env.example`) and the server uses Gemini only when the rule parser is unsure. Without a key the app shows "AI key not set - using built-in parser" and works fully.

## Tests

```bash
npm test
```

15 tests cover number parsing in four languages, intent detection, name transliteration, and the API, including that it starts without keys.

## Project structure

```
server.js            Express API + JSON store + optional Gemini parser
public/index.html    Mobile UI
public/styles.css    High-contrast, large-text styles
public/parser.js     Multilingual parser (browser + Node)
public/app.js        Voice flow, UI, offline sync
tests/               node:test unit and API tests
Dockerfile, docker-compose.yml
```

## Known limits of this prototype

- The mic needs Chrome and an internet connection, because Chrome's speech recognition runs on Google's servers. Typed entries work offline.
- Kannada and Tamil replies need a matching voice on the device. Hindi and English voices are available on most Android phones.
- WhatsApp reminders open a pre-filled text message. Sending real voice notes needs the WhatsApp Business API, which is planned for the full version.

Built for the Wispr Flow voice-first hackathon, Round 2.
