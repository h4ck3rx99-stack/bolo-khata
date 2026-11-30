/*
 * Bolo Khata - voice conversation + UI.
 * Uses the browser's Web Speech API (speech-to-text and text-to-speech), so it
 * needs no API key. Optional server-side AI parsing is used only if enabled.
 */
(function () {
  'use strict';
  const P = window.BoloParser;
  const $ = (id) => document.getElementById(id);

  // ------------------------------------------------------------ replies (i18n)
  const T = {
    hi: {
      added: '{name}, ₹{amt} उधार{items}। कुल बाकी ₹{total}। सही है?',
      payment: '{name} से ₹{amt} मिले। अब बाकी ₹{total}। सही है?',
      saved: 'सेव हो गया। {name} का कुल बाकी ₹{total}।',
      cancelled: 'ठीक है, नहीं जोड़ा।',
      askAmount: 'कितने रुपये?',
      askName: 'किसके नाम पर? नाम बोलिए।',
      louder: 'थोड़ा ज़ोर से बोलिए।',
      which: 'कौनसा {name}? {options}?',
      newCustomer: 'नया ग्राहक है: {name}। सही है?',
      nameAgain: 'नाम फिर से बोलिए।',
      balance: '{name} का ₹{total} बाकी है। आखिरी एंट्री {date}।',
      balanceZero: '{name} का कुछ बाकी नहीं है।',
      unpaid: 'सबसे ज़्यादा बाकी: {list}।',
      unpaidNone: 'किसी का कुछ बाकी नहीं है।',
      today: 'आज कुल ₹{amt} उधार गया, और ₹{paid} वापस आए।',
      undone: 'आखिरी एंट्री हटा दी: {name}, ₹{amt}।',
      cannotUndo: 'हटाने के लिए कोई ताज़ा एंट्री नहीं है। एक मिनट के अंदर ही हटा सकते हैं।',
      draft: 'जवाब नहीं मिला, एंट्री ड्राफ्ट में रखी है।',
      notUnderstood: 'समझ नहीं आया। ऐसे बोलिए: रमेश, तीन सौ रुपये उधार।',
      confirmAgain: 'हाँ या ना बोलिए।',
      reminders: '{n} ग्राहकों के रिमाइंडर तैयार हैं। स्क्रीन पर देखकर भेजिए।',
      remindersNone: 'किसी का बाकी नहीं है, रिमाइंडर की ज़रूरत नहीं।',
      reminderMsg: 'नमस्ते {name} जी, आपका ₹{total} उधार बाकी है। सुविधा से चुका दीजिए। धन्यवाद, {shop}',
      or: ' या ',
      itemsJoin: ', ',
    },
    en: {
      added: '{name}, ₹{amt} on credit{items}. Total due ₹{total}. Correct?',
      payment: 'Received ₹{amt} from {name}. Now due ₹{total}. Correct?',
      saved: 'Saved. {name} owes ₹{total} in total.',
      cancelled: 'Okay, not added.',
      askAmount: 'How many rupees?',
      askName: 'For which customer? Say the name.',
      louder: 'Please speak a little louder.',
      which: 'Which {name}? {options}?',
      newCustomer: 'New customer: {name}. Correct?',
      nameAgain: 'Please say the name again.',
      balance: '{name} owes ₹{total}. Last entry {date}.',
      balanceZero: '{name} owes nothing.',
      unpaid: 'Highest dues: {list}.',
      unpaidNone: 'Nobody owes anything.',
      today: 'Today ₹{amt} went on credit and ₹{paid} came back.',
      undone: 'Removed the last entry: {name}, ₹{amt}.',
      cannotUndo: 'No recent entry to remove. You can undo only within one minute.',
      draft: 'No reply, so I kept the entry as a draft.',
      notUnderstood: 'Sorry, I did not get that. Try: Ramesh, three hundred rupees credit.',
      confirmAgain: 'Please say yes or no.',
      reminders: 'Reminders ready for {n} customers. Check the screen and send.',
      remindersNone: 'Nobody has dues, no reminders needed.',
      reminderMsg: 'Hello {name}, ₹{total} is pending on your account. Please pay when convenient. Thank you, {shop}',
      or: ' or ',
      itemsJoin: ', ',
    },
    kn: {
      added: '{name}, ₹{amt} ಸಾಲ{items}. ಒಟ್ಟು ಬಾಕಿ ₹{total}. ಸರಿನಾ?',
      payment: '{name} ಇಂದ ₹{amt} ಬಂತು. ಈಗ ಬಾಕಿ ₹{total}. ಸರಿನಾ?',
      saved: 'ಉಳಿಸಲಾಗಿದೆ. {name} ಒಟ್ಟು ಬಾಕಿ ₹{total}.',
      cancelled: 'ಸರಿ, ಸೇರಿಸಿಲ್ಲ.',
      askAmount: 'ಎಷ್ಟು ರೂಪಾಯಿ?',
      askName: 'ಯಾರ ಹೆಸರಿಗೆ? ಹೆಸರು ಹೇಳಿ.',
      louder: 'ಸ್ವಲ್ಪ ಜೋರಾಗಿ ಹೇಳಿ.',
      which: 'ಯಾವ {name}? {options}?',
      newCustomer: 'ಹೊಸ ಗ್ರಾಹಕ: {name}. ಸರಿನಾ?',
      nameAgain: 'ಹೆಸರು ಮತ್ತೆ ಹೇಳಿ.',
      balance: '{name} ಬಾಕಿ ₹{total}.',
      balanceZero: '{name} ಏನೂ ಬಾಕಿ ಇಲ್ಲ.',
      unpaidNone: 'ಯಾರದೂ ಬಾಕಿ ಇಲ್ಲ.',
      draft: 'ಉತ್ತರ ಬರಲಿಲ್ಲ, ಡ್ರಾಫ್ಟ್ ಆಗಿ ಇಟ್ಟಿದ್ದೇನೆ.',
      notUnderstood: 'ಅರ್ಥ ಆಗಲಿಲ್ಲ, ಮತ್ತೆ ಹೇಳಿ.',
      confirmAgain: 'ಹೌದು ಅಥವಾ ಇಲ್ಲ ಹೇಳಿ.',
      reminderMsg: 'ನಮಸ್ಕಾರ {name}, ನಿಮ್ಮ ₹{total} ಬಾಕಿ ಇದೆ. ದಯವಿಟ್ಟು ಪಾವತಿಸಿ. ಧನ್ಯವಾದ, {shop}',
      or: ' ಅಥವಾ ',
      itemsJoin: ', ',
    },
    ta: {
      added: '{name}, ₹{amt} கடன்{items}. மொத்த பாக்கி ₹{total}. சரியா?',
      payment: '{name} கிட்ட ₹{amt} வந்தது. இப்போ பாக்கி ₹{total}. சரியா?',
      saved: 'சேமிக்கப்பட்டது. {name} மொத்த பாக்கி ₹{total}.',
      cancelled: 'சரி, சேர்க்கவில்லை.',
      askAmount: 'எவ்வளவு ரூபாய்?',
      askName: 'யார் பெயரில்? பெயர் சொல்லுங்க.',
      louder: 'கொஞ்சம் சத்தமா சொல்லுங்க.',
      which: 'எந்த {name}? {options}?',
      newCustomer: 'புது வாடிக்கையாளர்: {name}. சரியா?',
      nameAgain: 'பெயரை மறுபடியும் சொல்லுங்க.',
      balance: '{name} பாக்கி ₹{total}.',
      balanceZero: '{name} பாக்கி எதுவும் இல்லை.',
      unpaidNone: 'யாருக்கும் பாக்கி இல்லை.',
      draft: 'பதில் வரவில்லை, டிராஃப்ட்டாக வைத்தேன்.',
      notUnderstood: 'புரியல, மறுபடியும் சொல்லுங்க.',
      confirmAgain: 'ஆமா அல்லது இல்லை சொல்லுங்க.',
      reminderMsg: 'வணக்கம் {name}, உங்கள் ₹{total} பாக்கி உள்ளது. தயவுசெய்து செலுத்துங்கள். நன்றி, {shop}',
      or: ' அல்லது ',
      itemsJoin: ', ',
    },
  };
  T.te = T.en;
  const TTS_LANG = { hi: 'hi-IN', en: 'en-IN', kn: 'kn-IN', ta: 'ta-IN', te: 'te-IN' };

  function tr(lang, key, vars) {
    const tpl = (T[lang] && T[lang][key]) || T.hi[key] || T.en[key] || key;
    return tpl.replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? vars[k] : ''));
  }
  const money = (n) => Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  // balance for speech: a negative balance means the customer paid in advance
  const ADV = { hi: 'एडवांस', en: 'advance', kn: 'ಮುಂಗಡ', ta: 'முன்பணம்' };
  const bal = (n, lang) => (n < 0 ? money(-n) + ' ' + (ADV[lang] || ADV.en) : money(n));

  // ------------------------------------------------------------------ state
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('bk.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('bk.' + k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  };
  const state = {
    customers: [],
    entries: [],
    ai: { enabled: false, message: 'AI key not set - using built-in parser' },
    queue: LS.get('queue', []),
    settings: Object.assign({ micLang: 'hi-IN', shop: 'Sharma General Store' }, LS.get('settings', {})),
    convo: { mode: 'idle', pending: null, lang: 'hi', retries: 0, confirmTries: 0, askTries: 0 },
    lastSaved: null, // { id, at }
    expanded: null,
  };

  const uid = (p) => p + '-' + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const custById = (id) => state.customers.find((c) => c.id === id);
  const displayName = (c) => (c ? c.name + (c.nickname ? ' (' + c.nickname + ')' : '') : '');
  const spokenName = (c) => (c ? c.name + (c.nickname && sameNameCount(c.name) > 1 ? ' ' + c.nickname : '') : '');
  const sameNameCount = (name) => state.customers.filter((c) => c.name.toLowerCase() === name.toLowerCase()).length;

  function balanceOf(customerId) {
    return state.entries
      .filter((e) => e.customerId === customerId && e.status === 'confirmed')
      .reduce((s, e) => s + (e.type === 'udhaar' ? e.amount : -e.amount), 0);
  }
  function lastEntryOf(customerId) {
    return state.entries.filter((e) => e.customerId === customerId && e.status === 'confirmed')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  }
  const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString();
  function niceDate(iso, lang) {
    const d = new Date(iso); const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86400000);
    if (lang === 'hi') return days === 0 ? 'आज' : days === 1 ? 'कल' : days + ' दिन पहले';
    if (lang === 'en') return days === 0 ? 'today' : days === 1 ? 'yesterday' : days + ' days ago';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
  function cache() { LS.set('data', { customers: state.customers, entries: state.entries }); }

  // -------------------------------------------------------------- API + sync
  async function request(method, url, body) {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok && res.status >= 500) throw new Error('server ' + res.status);
    return res.json();
  }
  // Writes are optimistic: local state changes first, server call is queued if offline.
  async function send(method, url, body) {
    state.queue.push({ method, url, body });
    LS.set('queue', state.queue);
    await flush();
  }
  let flushing = false;
  async function flush() {
    if (flushing) return;
    flushing = true;
    try {
      while (state.queue.length) {
        const op = state.queue[0];
        try { await request(op.method, op.url, op.body); } catch { break; }
        state.queue.shift();
        LS.set('queue', state.queue);
      }
    } finally { flushing = false; renderStatus(); renderToday(); }
  }
  async function loadState() {
    try {
      const data = await request('GET', '/api/state');
      state.customers = data.customers; state.entries = data.entries; state.ai = data.ai;
      // re-apply queued offline ops locally so they are not lost from view
      state.queue.forEach((op) => {
        if (op.method === 'POST' && op.url === '/api/entries' && !state.entries.some((e) => e.id === op.body.id)) state.entries.push(op.body);
        if (op.method === 'POST' && op.url === '/api/customers' && !state.customers.some((c) => c.id === op.body.id)) state.customers.push(op.body);
      });
      cache();
    } catch {
      const c = LS.get('data', { customers: [], entries: [] });
      state.customers = c.customers; state.entries = c.entries;
    }
    renderAll();
    flush();
  }

  async function addEntry(p, status) {
    const entry = { id: uid('e'), customerId: p.customer.id, type: p.type, amount: p.amount, items: p.items || [],
      status, raw: p.raw || '', lang: p.lang, createdAt: new Date().toISOString() };
    state.entries.push(entry); cache();
    if (status === 'confirmed') state.lastSaved = { id: entry.id, at: Date.now() };
    renderAll();
    send('POST', '/api/entries', entry);
    return entry;
  }
  function addCustomer(name, lang, nickname) {
    const c = { id: uid('c'), name, nickname: nickname || '', phone: '', lang: lang || 'hi', createdAt: new Date().toISOString() };
    state.customers.push(c); cache(); renderCustomers();
    send('POST', '/api/customers', c);
    return c;
  }

  // ----------------------------------------------------------- speech output
  let voices = [];
  function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

  function speak(text, lang, then) {
    setMic('speaking');
    const done = () => { setMic('idle'); if (then) then(); };
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setTimeout(done, 300); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/₹\s?/g, '₹ '));
    const code = TTS_LANG[lang] || 'hi-IN';
    u.lang = code;
    const v = voices.find((x) => x.lang === code) || voices.find((x) => x.lang && x.lang.startsWith(code.slice(0, 2)));
    if (v) u.voice = v;
    u.rate = 1.0;
    let finished = false;
    const finish = () => { if (!finished) { finished = true; done(); } };
    u.onend = finish; u.onerror = finish;
    setTimeout(finish, Math.min(15000, 1500 + text.length * 90)); // safety net if onend never fires
    speechSynthesis.speak(u);
  }

  function say(key, vars, opts) {
    const o = opts || {};
    const lang = o.lang || state.convo.lang;
    const text = tr(lang, key, vars);
    $('replyText').textContent = text;
    if (!o.keepCard) hideCard();
    // keep the mic open for the answer only when the owner is talking (not typing/tapping)
    const autoListen = o.listen && state.convo.viaVoice && SR;
    speak(text, lang, autoListen ? () => listen(o.listen) : null);
    return text;
  }

  // ------------------------------------------------------------ speech input
  const MIC_BLOCKED = 'Mic ki permission band hai. Address bar mein 🔒 icon dabaiye → Microphone → Allow, phir page reload kariye. Tab tak neeche likh kar entry kariye.';
  const BRAVE_MSG = 'Brave browser mein voice nahi chalti. Chrome ya Edge mein kholiye, ya neeche likhiye.';
  const UNSUPPORTED_MSG = 'Is browser mein voice support nahi hai (Firefox/Safari/app ke andar ka browser). Chrome ya Edge mein kholiye, ya neeche likh kar bhejiye.';
  function micMsg(t) { hideCard(); $('replyText').textContent = t; }
  let micReady = false;
  // Ask for the microphone explicitly on the first tap, so the browser always shows its permission prompt.
  async function ensureMic() {
    if (micReady) return true;
    if (!window.isSecureContext) { micMsg('Mic sirf https:// link par chalta hai. Page ko https se kholiye.'); return false; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return true; // let speech recognition ask instead
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      micReady = true;
      return true;
    } catch (err) {
      const n = err && err.name;
      if (n === 'NotAllowedError' || n === 'SecurityError') micMsg(MIC_BLOCKED);
      else if (n === 'NotFoundError' || n === 'OverconstrainedError') micMsg('Mic nahi mila. Mic/headset lagaiye ya Windows settings mein mic on kariye.');
      else if (n === 'NotReadableError') micMsg('Mic koi aur app use kar raha hai (Zoom/Meet?). Use band karke phir try kariye.');
      else micMsg('Mic shuru nahi hua (' + (n || 'error') + '). Neeche likh kar bhi entry kar sakte hain.');
      return false;
    }
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null; let listening = false; let gotResult = false; let silenceTimer = null; let listenMode = 'idle';

  function setMic(s) {
    const btn = $('micBtn');
    btn.classList.toggle('listening', s === 'listening');
    btn.classList.toggle('speaking', s === 'speaking');
    $('micLabel').textContent = s === 'listening' ? 'Sun raha hoon… boliye' : s === 'speaking' ? 'Bol raha hoon…' : 'Bolne ke liye dabaiye';
  }

  function listen(mode, userInitiated) {
    if (!SR) {
      if (userInitiated) micMsg(UNSUPPORTED_MSG);
      return;
    }
    stopListening(true);
    listenMode = mode || 'idle';
    gotResult = false;
    rec = new SR();
    rec.lang = state.settings.micLang;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = false;
    rec.onresult = (ev) => {
      let interim = ''; let final = ''; let conf = 0;
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) { final += r[0].transcript; conf = r[0].confidence; } else interim += r[0].transcript;
      }
      if (interim) $('heard').textContent = '“' + interim + '…”';
      if (final) {
        gotResult = true;
        clearTimeout(silenceTimer);
        handle(final.trim(), conf, 'voice');
      }
    };
    rec.onerror = (ev) => {
      const e = ev.error;
      if (e === 'aborted') return;
      if (e === 'no-speech') { if (listenMode !== 'confirm') micMsg('Kuch suna nahi. Mic dabakar phir se boliye.'); return; }
      if (e === 'not-allowed' || e === 'service-not-allowed') { micReady = false; micMsg(MIC_BLOCKED); return; }
      if (e === 'audio-capture') { micMsg('Mic nahi mila. Mic/headset lagaiye ya Windows settings mein mic on kariye.'); return; }
      if (e === 'network') { micMsg(navigator.brave ? BRAVE_MSG : 'Mic ke liye internet chahiye. Abhi neeche likh kar entry kariye, baad mein sync ho jayegi.'); return; }
      if (e === 'language-not-supported') { micMsg('Yeh bhasha is browser mein nahi chalti. Madad tab mein Hindi ya English chuniye.'); return; }
      micMsg('Mic error: ' + e + '. Neeche likh kar bhi entry kar sakte hain.');
    };
    rec.onend = () => {
      listening = false;
      clearTimeout(silenceTimer);
      if (!gotResult) {
        setMic('idle');
        if (listenMode === 'confirm' && state.convo.mode === 'confirmEntry') saveDraft();
      }
    };
    try { rec.start(); listening = true; setMic('listening'); } catch (err) { setMic('idle'); micMsg('Mic shuru nahi hua (' + (err && err.name || 'error') + '). Page reload karke phir try kariye.'); }
    // the owner has 6 seconds to answer a confirmation, else it is kept as a draft
    if (listenMode === 'confirm') silenceTimer = setTimeout(() => { if (!gotResult) stopListening(); }, 6000);
  }
  function stopListening(silent) {
    clearTimeout(silenceTimer);
    if (rec) {
      if (silent) { rec.onend = null; rec.onresult = null; rec.onerror = null; }
      try { rec.abort(); } catch { /* not running */ }
    }
    rec = null; listening = false;
    if (silent) setMic('idle');
  }

  // ------------------------------------------------------- conversation core
  function resetConvo() {
    Object.assign(state.convo, { mode: 'idle', pending: null, retries: 0, confirmTries: 0, askTries: 0 });
    hideCard(); hideOptions();
  }

  async function handle(text, confidence, source) {
    if (!text) return;
    $('heard').textContent = 'Aapne kaha: “' + text + '”';
    if (state.convo.mode === 'idle' || source === 'voice') state.convo.viaVoice = source === 'voice';
    // low confidence (noisy shop): ask once to repeat instead of guessing
    if (source === 'voice' && confidence > 0 && confidence < 0.45 && state.convo.retries < 1) {
      state.convo.retries += 1;
      say('louder', null, { listen: state.convo.mode === 'confirmEntry' ? 'confirm' : 'idle', keepCard: state.convo.mode === 'confirmEntry' });
      return;
    }
    state.convo.retries = 0;
    let m = state.convo.mode;
    // A clear new command in the middle of a follow-up question starts fresh instead of getting stuck
    if (m !== 'idle') {
      const r = P.parse(text, state.customers);
      const standalone = ['reminder', 'unpaid', 'today'].includes(r.intent) ||
        (m !== 'confirmEntry' && r.intent === 'undo') ||
        (m !== 'confirmEntry' && m !== 'askAmount' && (r.intent === 'udhaar' || r.intent === 'payment') && r.amount && r.matches.length);
      if (standalone) { resetConvo(); m = 'idle'; }
    }
    if (m === 'confirmEntry') return onConfirm(text);
    if (m === 'chooseCustomer') return onChoose(text);
    if (m === 'confirmNewCustomer') return onNewCustomer(text);
    if (m === 'askName') return onAskName(text);
    if (m === 'askAmount') return onAskAmount(text);
    return onIdle(text);
  }

  async function onIdle(text) {
    let r = P.parse(text, state.customers);
    // Optional AI fallback when the rules are unsure
    if (state.ai.enabled && (r.intent === 'unknown' || ((r.intent === 'udhaar' || r.intent === 'payment') && !r.name))) {
      try {
        const ai = await request('POST', '/api/parse', { text });
        if (ai && !ai.error) {
          const matches = ai.customer ? P.matchCustomers(P.tokenize(ai.customer), state.customers) : r.matches;
          r = Object.assign({}, r, { intent: ai.intent || r.intent, amount: ai.amount || r.amount,
            items: ai.items && ai.items.length ? ai.items : r.items, name: ai.customer || r.name, matches, lang: ai.lang || r.lang });
        }
      } catch { /* fall back to rules silently */ }
    }
    const micBase = state.settings.micLang.slice(0, 2);
    state.convo.lang = r.lang || (T[micBase] && micBase !== 'te' ? micBase : 'hi');
    if (state.convo.lang === 'te') state.convo.lang = 'en';
    const lang = state.convo.lang;

    switch (r.intent) {
      case 'undo': return undoLast();
      case 'reminder': {
        showTab('reminders');
        const n = remindersData().length;
        return say(n ? 'reminders' : 'remindersNone', { n });
      }
      case 'unpaid': {
        const top = state.customers.map((c) => ({ c, b: balanceOf(c.id) })).filter((x) => x.b > 0)
          .sort((a, b) => b.b - a.b).slice(0, 3);
        if (!top.length) return say('unpaidNone');
        const list = top.map((x) => spokenName(x.c) + ' ₹' + money(x.b)).join(', ');
        showTab('customers');
        return say('unpaid', { list });
      }
      case 'today': {
        const t = state.entries.filter((e) => e.status === 'confirmed' && isToday(e.createdAt));
        const amt = t.filter((e) => e.type === 'udhaar').reduce((s, e) => s + e.amount, 0);
        const paid = t.filter((e) => e.type === 'payment').reduce((s, e) => s + e.amount, 0);
        return say('today', { amt: money(amt), paid: money(paid) });
      }
      case 'balance':
      case 'udhaar':
      case 'payment': {
        const p = { type: r.intent, amount: r.amount, items: r.items, name: r.name, matches: r.matches,
          customer: null, lang, raw: text };
        state.convo.pending = p;
        return proceed();
      }
      default:
        if (r.matches.length && !r.amount) { // just a name => tell balance
          state.convo.pending = { type: 'balance', name: r.name, matches: r.matches, customer: null, lang, raw: text };
          return proceed();
        }
        return say('notUnderstood');
    }
  }

  function proceed() {
    const p = state.convo.pending;
    if (!p) return resetConvo();
    if (!p.customer) {
      const ms = p.matches || [];
      if (ms.length > 1) {
        state.convo.mode = 'chooseCustomer';
        p.options = ms.map((x) => x.customer);
        const options = p.options.map((c) => c.name + ' ' + (c.nickname || '')).map((s) => s.trim()).join(tr(p.lang, 'or'));
        showOptions(p.options);
        return say('which', { name: p.options[0].name, options }, { listen: 'idle', keepOptions: true });
      }
      if (ms.length === 1) p.customer = ms[0].customer;
      else if (p.name) {
        if (p.type === 'balance') { // asking balance of an unknown person
          state.convo.mode = 'askName';
          return say('nameAgain', null, { listen: 'idle' });
        }
        state.convo.mode = 'confirmNewCustomer';
        return say('newCustomer', { name: p.name }, { listen: 'idle' });
      } else {
        state.convo.mode = 'askName';
        return say('askName', null, { listen: 'idle' });
      }
    }
    hideOptions();
    const c = p.customer;
    if (p.type === 'balance') {
      const b = balanceOf(c.id); const last = lastEntryOf(c.id);
      resetConvo();
      return say(b > 0 ? 'balance' : 'balanceZero', { name: spokenName(c), total: money(b), date: last ? niceDate(last.createdAt, state.convo.lang) : '-' });
    }
    if (!p.amount) {
      state.convo.mode = 'askAmount';
      return say('askAmount', null, { listen: 'idle' });
    }
    return askConfirm();
  }

  function askConfirm() {
    const p = state.convo.pending; const c = p.customer;
    const total = balanceOf(c.id) + (p.type === 'udhaar' ? p.amount : -p.amount);
    state.convo.mode = 'confirmEntry';
    showCard(p, total);
    const items = p.items && p.items.length ? ', ' + p.items.join(tr(p.lang, 'itemsJoin')) : '';
    say(p.type === 'payment' ? 'payment' : 'added', { name: spokenName(c), amt: money(p.amount), total: bal(total, p.lang), items },
      { listen: 'confirm', keepCard: true });
  }

  async function onConfirm(text) {
    const p = state.convo.pending;
    const yn = P.yesNo(text);
    const phrases = P.numberPhrases(P.tokenize(text)).filter((x) => x.value >= 1);
    if (phrases.length && yn !== 'yes') { // correction: "teen sau nahi, chaar sau"
      p.amount = phrases[phrases.length - 1].value;
      state.convo.confirmTries = 0;
      return askConfirm();
    }
    if (yn === 'yes') {
      const entry = await addEntry(p, 'confirmed');
      const total = balanceOf(p.customer.id);
      playChime();
      resetConvo();
      return say('saved', { name: spokenName(custById(entry.customerId)), total: bal(total, state.convo.lang) });
    }
    if (yn === 'no' || /hatao|cancel|हटाओ|rehne do|chhodo/.test(P.normalize(text))) {
      resetConvo();
      return say('cancelled');
    }
    state.convo.confirmTries += 1;
    if (state.convo.confirmTries >= 2) return saveDraft();
    return say('confirmAgain', null, { listen: 'confirm', keepCard: true });
  }

  function onChoose(text) {
    const p = state.convo.pending; const opts = p.options || [];
    let pick = null;
    const idx = P.ordinal(text);
    if (idx >= 0 && idx < opts.length) pick = opts[idx];
    if (!pick) {
      const toks = P.tokenize(text);
      pick = opts.find((c) => String(c.nickname || '').toLowerCase().split(/\s+/)
        .filter((w) => w.length > 2 && !['wale', 'wala', 'wali'].includes(w))
        .some((n) => toks.some((t) => P.similar(t, n))));
    }
    if (!pick) return say('which', { name: opts[0].name, options: opts.map((c) => (c.name + ' ' + c.nickname).trim()).join(tr(p.lang, 'or')) }, { listen: 'idle' });
    p.customer = pick;
    return proceed();
  }

  function onNewCustomer(text) {
    const p = state.convo.pending; const yn = P.yesNo(text);
    if (yn === 'yes') {
      p.customer = addCustomer(p.name, p.lang);
      return proceed();
    }
    const newName = P.guessName(P.tokenize(text));
    if (yn === 'no' && !newName) {
      state.convo.mode = 'askName';
      return say('nameAgain', null, { listen: 'idle' });
    }
    if (newName) { p.name = newName; p.matches = P.matchCustomers(P.tokenize(text), state.customers); return proceed(); }
    return say('newCustomer', { name: p.name }, { listen: 'idle' });
  }

  function onAskName(text) {
    const p = state.convo.pending; const toks = P.tokenize(text);
    const matches = P.matchCustomers(toks, state.customers);
    const name = matches.length ? matches[0].customer.name : P.guessName(toks);
    state.convo.askTries += 1;
    if (!name) {
      if (state.convo.askTries >= 2) { resetConvo(); return say('cancelled'); }
      return say('askName', null, { listen: 'idle' });
    }
    p.name = name; p.matches = matches;
    if (!p.amount) { const a = P.extractAmount(toks).amount; if (a) p.amount = a; }
    return proceed();
  }

  function onAskAmount(text) {
    const p = state.convo.pending;
    const toks = P.tokenize(text);
    const phrases = P.numberPhrases(toks).filter((x) => x.value >= 1);
    const a = P.extractAmount(toks).amount || (phrases.length ? phrases[phrases.length - 1].value : null);
    state.convo.askTries += 1;
    if (!a) {
      if (state.convo.askTries >= 2) { resetConvo(); return say('cancelled'); }
      return say('askAmount', null, { listen: 'idle' }); // never save without a clear amount
    }
    p.amount = a;
    return askConfirm();
  }

  async function saveDraft() {
    const p = state.convo.pending;
    if (!p || !p.customer || !p.amount) return resetConvo();
    await addEntry(p, 'draft');
    resetConvo();
    say('draft');
  }

  function undoLast() {
    const ls = state.lastSaved;
    const e = ls && state.entries.find((x) => x.id === ls.id);
    if (!e || Date.now() - ls.at > 60000) return say('cannotUndo');
    state.entries = state.entries.filter((x) => x.id !== e.id); cache();
    state.lastSaved = null;
    send('DELETE', '/api/entries/' + encodeURIComponent(e.id));
    renderAll();
    return say('undone', { name: spokenName(custById(e.customerId)), amt: money(e.amount) });
  }

  function playChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [660, 880].forEach((f, i) => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.2);
        o.start(ctx.currentTime + i * 0.12); o.stop(ctx.currentTime + i * 0.12 + 0.22);
      });
    } catch { /* audio not available */ }
  }

  // ---------------------------------------------------------------- render
  function showCard(p, total) {
    $('confirmCard').classList.remove('hidden');
    $('ccName').textContent = displayName(p.customer);
    $('ccType').textContent = p.type === 'payment' ? 'Payment' : 'Udhaar';
    $('ccType').classList.toggle('payment', p.type === 'payment');
    $('ccAmount').textContent = '₹' + money(p.amount);
    $('ccItems').textContent = (p.items || []).join(', ');
    $('ccTotal').textContent = '₹' + money(total);
  }
  function hideCard() { $('confirmCard').classList.add('hidden'); }
  function showOptions(list) {
    const box = $('optionBox'); box.innerHTML = ''; box.classList.remove('hidden');
    list.forEach((c, i) => {
      const b = document.createElement('button');
      b.className = 'btn option'; b.textContent = (i + 1) + '. ' + displayName(c);
      b.onclick = () => { stopListening(true); state.convo.pending.customer = c; proceed(); };
      box.appendChild(b);
    });
  }
  function hideOptions() { $('optionBox').classList.add('hidden'); $('optionBox').innerHTML = ''; }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function renderToday() {
    const list = $('todayList'); list.innerHTML = '';
    const pendingIds = new Set(state.queue.filter((q) => q.url === '/api/entries').map((q) => q.body.id));
    const today = state.entries.filter((e) => isToday(e.createdAt)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const conf = today.filter((e) => e.status === 'confirmed');
    const udh = conf.filter((e) => e.type === 'udhaar').reduce((s, e) => s + e.amount, 0);
    const paid = conf.filter((e) => e.type === 'payment').reduce((s, e) => s + e.amount, 0);
    $('todaySummary').textContent = `Udhaar ₹${money(udh)} · Wapas ₹${money(paid)}`;
    if (!today.length) { list.appendChild(el('li', 'empty', 'Aaj abhi koi entry nahi.')); return; }
    today.forEach((e) => {
      const li = el('li', 'entry' + (e.status === 'draft' ? ' draft' : ''));
      const left = el('div');
      const who = el('div', 'who', displayName(custById(e.customerId)) || '?');
      if (e.status === 'draft') who.appendChild(el('span', 'badge draft', 'unconfirmed'));
      if (pendingIds.has(e.id)) who.appendChild(el('span', 'badge pending', 'pending sync'));
      left.appendChild(who);
      const time = new Date(e.createdAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
      left.appendChild(el('div', 'meta', time + (e.items && e.items.length ? ' · ' + e.items.join(', ') : '')));
      li.appendChild(left);
      const right = el('div');
      right.appendChild(el('div', 'amt ' + e.type, (e.type === 'payment' ? '− ' : '+ ') + '₹' + money(e.amount)));
      if (e.status === 'draft') {
        const ok = el('button', 'btn small yes', 'Confirm');
        ok.onclick = () => { e.status = 'confirmed'; cache(); send('PATCH', '/api/entries/' + encodeURIComponent(e.id), { status: 'confirmed' }); renderAll(); };
        const del = el('button', 'btn small no', '✗');
        del.setAttribute('aria-label', 'Delete draft');
        del.onclick = () => { state.entries = state.entries.filter((x) => x.id !== e.id); cache(); send('DELETE', '/api/entries/' + encodeURIComponent(e.id)); renderAll(); };
        const row = el('div', 'row'); row.style.marginTop = '6px'; row.append(ok, del); right.appendChild(row);
      }
      li.appendChild(right);
      list.appendChild(li);
    });
  }

  function renderCustomers() {
    const list = $('customerList'); list.innerHTML = '';
    const rows = state.customers.map((c) => ({ c, b: balanceOf(c.id) })).sort((a, b) => b.b - a.b);
    const total = rows.reduce((s, r) => s + Math.max(0, r.b), 0);
    $('totalDue').textContent = `Kul baaki ₹${money(total)}`;
    if (!rows.length) list.appendChild(el('li', 'empty', 'Abhi koi grahak nahi.'));
    rows.forEach(({ c, b }) => {
      const li = el('li', 'customer');
      const top = el('div', 'top-line');
      const left = el('div');
      left.appendChild(el('div', 'who', c.name));
      left.appendChild(el('div', 'nick', [c.nickname, c.phone, (c.lang || 'hi').toUpperCase()].filter(Boolean).join(' · ')));
      top.appendChild(left);
      top.appendChild(el('div', 'amt ' + (b > 0 ? 'udhaar' : 'payment'), '₹' + money(b)));
      top.onclick = () => { state.expanded = state.expanded === c.id ? null : c.id; renderCustomers(); };
      li.appendChild(top);
      if (state.expanded === c.id) {
        const h = el('div', 'history');
        state.entries.filter((e) => e.customerId === c.id).sort((a, x) => x.createdAt.localeCompare(a.createdAt)).slice(0, 6).forEach((e) => {
          const r = el('div');
          r.append(el('span', null, new Date(e.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + (e.status === 'draft' ? ' (draft)' : '') + (e.items && e.items.length ? ' · ' + e.items.join(', ') : '')),
            el('span', 'amt ' + e.type, (e.type === 'payment' ? '− ' : '+ ') + '₹' + money(e.amount)));
          h.appendChild(r);
        });
        const edit = el('button', 'btn small ghost', 'Edit');
        edit.style.marginTop = '8px';
        edit.onclick = () => fillCustomerForm(c);
        h.appendChild(edit);
        li.appendChild(h);
      }
      list.appendChild(li);
    });
  }
  function fillCustomerForm(c) {
    $('customerFormTitle').textContent = c ? 'Grahak badlein' : 'Naya grahak';
    $('cfId').value = c ? c.id : ''; $('cfName').value = c ? c.name : ''; $('cfNick').value = c ? c.nickname : '';
    $('cfPhone').value = c ? c.phone : ''; $('cfLang').value = c ? c.lang || 'hi' : 'hi';
    if (c) $('customerForm').scrollIntoView({ behavior: 'smooth' });
  }

  function remindersData() {
    return state.customers.map((c) => ({ c, b: balanceOf(c.id) })).filter((x) => x.b > 0).sort((a, b) => b.b - a.b)
      .map(({ c, b }) => ({ c, b, msg: tr(c.lang || 'hi', 'reminderMsg', { name: c.name, total: money(b), shop: state.settings.shop }) }));
  }
  function renderReminders() {
    const list = $('reminderList'); list.innerHTML = '';
    const data = remindersData();
    $('reminderSummary').textContent = data.length + ' grahak';
    if (!data.length) list.appendChild(el('li', 'empty', 'Kisi ka baaki nahi hai.'));
    data.forEach(({ c, b, msg }) => {
      const li = el('li', 'reminder');
      const head = el('div', 'top-line');
      head.style.display = 'flex'; head.style.justifyContent = 'space-between';
      head.append(el('div', 'who', displayName(c)), el('div', 'amt udhaar', '₹' + money(b)));
      li.appendChild(head);
      li.appendChild(el('div', 'msg', msg));
      const actions = el('div', 'actions');
      const play = el('button', 'btn small ghost', '🔊 Suno');
      play.onclick = () => speak(msg, c.lang || 'hi');
      actions.appendChild(play);
      if (c.phone) {
        const a = el('a', 'btn small wa', 'WhatsApp pe bhejo');
        const phone = c.phone.replace(/\D/g, '');
        a.href = 'https://wa.me/' + (phone.length === 10 ? '91' + phone : phone) + '?text=' + encodeURIComponent(msg);
        a.target = '_blank'; a.rel = 'noopener';
        actions.appendChild(a);
      } else actions.appendChild(el('span', 'hint', 'Phone number add kariye'));
      li.appendChild(actions);
      list.appendChild(li);
    });
  }

  function renderStatus() {
    const online = navigator.onLine;
    const chip = $('netChip');
    const q = state.queue.length;
    chip.textContent = (online ? '● Online' : '● Offline') + (q ? ` · ${q} pending` : '');
    chip.className = 'chip ' + (online ? 'on' : 'off');
    $('aiChip').textContent = state.ai.enabled ? 'AI parser on' : 'Built-in parser';
    $('aiChip').title = state.ai.message || '';
    $('aiStatus').textContent = state.ai.message || '';
    $('shopName').textContent = state.settings.shop;
  }

  function renderAll() { renderStatus(); renderToday(); renderCustomers(); renderReminders(); }

  function showTab(name) {
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.id === 'tab-' + name));
    document.querySelectorAll('.tabbtn').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    if (name === 'reminders') renderReminders();
    if (name === 'customers') renderCustomers();
  }

  // ----------------------------------------------------------------- wiring
  const EXAMPLES = [
    'Ramesh bhaiya, do kilo chawal aur ek tel, teen sau bees rupaye udhaar',
    'रमेश धोबी को 150 रुपये उधार',
    'Sunita ne 500 diye',
    'Imran ka kitna baaki hai?',
    'Is hafte kisne paisa nahi diya?',
    'Aaj kitna udhaar gaya?',
    'Lakshmi avarige munnooru aivattu rupayi saala',
    'Suresh three fifty on credit',
    'galat hai, hatao',
    'sabko reminder bhejo',
  ];

  function init() {
    $('micBtn').addEventListener('click', async () => {
      if (window.speechSynthesis) speechSynthesis.cancel();
      if (listening) { stopListening(); return; }
      if (!SR) { micMsg(UNSUPPORTED_MSG); return; }
      setMic('listening');
      if (!(await ensureMic())) { setMic('idle'); return; }
      listen(state.convo.mode === 'confirmEntry' ? 'confirm' : 'idle', true);
    });
    $('yesBtn').addEventListener('click', () => { stopListening(true); handle('haan', 1, 'tap'); });
    $('noBtn').addEventListener('click', () => { stopListening(true); handle('nahi', 1, 'tap'); });
    $('typeForm').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const v = $('typeInput').value.trim();
      if (!v) return;
      $('typeInput').value = '';
      stopListening(true);
      handle(v, 1, 'text');
    });
    document.querySelectorAll('.tabbtn').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));

    const ex = $('examples');
    EXAMPLES.forEach((t) => {
      const b = el('button', 'example', '“' + t + '”');
      b.onclick = () => { showTab('talk'); stopListening(true); resetConvo(); handle(t, 1, 'text'); };
      ex.appendChild(b);
    });

    $('micLang').value = state.settings.micLang;
    $('micLang').addEventListener('change', (e) => { state.settings.micLang = e.target.value; LS.set('settings', state.settings); });
    $('shopInput').value = state.settings.shop;
    $('shopInput').addEventListener('input', (e) => { state.settings.shop = e.target.value || 'Meri Dukaan'; LS.set('settings', state.settings); renderStatus(); renderReminders(); });
    $('resetBtn').addEventListener('click', async () => {
      if (!window.confirm('Demo data wapas pehle jaisa kar dein?')) return;
      state.queue = []; LS.set('queue', []);
      try { await request('POST', '/api/reset'); } catch { /* offline */ }
      resetConvo(); loadState();
    });

    $('customerForm').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const body = { name: $('cfName').value.trim(), nickname: $('cfNick').value.trim(), phone: $('cfPhone').value.trim(), lang: $('cfLang').value };
      if (!body.name) return;
      const id = $('cfId').value;
      if (id) {
        const c = custById(id); Object.assign(c, body); cache();
        send('PATCH', '/api/customers/' + encodeURIComponent(id), body);
      } else {
        const c = { id: uid('c'), createdAt: new Date().toISOString(), ...body };
        state.customers.push(c); cache(); send('POST', '/api/customers', c);
      }
      fillCustomerForm(null); renderAll();
    });
    $('cfCancel').addEventListener('click', () => fillCustomerForm(null));

    window.addEventListener('online', () => { renderStatus(); flush(); });
    window.addEventListener('offline', renderStatus);
    loadState();
  }

  // exposed for automated tests and debugging
  window.BoloApp = { handle, state, resetConvo };
  document.addEventListener('DOMContentLoaded', init);
})();
