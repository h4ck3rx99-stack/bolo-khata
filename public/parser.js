/*
 * Bolo Khata - multilingual udhaar parser.
 * Works without any API key. Understands Hindi (Devanagari + romanized),
 * English, and common Kannada / Tamil words, including mixed sentences.
 * Runs in the browser (window.BoloParser) and in Node (module.exports).
 */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- numbers
  const NUM = {};
  const MULT = {};
  const MOD = {};
  function add(map, words, v) { words.split(' ').forEach((w) => { if (w) map[w] = v; }); }

  // English
  add(NUM, 'zero', 0); add(NUM, 'one', 1); add(NUM, 'two', 2); add(NUM, 'three', 3);
  add(NUM, 'four', 4); add(NUM, 'five', 5); add(NUM, 'six', 6); add(NUM, 'seven', 7);
  add(NUM, 'eight', 8); add(NUM, 'nine', 9); add(NUM, 'ten', 10); add(NUM, 'eleven', 11);
  add(NUM, 'twelve', 12); add(NUM, 'thirteen', 13); add(NUM, 'fourteen', 14); add(NUM, 'fifteen', 15);
  add(NUM, 'sixteen', 16); add(NUM, 'seventeen', 17); add(NUM, 'eighteen', 18); add(NUM, 'nineteen', 19);
  add(NUM, 'twenty', 20); add(NUM, 'thirty', 30); add(NUM, 'forty fourty', 40); add(NUM, 'fifty', 50);
  add(NUM, 'sixty', 60); add(NUM, 'seventy', 70); add(NUM, 'eighty', 80); add(NUM, 'ninety', 90);
  add(MULT, 'hundred', 100); add(MULT, 'thousand', 1000); add(MULT, 'lakh lac lakhs', 100000);

  // Hindi, romanized
  add(NUM, 'ek', 1); add(NUM, 'do', 2); add(NUM, 'teen tin', 3); add(NUM, 'char chaar', 4);
  add(NUM, 'paanch panch paach', 5); add(NUM, 'chhe che chhah chah cheh chhai', 6);
  add(NUM, 'saat', 7); add(NUM, 'aath aat', 8); add(NUM, 'nau', 9); add(NUM, 'das dus', 10);
  add(NUM, 'gyarah gyara', 11); add(NUM, 'barah bara', 12); add(NUM, 'terah tera', 13);
  add(NUM, 'chaudah chauda', 14); add(NUM, 'pandrah pandra', 15); add(NUM, 'solah sola', 16);
  add(NUM, 'satrah satra', 17); add(NUM, 'atharah athara', 18); add(NUM, 'unnis unees unnees', 19);
  add(NUM, 'bees bis', 20); add(NUM, 'pachees pachchis pachis pacchis', 25); add(NUM, 'tees', 30);
  add(NUM, 'paintees pentis paintis', 35); add(NUM, 'chalis chaalis chalees', 40);
  add(NUM, 'pachas pachaas pachaas', 50); add(NUM, 'saath sath', 60); add(NUM, 'sattar', 70);
  add(NUM, 'pachattar pachhattar', 75); add(NUM, 'assi assee', 80); add(NUM, 'nabbe nabbe', 90);
  add(NUM, 'dedh dher', 1.5); add(NUM, 'dhai dhaai adhai', 2.5);
  add(MULT, 'sau so', 100); add(MULT, 'hazaar hazar hajar hajaar', 1000);
  add(MOD, 'saade sade saadhe sadhe', 0.5); add(MOD, 'sawa sava', 0.25); add(MOD, 'paune pone', -0.25);

  // Hindi, Devanagari
  add(NUM, 'एक', 1); add(NUM, 'दो', 2); add(NUM, 'तीन', 3); add(NUM, 'चार', 4);
  add(NUM, 'पांच पाँच', 5); add(NUM, 'छह छः छे', 6); add(NUM, 'सात', 7); add(NUM, 'आठ', 8);
  add(NUM, 'नौ', 9); add(NUM, 'दस', 10); add(NUM, 'ग्यारह', 11); add(NUM, 'बारह', 12);
  add(NUM, 'तेरह', 13); add(NUM, 'चौदह', 14); add(NUM, 'पंद्रह पन्द्रह', 15); add(NUM, 'सोलह', 16);
  add(NUM, 'सत्रह', 17); add(NUM, 'अठारह', 18); add(NUM, 'उन्नीस', 19); add(NUM, 'बीस', 20);
  add(NUM, 'पच्चीस', 25); add(NUM, 'तीस', 30); add(NUM, 'पैंतीस', 35); add(NUM, 'चालीस', 40);
  add(NUM, 'पचास', 50); add(NUM, 'साठ', 60); add(NUM, 'सत्तर', 70); add(NUM, 'पचहत्तर', 75);
  add(NUM, 'अस्सी', 80); add(NUM, 'नब्बे', 90); add(NUM, 'डेढ़ डेढ', 1.5); add(NUM, 'ढाई', 2.5);
  add(MULT, 'सौ', 100); add(MULT, 'हज़ार हजार', 1000); add(MULT, 'लाख', 100000);
  add(MOD, 'साढ़े साढे', 0.5); add(MOD, 'सवा', 0.25); add(MOD, 'पौने', -0.25);

  // Kannada, romanized + script
  add(NUM, 'ondu', 1); add(NUM, 'eradu', 2); add(NUM, 'mooru muru', 3); add(NUM, 'naalku nalku', 4);
  add(NUM, 'aidu', 5); add(NUM, 'aaru', 6); add(NUM, 'elu yelu', 7); add(NUM, 'entu', 8);
  add(NUM, 'ombattu', 9); add(NUM, 'hattu', 10); add(NUM, 'ippattu', 20);
  add(NUM, 'muvattu moovattu', 30); add(NUM, 'nalavattu', 40); add(NUM, 'aivattu', 50);
  add(NUM, 'aravattu', 60); add(NUM, 'eppattu', 70); add(NUM, 'embattu', 80); add(NUM, 'tombattu', 90);
  add(NUM, 'innooru inooru', 200); add(NUM, 'munnooru munooru', 300); add(NUM, 'nannooru', 400);
  add(NUM, 'ainooru', 500); add(MULT, 'nooru nuru', 100); add(MULT, 'saavira savira', 1000);
  add(NUM, 'ಒಂದು', 1); add(NUM, 'ಎರಡು', 2); add(NUM, 'ಮೂರು', 3); add(NUM, 'ನಾಲ್ಕು', 4);
  add(NUM, 'ಐದು', 5); add(NUM, 'ಆರು', 6); add(NUM, 'ಏಳು', 7); add(NUM, 'ಎಂಟು', 8);
  add(NUM, 'ಒಂಬತ್ತು', 9); add(NUM, 'ಹತ್ತು', 10); add(NUM, 'ಇಪ್ಪತ್ತು', 20); add(NUM, 'ಮೂವತ್ತು', 30);
  add(NUM, 'ನಲವತ್ತು', 40); add(NUM, 'ಐವತ್ತು', 50); add(NUM, 'ಇನ್ನೂರು', 200); add(NUM, 'ಮುನ್ನೂರು', 300);
  add(MULT, 'ನೂರು', 100); add(MULT, 'ಸಾವಿರ', 1000);

  // Tamil, romanized + script
  add(NUM, 'onnu onru', 1); add(NUM, 'rendu', 2); add(NUM, 'moonu munu', 3); add(NUM, 'naalu', 4);
  add(NUM, 'anju', 5); add(NUM, 'ezhu', 7); add(NUM, 'ettu', 8); add(NUM, 'ombodhu ombathu', 9);
  add(NUM, 'pathu', 10); add(NUM, 'irupathu', 20); add(NUM, 'muppathu', 30); add(NUM, 'naarpathu', 40);
  add(NUM, 'aimbathu ambathu', 50); add(MULT, 'aayiram ayiram', 1000);
  add(NUM, 'ஒன்று', 1); add(NUM, 'இரண்டு', 2); add(NUM, 'மூன்று', 3); add(NUM, 'நான்கு', 4);
  add(NUM, 'ஐந்து', 5); add(NUM, 'ஆறு', 6); add(NUM, 'ஏழு', 7); add(NUM, 'எட்டு', 8);
  add(NUM, 'ஒன்பது', 9); add(NUM, 'பத்து', 10); add(NUM, 'இருபது', 20); add(NUM, 'முப்பது', 30);
  add(NUM, 'நாற்பது', 40); add(NUM, 'ஐம்பது', 50); add(NUM, 'முந்நூறு முன்னூறு', 300);
  add(MULT, 'நூறு', 100); add(MULT, 'ஆயிரம்', 1000);

  // ------------------------------------------------------------- word sets
  function set(s) { return new Set(s.split(' ').filter(Boolean)); }
  const CURRENCY = set('rupaye rupaiye rupay rupaya rupiya rupee rupees rs inr ₹ bucks rupayi rupai ' +
    'रुपये रुपए रुपया रूपये रुपयों ರೂಪಾಯಿ ರೂ ரூபாய் ரூ');
  const UNITS = set('kilo kilos kg kgs kilogram gram grams gm g litre liter litres liters ltr l ' +
    'packet packets pack packs dozen darjan piece pieces pcs pc bottle bottles box ' +
    'किलो लीटर पैकेट दर्जन ग्राम बोतल पीस ಕೆಜಿ ಕಿಲೋ ಲೀಟರ್ ಪ್ಯಾಕೆಟ್ கிலோ லிட்டர் பாக்கெட்');
  const HONORIFIC = set('bhaiya bhaiyya bhai ji didi aunty auntie uncle anna akka sir madam bhabhi ' +
    'chacha chachi amma appa saar saab sahab भैया भाई जी दीदी आंटी अंकल भाभी चाचा ಅಣ್ಣ ಅಕ್ಕ அண்ணா அக்கா');
  const PARTICLE = set('ne ko ka ki ke se ka ku kitta avaru avarige ge ಅವರು ಅವರಿಗೆ ने को का की के से கிட்ட ' +
    'hai he tha the hain है था थे हैं');
  const FILLER = set('likho likh add karo kar do daal daalo note entry khata khate mein me mai par pe aur and ' +
    'लिखो लिख डालो खाते में पर और ok okay haan please');

  const ITEMS = [
    ['chawal', 'chawal chaawal chaval rice चावल akki ಅಕ್ಕಿ arisi அரிசி'],
    ['tel', 'tel tael oil तेल enne ಎಣ್ಣೆ ennai எண்ணெய்'],
    ['atta', 'atta aata aatta flour आटा'],
    ['doodh', 'doodh dudh milk दूध haalu halu ಹಾಲು paal பால்'],
    ['cheeni', 'cheeni chini sugar चीनी sakkare ಸಕ್ಕರೆ sakkarai சர்க்கரை'],
    ['dal', 'dal daal dhal दाल bele ಬೇಳೆ paruppu பருப்பு'],
    ['sabun', 'sabun saabun soap साबुन'],
    ['chai patti', 'chai chaay chaai tea patti चाय'],
    ['biscuit', 'biscuit biscuits biskut बिस्कुट'],
    ['maggi', 'maggi noodles मैगी'],
    ['namak', 'namak salt नमक uppu ಉಪ್ಪು உப்பு'],
    ['ande', 'anda ande egg eggs अंडा अंडे motte ಮೊಟ್ಟೆ muttai முட்டை'],
    ['bread', 'bread pav ब्रेड'],
    ['ghee', 'ghee ghi घी tuppa ತುಪ್ಪ nei நெய்'],
    ['masala', 'masala मसाला'],
    ['dahi', 'dahi curd दही mosaru ಮೊಸರು thayir தயிர்'],
    ['rava', 'rava sooji suji रवा सूजी'],
    ['poha', 'poha पोहा avalakki'],
    ['paneer', 'paneer पनीर'],
    ['cold drink', 'cold drink coke pepsi'],
  ];
  const ITEM_OF = {};
  ITEMS.forEach(([label, words]) => words.split(' ').forEach((w) => { ITEM_OF[w] = label; }));

  const YES = set('haan haa ha han haanji hanji yes yeah yep ok okay sahi theek thik correct right done ' +
    'sari houdu haudu aamaa aama aam seri हाँ हां हा हाँजी ठीक सही ओके ಹೌದು ಸರಿ ஆமா ஆமாம் சரி');
  const NO = set('nahi nahin nai na no nope galat wrong illa illai beda venda नहीं नही ना गलत ಇಲ್ಲ ಬೇಡ இல்லை வேண்டாம்');

  const PHRASES = {
    undo: ['hatao', 'hata do', 'hata dijiye', 'undo', 'delete', 'mita do', 'mitao', 'cancel karo',
      'हटाओ', 'हटा दो', 'मिटाओ', 'tegi', 'ತೆಗಿ', 'நீக்கு', 'remove last'],
    unpaid: ['kisne', 'kis kis', 'kaun kaun', 'kaun nahi', "who hasn't", 'who has not', 'who did not',
      "who didn't", 'pending list', 'kiska baaki', 'sabka baaki', 'किसने', 'किस किस', 'कौन कौन',
      'yaaru', 'ಯಾರು', 'யார்', 'list sunao', 'sabse zyada'],
    today: ['aaj', 'today', 'आज', 'ivattu', 'ಇವತ್ತು', 'innaiku', 'இன்னைக்கு', 'இன்று'],
    how: ['kitna', 'kitne', 'how much', 'total', 'kitni', 'कितना', 'कितने', 'कुल', 'eshtu', 'ಎಷ್ಟು',
      'evvalavu', 'எவ்வளவு', 'balance', 'hisaab', 'hisab', 'हिसाब'],
    baaki: ['baaki', 'baki', 'bakaya', 'बाकी', 'बकाया', 'balance', 'due', 'owe', 'baaki', 'ಬಾಕಿ',
      'paakki', 'பாக்கி', 'dena hai', 'lena hai'],
    reminder: ['reminder', 'remind', 'yaad dilao', 'yaad', 'रिमाइंडर', 'याद', 'message bhejo', 'sabko bhejo'],
    payment: ['diye', 'diya', 'dia', 'diye hain', 'de diye', 'de diya', 'jama', 'paid', 'pay kiya', 'pay kar',
      'mile', 'mila', 'wapas', 'vapas', 'lauta', 'chukaya', 'दिए', 'दिये', 'दिया', 'दे दिए', 'जमा', 'मिले',
      'मिला', 'वापस', 'चुकाया', 'kottaru', 'kotru', 'kottidare', 'ಕೊಟ್ಟರು', 'ಕೊಟ್ಟಿದ್ದಾರೆ', 'kuduthaanga',
      'koduthaar', 'குடுத்தாங்க', 'கொடுத்தார்', 'gave', 'returned', 'received', 'got'],
    udhaar: ['udhaar', 'udhar', 'udaar', 'udhari', 'udhaari', 'उधार', 'उधारी', 'credit', 'saala', 'sala',
      'ಸಾಲ', 'kadan', 'கடன்', 'khate mein likho', 'likh do', 'likho', 'लिखो', 'on credit', 'baad mein'],
  };

  // -------------------------------------------------------------- helpers
  const DEV_DIGITS = '०१२३४५६७८९';
  function normalize(text) {
    let t = String(text || '').toLowerCase();
    t = t.replace(/[०-९]/g, (d) => String(DEV_DIGITS.indexOf(d)));
    t = t.replace(/(\d),(?=\d)/g, '$1');              // 1,450 -> 1450
    t = t.replace(/₹\s*/g, ' ₹ ');
    t = t.replace(/\brs\.?\s*(?=\d)/g, ' rs ');
    t = t.replace(/(\d)(?=[^\d\s.])/g, '$1 ');         // 320rs -> 320 rs
    t = t.replace(/[,!?।|"“”‘’;:()\[\]]/g, ' ');
    t = t.replace(/(^|\s)\.|\.(\s|$)/g, ' ');
    return t.replace(/\s+/g, ' ').trim();
  }
  function tokenize(text) { const n = normalize(text); return n ? n.split(' ') : []; }
  function hasPhrase(norm, list) {
    const padded = ' ' + norm + ' ';
    return list.some((p) => padded.includes(' ' + p + ' ') || (p.length > 4 && padded.includes(p)));
  }
  function isNumToken(t) { return /^\d+(\.\d+)?$/.test(t) || t in NUM || t in MULT || t in MOD; }

  function evalPhrase(tokens) {
    let total = 0; let current = 0; let mod = 0; let prevKind = '';
    for (const t of tokens) {
      if (t in MOD) { mod = MOD[t]; prevKind = 'mod'; continue; }
      if (t in MULT && !/^\d/.test(t)) {
        const m = MULT[t];
        let base = current || 1;
        if (!current && mod) { base = 1 + mod; mod = 0; }
        current = base * m;
        if (m >= 1000) { total += current; current = 0; }
        prevKind = 'mult';
        continue;
      }
      let v = /^\d/.test(t) ? parseFloat(t) : NUM[t];
      if (mod) { v += mod; mod = 0; }
      // "three fifty" / "teen pachas" => 350
      if (prevKind === 'val' && current > 0 && current < 10 && v >= 10 && v < 100) current = current * 100 + v;
      else current += v;
      prevKind = 'val';
    }
    return Math.round((total + current) * 100) / 100;
  }

  function numberPhrases(tokens) {
    const out = []; let i = 0;
    while (i < tokens.length) {
      if (isNumToken(tokens[i]) && !(tokens[i] in MOD && !(i + 1 < tokens.length && isNumToken(tokens[i + 1])))) {
        // a lone "so" / "do" in English is not a number unless near other numbers or currency
        const start = i;
        while (i < tokens.length && isNumToken(tokens[i])) i++;
        const toks = tokens.slice(start, i);
        if (toks.length === 1 && (toks[0] === 'so')) continue;
        out.push({ start, end: i - 1, tokens: toks, value: evalPhrase(toks) });
      } else i++;
    }
    return out;
  }

  function extractAmount(tokens) {
    const phrases = numberPhrases(tokens);
    if (!phrases.length) return { amount: null, phrases };
    const nearCurrency = phrases.filter((p) => CURRENCY.has(tokens[p.end + 1]) || CURRENCY.has(tokens[p.start - 1]));
    if (nearCurrency.length) return { amount: nearCurrency[nearCurrency.length - 1].value, phrases, phrase: nearCurrency[nearCurrency.length - 1] };
    const candidates = phrases.filter((p) => !UNITS.has(tokens[p.end + 1]) && !ITEM_OF[tokens[p.end + 1]]);
    const pool = candidates.length ? candidates : [];
    if (!pool.length) return { amount: null, phrases };
    const best = pool.reduce((a, b) => (b.value >= a.value ? b : a));
    if (best.value < 1) return { amount: null, phrases };
    return { amount: best.value, phrases, phrase: best };
  }

  function extractItems(tokens) {
    const found = [];
    tokens.forEach((t, i) => {
      const label = ITEM_OF[t] || (t === 'drink' && tokens[i - 1] === 'cold' ? null : null);
      if (label && !found.includes(label)) found.push(label);
    });
    return found;
  }

  // ---- transliteration (any Indic script -> rough latin) for name matching
  const DEV_CONS = { 0x15: 'k', 0x16: 'kh', 0x17: 'g', 0x18: 'gh', 0x19: 'n', 0x1a: 'ch', 0x1b: 'chh', 0x1c: 'j',
    0x1d: 'jh', 0x1e: 'n', 0x1f: 't', 0x20: 'th', 0x21: 'd', 0x22: 'dh', 0x23: 'n', 0x24: 't', 0x25: 'th',
    0x26: 'd', 0x27: 'dh', 0x28: 'n', 0x29: 'n', 0x2a: 'p', 0x2b: 'ph', 0x2c: 'b', 0x2d: 'bh', 0x2e: 'm',
    0x2f: 'y', 0x30: 'r', 0x31: 'r', 0x32: 'l', 0x33: 'l', 0x34: 'l', 0x35: 'v', 0x36: 'sh', 0x37: 'sh',
    0x38: 's', 0x39: 'h' };
  const DEV_VOW = { 0x05: 'a', 0x06: 'aa', 0x07: 'i', 0x08: 'ee', 0x09: 'u', 0x0a: 'oo', 0x0b: 'ri', 0x0e: 'e',
    0x0f: 'e', 0x10: 'ai', 0x12: 'o', 0x13: 'o', 0x14: 'au' };
  const DEV_MATRA = { 0x3e: 'aa', 0x3f: 'i', 0x40: 'ee', 0x41: 'u', 0x42: 'oo', 0x43: 'ri', 0x46: 'e', 0x47: 'e',
    0x48: 'ai', 0x4a: 'o', 0x4b: 'o', 0x4c: 'au' };
  function latinize(word) {
    let out = ''; let pendingA = false;
    for (const ch of String(word)) {
      const code = ch.codePointAt(0);
      if (code < 0x0900 || code > 0x0dff) { if (pendingA) out += 'a'; pendingA = false; out += ch; continue; }
      const off = (code - 0x0900) % 128;
      if (DEV_CONS[off]) { if (pendingA) out += 'a'; out += DEV_CONS[off]; pendingA = true; }
      else if (DEV_MATRA[off]) { out += DEV_MATRA[off]; pendingA = false; }
      else if (off === 0x4d) { pendingA = false; }                    // virama
      else if (off === 0x02 || off === 0x01) { if (pendingA) out += 'a'; out += 'n'; pendingA = false; }
      else if (DEV_VOW[off]) { if (pendingA) out += 'a'; out += DEV_VOW[off]; pendingA = false; }
      // nukta and others ignored
    }
    return out; // trailing inherent 'a' dropped (Hindi schwa deletion)
  }
  function skeleton(word) {
    return latinize(String(word).toLowerCase())
      .replace(/[^a-z]/g, '')
      .replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/w/g, 'v').replace(/z/g, 'j')
      .replace(/ph/g, 'f').replace(/sh/g, 's').replace(/([a-z])h/g, '$1').replace(/(.)\1+/g, '$1')
      .replace(/a$/, '');
  }
  function lev(a, b) {
    const m = a.length; const n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return d[m][n];
  }
  function similar(a, b) {
    const x = skeleton(a); const y = skeleton(b);
    if (!x || !y) return false;
    if (x === y) return true;
    return Math.min(x.length, y.length) >= 4 && lev(x, y) <= 1;
  }

  function isStop(t) {
    return isNumToken(t) || CURRENCY.has(t) || UNITS.has(t) || HONORIFIC.has(t) || PARTICLE.has(t) ||
      FILLER.has(t) || ITEM_OF[t] || YES.has(t) || NO.has(t) ||
      Object.values(PHRASES).some((list) => list.includes(t));
  }

  // Find customers mentioned anywhere in the sentence (name + optional nickname).
  function matchCustomers(tokens, customers) {
    const hits = [];
    (customers || []).forEach((c) => {
      const nameParts = String(c.name).toLowerCase().split(/\s+/);
      const first = nameParts[0];
      const idx = tokens.findIndex((t) => similar(t, first));
      if (idx === -1) return;
      const nickParts = String(c.nickname || '').toLowerCase().split(/\s+/).filter((w) => w.length > 2 && !['wale', 'wala', 'wali', 'vale'].includes(w));
      const nickHit = nickParts.length > 0 && nickParts.some((n) => tokens.some((t) => similar(t, n)));
      hits.push({ customer: c, index: idx, nickHit });
    });
    const withNick = hits.filter((h) => h.nickHit);
    return withNick.length ? withNick : hits;
  }

  function guessName(tokens) {
    // name = first 1-2 non-stop tokens at the start of the sentence
    const name = [];
    for (const t of tokens) {
      if (isStop(t)) { if (name.length) break; else continue; }
      if (/^\d/.test(t)) break;
      name.push(t);
      if (name.length === 2) break;
    }
    if (!name.length) return '';
    return name.map((w) => {
      const l = /[ऀ-෿]/.test(w) ? latinize(w) : w;
      return l.charAt(0).toUpperCase() + l.slice(1);
    }).join(' ');
  }

  function detectLang(text) {
    if (/[ಀ-೿]/.test(text)) return 'kn';
    if (/[஀-௿]/.test(text)) return 'ta';
    if (/[ఀ-౿]/.test(text)) return 'te';
    if (/[ऀ-ॿ]/.test(text)) return 'hi';
    const toks = tokenize(text);
    const score = (words) => toks.filter((t) => words.has(t)).length;
    const hi = score(set('hai ka ke ki ne ko se diye diya udhaar udhar kitna kitne baaki baki aur rupaye sau bhaiya nahi haan aaj hafte kisne sabko theek sahi hatao galat paisa mile'));
    const kn = score(set('avaru avarige kottaru eshtu saala rupayi nooru houdu haudu illa ivattu yaaru ondu eradu mooru bele akki'));
    const ta = score(set('kitta evvalavu kuduthaanga paakki aamaa illai innaiku yaar onnu rendu moonu kadan arisi'));
    const en = score(set('credit paid pay gave give received how much total rupees rupee owes owe due today yes no ' +
      'the on for from hundred thousand fifty twenty thirty forty sixty seventy eighty ninety remove send all who has'));
    const max = Math.max(hi, kn, ta);
    if (max === 0) return en > 0 ? 'en' : null; // null = unsure, app uses the mic language
    if (en > max) return 'en';
    if (max === hi) return 'hi';
    return max === kn ? 'kn' : 'ta';
  }

  function yesNo(text) {
    const toks = tokenize(text);
    const no = toks.some((t) => NO.has(t));
    const yes = toks.some((t) => YES.has(t));
    if (no) return 'no';
    if (yes) return 'yes';
    return null;
  }

  function ordinal(text) {
    const n = normalize(text);
    if (/(^| )(pehla|pehle|pahla|first|1st|ek|one|पहला|पहले|modalu|mudhal)( |$)/.test(n)) return 0;
    if (/(^| )(doosra|dusra|doosre|second|2nd|do|two|दूसरा|दूसरे|eradane|rendavathu)( |$)/.test(n)) return 1;
    if (/(^| )(teesra|tisra|third|3rd|teen|three|तीसरा)( |$)/.test(n)) return 2;
    return -1;
  }

  /**
   * Parse one utterance.
   * returns { intent, amount, items, name, matches, lang, text }
   * intent: udhaar | payment | balance | unpaid | today | reminder | undo | unknown
   */
  function parse(text, customers) {
    const norm = normalize(text);
    const tokens = tokenize(text);
    const lang = detectLang(text);
    const { amount } = extractAmount(tokens);
    const items = extractItems(tokens);
    const matches = matchCustomers(tokens, customers);
    const name = matches.length ? matches[0].customer.name : guessName(tokens);

    let intent = 'unknown';
    const isUdhaarWord = hasPhrase(norm, PHRASES.udhaar);
    const isPayWord = hasPhrase(norm, PHRASES.payment);
    if (hasPhrase(norm, PHRASES.undo)) intent = 'undo';
    else if (hasPhrase(norm, PHRASES.reminder)) intent = 'reminder';
    else if (hasPhrase(norm, PHRASES.unpaid)) intent = 'unpaid';
    else if (hasPhrase(norm, PHRASES.today) && hasPhrase(norm, PHRASES.how) && !matches.length) intent = 'today';
    else if (amount && isUdhaarWord) intent = 'udhaar';
    else if (amount && isPayWord) {
      // "Ramesh ko 300 diye" = gave goods/cash on credit; "Ramesh ne 300 diye" = customer paid
      const toGive = / (ko|को|ku|ge) /.test(' ' + norm + ' ') && !/(jama|mile|mila|wapas|vapas|जमा|मिले|वापस|paid|received)/.test(norm);
      intent = toGive ? 'udhaar' : 'payment';
    } else if (!amount && (hasPhrase(norm, PHRASES.baaki) || hasPhrase(norm, PHRASES.how))) intent = 'balance';
    else if (amount) intent = 'udhaar';
    else if (isUdhaarWord) intent = 'udhaar';            // amount missing -> app will ask "kitne rupaye?"
    else if (isPayWord && matches.length) intent = 'payment';

    return { intent, amount: amount || null, items, name, matches, lang, text: String(text || '') };
  }

  const api = { parse, normalize, tokenize, extractAmount, evalPhrase, numberPhrases, latinize, skeleton,
    similar, yesNo, ordinal, detectLang, guessName, matchCustomers };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BoloParser = api;
})(typeof window !== 'undefined' ? window : globalThis);
