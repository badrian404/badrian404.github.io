// Everything that depends on language: the words you can say and the words you can read.
// To add a language: one entry in WORDS, one in TEXT, and a speech model in voice/ (see README).

// `say` is what the game teaches and speaks in the demo. `also` lists other spellings that count as the same
// word, mostly for browser dictation; the on-device recogniser only listens for what `listen` adds to `say`.
export const WORDS = {
  en: {
    tag: 'en-US', model: 'model-en-v2.tar.gz', from: 'model-en-v1.tar.gz', patch: 'words-en-v2.fst', mb: 28,
    nums: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
    say: { flip: 'flip', flat: 'flat', tall: 'tall', double: 'double', back: 'back', other: 'other', left: 'left', right: 'right', slide: 'slide', next: 'next', drop: 'drop', hold: 'hold', wait: 'wait', buster: 'buster', laser: 'laser', bomb: 'bomb', freeze: 'freeze', morph: 'morph', pause: 'pause', resume: 'resume', again: 'again' },
    slide: { left: 'slide left', right: 'slide right' }, // as taught
    listen: { drop: ['slam'], resume: ['play'] },
    also: {
      flip: ['flipped', 'flips'], flat: ['flap', 'flatten'], tall: ['tal', 'toll', 'tail'], right: ['write'], slide: ['slides', 'sly', 'slight', 'sliding'], next: ['then'], drop: ['slim'], hold: ['swap'], wait: ['weight'], buster: ['busters'], laser: ['lazer'], freeze: ['frees'], pause: ['paws'],
      1: ['won'], 2: ['to', 'too'], 3: ['tree', 'free'], 4: ['for', 'fore'], 6: ['sex', 'sicks'], 8: ['ate', 'ait'], 10: ['tin', 'zero'],
    },
  },
  pl: {
    tag: 'pl-PL', model: 'model-pl-v2.tar.gz', from: 'model-pl-v1.tar.gz', patch: 'words-pl-v2.fst', mb: 31,
    nums: ['jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć'],
    say: { flip: 'obróć', flat: 'płasko', tall: 'pion', double: 'podwójnie', back: 'wstecz', other: 'odwrotnie', left: 'lewo', right: 'prawo', slide: 'przesuń', next: 'potem', drop: 'spadaj', hold: 'zachowaj', wait: 'czekaj', buster: 'taran', laser: 'laser', bomb: 'bomba', freeze: 'lód', morph: 'przemiana', pause: 'pauza', resume: 'graj', again: 'jeszcze' },
    slide: { left: 'przesuń w lewo', right: 'przesuń w prawo' },
    listen: { drop: ['zrzuć'] },
    // Everyday words the Polish recogniser may also hear, so chatter turns into these instead of into commands.
    noise: 'na nie jest się że ale to jak co już tylko może bardzo kiedy gdzie dlaczego ponieważ przez przed wszystko nic ktoś coś mnie ciebie jego jej nam wam ich moje twoje nasze była był było będzie są mam masz mamy mieć mówi mówię powiedział wiesz myślę chcę chcesz muszę robić zrobić zrobią idę iść wyjść chodź patrz zobacz słuchaj proszę dziękuję dobrze dobry dobra fajnie super okej no właśnie chyba pewnie zawsze nigdy dzisiaj wczoraj rano wieczorem południu dom domu dzieci pies kot szkoła szkole praca pracy samochód telefon telefonu kuchni światło woda jedzenie obiad śniadanie kolacja sklep mleko chleb pieniądze czas czasu dzień tydzień tygodniu rok lat miasto drodze droga pogoda film książka gra muzyka ładne duży mały nowy stary pierwszy drugi trochę więcej mniej sam samo do od za po pod nad bez dla u w z i a o albo czyli żeby zanim potrzebuję kupić gotowy prawie spotkanie człowiek ludzie pani pan halo cześć hej gotowe przenieśli położyłem powinniśmy ładowarkę spacer korki znowu dziwna zgasić możesz'.split(' '),
    also: {
      flip: ['obrót', 'obrócić', 'obroty'], flat: ['płaski', 'płaska', 'płaskie'], tall: ['pionowo', 'piony', 'pionek'], drop: ['zrzut', 'spada'], hold: ['schowaj'], freeze: ['lod', 'lot'], bomb: ['bomby', 'bombę'], pause: ['pauzę'], left: ['lewa', 'lewą'], right: ['prawa', 'prawą'], slide: ['suń', 'wsuń', 'przesuw', 'przesunąć'],
      1: ['jedynka', 'raz', 'jedna'], 2: ['dwójka', 'dwie'], 3: ['trójka', 'czy'], 4: ['czwórka'], 5: ['piątka'], 6: ['szóstka'], 7: ['siódemka'], 8: ['ósemka'], 9: ['dziewiątka'], 10: ['dziesiątka', 'zero'],
    },
  },
};
export const LANGS = { en: 'English', pl: 'Polski' };

const plain = (s) => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '');

// word → meaning, accents ignored
for (const w of Object.values(WORDS)) {
  w.map = new Map();
  const add = (word, key) => { if (!w.map.has(plain(word))) w.map.set(plain(word), key); };
  w.nums.forEach((n, i) => add(n, i + 1));
  for (const [k, v] of Object.entries(w.say)) add(v, k);
  for (const list of [w.listen, w.also]) for (const [k, v] of Object.entries(list)) for (const x of v) add(x, +k || k);
}
export const meaning = (words, word) => words.map.get(plain(word));
for (const w of Object.values(WORDS)) w.hush = new Set((w.noise || []).filter((x) => x.length > 2).map(plain)); // short ones can be a breath
export const isNoise = (words, word) => words.hush.has(plain(word));

// The browser's preferred languages, in order; English when none of them is spoken here.
export function browserLang(list = globalThis.navigator?.languages || []) {
  for (const l of list) { const c = String(l).slice(0, 2).toLowerCase(); if (WORDS[c]) return c; }
  return 'en';
}

// Everything the on-device recogniser is allowed to hear. A short list is what makes it quick and accurate.
export function grammar(lang) {
  const { nums, say, listen, slide } = WORDS[lang], slides = [slide.left, slide.right];
  const turns = [say.flip, say.flat, say.tall, say.double, say.back], drops = [say.drop, ...(listen.drop || [])];
  const g = new Set([...turns, ...nums, ...Object.values(say), ...Object.values(listen).flat(), ...(WORDS[lang].noise || []), '[unk]']);
  for (const n of nums) {
    for (const t of turns) { g.add(`${t} ${n}`); g.add(`${say.next} ${t} ${n}`); for (const d of drops) g.add(`${t} ${n} ${d}`); }
    for (const t of [say.laser, say.left, say.right]) g.add(`${t} ${n}`);
    g.add(`${n} ${say.next}`); g.add(`${n} ${say.drop}`);
    for (const s of slides) { g.add(s); g.add(`${s} ${n}`); g.add(`${n} ${s}`); for (const t of turns) g.add(`${t} ${n} ${s}`); }
  }
  return [...g];
}

const plural = (lang, n, forms) => forms[new Intl.PluralRules(lang).select(n)] ?? forms.other;

export const TEXT = {
  en: {
    pageTitle: 'Voxfall: the block game you play by talking',
    lead: 'Say where the block goes, and it goes there.',
    goVoice: 'Play with voice', goKeys: 'Play with keys or touch', practice: 'Voice practice', help: 'How to play', settings: 'Settings',
    packFirst: (mb) => `The first time, voice play downloads a ${mb} MB voice pack. Your speech is then understood on this device and never sent anywhere.`,
    packHave: 'Your voice is understood on this device and never sent anywhere.',
    packBrowser: 'Using your browser’s dictation. You can change that in Settings.',
    packNone: 'This browser can’t listen. Use Chrome, Edge or Safari for voice, or play with keys or touch.',
    best: (n) => `Best ${n}`,
    hold: 'Hold', perks: 'Perks', score: 'Score', next: 'Next', level: 'Level', lines: 'Lines', flow: 'Flow', charge: 'Charge towards the next perk', mic: 'Microphone',
    districts: ['Rain Market', 'Chrome Docks', 'Ghost Shrine', 'Data Canyon', 'Cloud Arcology'],
    perk: {
      buster: { name: 'Line Buster', say: 'buster', what: 'Blasts your two fullest lines' },
      laser: { name: 'Laser', say: 'laser four', what: 'Burns out the column you name' },
      bomb: { name: 'Bomb', say: 'bomb', what: 'Arms this block to blow a crater' },
      freeze: { name: 'Freeze', say: 'freeze', what: 'Stops the fall for 12 seconds' },
      morph: { name: 'Morph', say: 'morph', what: 'Turns this block into a long bar' },
    },
    empty: 'Empty', clearLines: 'Clear lines', sayPerk: (s) => `Say “${s}”`, tapPerk: 'Tap to use', pressPerk: (k) => `Press ${k}`, noPerk: (n) => `No ${n} to use yet`, earned: (n) => `You earned ${n}`,
    cheatVoice: [['flip four', 'turn, go'], ['flat eight', 'lie down'], ['tall two', 'stand up'], ['slide left', 'tuck in'], ['six drop', 'slam it'], ['wait', 'hover']],
    cheatKeys: [['← →', 'move'], ['↑ Z', 'turn'], ['↓', 'faster'], ['Space', 'slam'], ['C', 'hold'], ['M', 'mic']],
    goPad: 'Play with controller', loadPad: 'Play with controller while it loads', pressPad: (k) => `Press ${k}`, padMic: (k) => `Press ${k} to play by voice`,
    startPad: (b) => `D-pad or stick moves, ${b(0)} and ${b(1)} turn, ${b(7)} drops`,
    cheatPad: (b) => [['◀ ▶', 'move'], [`${b(0)} ${b(1)}`, 'turn'], ['▼', 'faster'], [`▲ ${b(7)}`, 'slam'], [b(4), 'hold'], [b(8), 'mic']],
    startVoice: 'Say a turn and a column: “flip four”', startTouch: 'Drag to move, tap to turn, flick down to drop', startKeys: 'Arrows move and turn, Space drops',
    listening: 'Listening', listeningTry: 'Listening. Try “flat eight”', tapMic: 'Tap the mic to play by voice', pressM: 'Press M to play by voice', lagging: 'This device is struggling to keep up. Try Browser dictation in Settings.',
    packPct: (p) => `Voice pack ${p}%`, packNearly: 'Voice is nearly ready', blocked: 'The stack is in the way there', slideLate: 'That block has set. Say “slide” while it falls or just after it lands', slideWhich: 'Which way? Say “slide left” or “slide right”', armedVoice: 'Armed. Say where to drop it', armedKeys: 'Armed. Drop it on the pile',
    allowHead: 'Allow the mic', allowText: 'Your browser is asking to use the microphone. Choose Allow.',
    getHead: 'Getting your voice pack', getText: (p, mb) => `${p}% of ${mb} MB. You only need to do this once.`, getAgain: 'Almost there.', tuneHead: 'Tuning in', tuneText: 'Teaching it the words. A few seconds.',
    readyHead: 'Ready to listen', readyText: 'A short warm-up shows you each command.', startWarm: 'Start the warm-up', loadKeys: 'Play with keys while it loads',
    rule: 'The number is the column for the block’s left edge. Say “three” and the left-most part of the block lands in column 3. The rest reaches to the right.',
    lessons: ['flat three', 'tall three'], lessonNotes: ['fills 3, 4 and 5', 'fills 3 and 4'], slides: ['four', 'slide left'], slideNotes: ['lands beside the gap', 'slips under the ledge'],
    trouble: {
      denied: 'The microphone is blocked. Allow it for this site in your browser, then tap the mic.', nomic: 'No microphone found. Plug one in and tap the mic, or play with keys.', mic: 'Another app may be using the microphone. Close it, then tap the mic.',
      unsupported: 'This browser can’t listen. Use Chrome, Edge or Safari for voice.', engine: 'Voice couldn’t start in this browser. Update it, or use Chrome, Edge or Safari.', network: 'Browser dictation needs the internet. Reconnect and tap the mic.', lost: 'The microphone stopped. Tap the mic to turn it back on.',
    },
    warm: {
      three: 'Just a number moves the block. Its left edge follows the dotted line to 3. Say', flat: 'Lie it down. With its left edge on 8 it fills 8, 9 and 10. Say', flip: 'Flip turns it once. Then its left edge goes to 4. Say', tall: 'Stand it up. It is one column wide, so 10 is the right wall. Say', slide: 'There is a gap under the ledge at 3. Land next to it, then slide in. Say', buster: 'Perks go off when you say their name. Say',
      missed: (h) => `It heard “${h}”. Try again:`, skip: 'Skip warm-up', ok: 'Got it', go: 'Here we go',
    },
    paused: 'Paused', resume: 'Resume', restart: 'Start over', full: 'Full screen', quit: 'Leave game', over: 'Signal lost', newBest: 'New best', again: 'Play again', toTitle: 'Back to title', pauseLabel: 'Pause',
    summary: (n, d, f, v) => `${n} ${n === 1 ? 'line' : 'lines'}, reached ${d}.${f > 2 ? ` Longest flow ${f}.` : ''}${v ? ' Say “again” to go back in.' : ''}`,
    fx: { multi: ['', '', 'Double', 'Triple', 'Blackout'], b2b: 'Back to back', combo: 'Combo', flow: 'Flow', level: 'Level', tuck: 'Tucked in' },
    set: { pace: 'Pace', chill: 'Chill', street: 'Street', overclock: 'Overclock', after: 'After you call a column', drop: 'Drop it', hover: 'Hover until “drop”', effects: 'Effects', fullFx: 'Full', calm: 'Calm, no shake or flashes', engine: 'Voice recognition', device: 'On this device', browser: 'Browser dictation', engineNote: 'Browser dictation needs no download, but it is slower and your browser may send audio to its maker.', music: 'Music', sfx: 'Sound effects', lang: 'Language, for text and voice', done: 'Done' },
    guide: [
      ['p', 'Fill a whole line to clear it. Tell each block how to lie and where to go, in one breath: first the turn, then the number.'],
      ['h', 'What the number means'], ['lesson'],
      ['p', 'The numbers are printed under the well, and the one under the block’s left edge is always lit. If a block would stick out past the right wall, it slides in until it fits.'],
      ['p', 'The small single block fills exactly one column, so just say its number. Use it to plug gaps.'],
      ['h', 'What to say'],
      ['t', [['“Three”', 'Move without turning'], ['“Flip four”', 'Turn once clockwise, then left edge on 4'], ['“Flat eight”', 'Lie it down, left edge on 8. If it can lie two ways, it picks the one that fits best'], ['“Tall two”', 'Stand it up, left edge on 2'], ['“Double three”, “back three”', 'Turn twice, or turn once the other way'], ['“Other”', 'Turn it upside down'], ['“Left”, “right two”', 'Move it in the air, by one or by the number you say'], ['“Slide left”, “slide right two”', 'Slip it sideways after it lands'], ['“Flat eight drop”', 'Skip the pause and slam it down'], ['“Flip four next flat eight”', 'Call this block and the one after it'], ['“Wait”', 'Hover for five seconds'], ['“Hold”', 'Swap the block out for later'], ['“Pause”, “resume”, “again”', 'Stop, go on, play again']]],
      ['h', 'The last-moment slide'],
      ['p', 'Some gaps have a ledge over them, so nothing can drop straight in. Land the block beside the gap, then slide it under.'], ['slides'],
      ['p', 'Say it in one breath, “flat eight slide left”, or on its own while the block is falling or has just landed. It moves one column unless you add a number: “slide left two”. White arrows appear when there is something to slide under, and the block then waits a little longer for you. A block tucked under a ledge earns a bonus.'],
      ['h', 'Tips for being heard'],
      ['l', ['Say the turn and the number together, without a gap: “flat eight”.', 'Speak at a normal volume. You don’t have to shout or slow down.', 'Headphones help, because the game’s own sound stays out of the mic.', 'What it heard appears in the bar at the bottom.']],
      ['h', 'Changed your mind?'], ['p', 'After each call a white bar shrinks under the block. Say a new column before it runs out. Once the block is falling fast, only “slide” still reaches it. Any other call goes to the next block.'],
      ['h', 'Pace'], ['p', 'The fall slows while you speak, and the speed is set by how quickly you usually call. Each level leaves you a little less room. Calling blocks right in one breath builds flow, which multiplies your bonus.'],
      ['h', 'Perks'], ['p', 'Clearing lines charges the perk bar, and a gold chip gives you one on the spot. You can carry three. Say the name to use it.'], ['perks'],
      ['h', 'Keys, controller and touch'], ['t', [['Keys', 'Arrows move and turn, and still slide the block for a moment after it lands. Z turns back, Space slams, C holds, Q W E use perks, M mic, P pauses'], ['Xbox controller', 'D-pad or left stick moves, down speeds up, D-pad up or RT slams. A turns, B turns back, LB holds, X Y RB use perks, View turns the mic on or off, Menu pauses'], ['PS4 controller', 'D-pad or left stick moves, down speeds up, D-pad up or R2 slams. ✕ turns, ○ turns back, L1 holds, □ △ R1 use perks, Share turns the mic on or off, Options pauses'], ['Touch', 'Drag to move, tap to turn, drag down to speed up, flick down to slam. Tap Hold or a perk to use it']]],
    ],
    close: 'Got it', q: (s) => `“${s}”`,
  },
  pl: {
    pageTitle: 'Voxfall: gra w klocki, którą sterujesz głosem',
    lead: 'Powiedz, gdzie ma spaść klocek, a tam spadnie.',
    goVoice: 'Graj głosem', goKeys: 'Graj klawiszami lub dotykiem', practice: 'Trening głosowy', help: 'Jak grać', settings: 'Ustawienia',
    packFirst: (mb) => `Za pierwszym razem gra głosem pobiera pakiet głosowy (${mb} MB). Potem Twoja mowa jest rozpoznawana na tym urządzeniu i nigdzie nie jest wysyłana.`,
    packHave: 'Twoja mowa jest rozpoznawana na tym urządzeniu i nigdzie nie jest wysyłana.',
    packBrowser: 'Gra używa dyktowania z przeglądarki. Możesz to zmienić w Ustawieniach.',
    packNone: 'Ta przeglądarka nie obsługuje mowy. Użyj Chrome, Edge lub Safari albo graj klawiszami lub dotykiem.',
    best: (n) => `Rekord ${n}`,
    hold: 'Schowek', perks: 'Moce', score: 'Wynik', next: 'Następne', level: 'Poziom', lines: 'Linie', flow: 'Passa', charge: 'Ładowanie następnej mocy', mic: 'Mikrofon',
    districts: ['Deszczowy Targ', 'Chromowe Doki', 'Świątynia Duchów', 'Kanion Danych', 'Miasto w Chmurach'],
    perk: {
      buster: { name: 'Taran', say: 'taran', what: 'Rozbija dwie najpełniejsze linie' },
      laser: { name: 'Laser', say: 'laser cztery', what: 'Wypala kolumnę, którą podasz' },
      bomb: { name: 'Bomba', say: 'bomba', what: 'Uzbraja klocek, który wybije krater' },
      freeze: { name: 'Lód', say: 'lód', what: 'Zatrzymuje spadanie na 12 sekund' },
      morph: { name: 'Przemiana', say: 'przemiana', what: 'Zmienia klocek w długą belkę' },
    },
    empty: 'Puste', clearLines: 'Usuwaj linie', sayPerk: (s) => `„${s}”`, tapPerk: 'Dotknij', pressPerk: (k) => `Klawisz ${k}`, noPerk: (n) => `Nie masz jeszcze mocy ${n}`, earned: (n) => `Zdobywasz moc: ${n}`,
    cheatVoice: [['obróć cztery', 'obrót'], ['płasko osiem', 'na leżąco'], ['pion dwa', 'na stojąco'], ['przesuń w lewo', 'wsuń'], ['sześć spadaj', 'zrzut'], ['czekaj', 'zawiśnij']],
    cheatKeys: [['← →', 'ruch'], ['↑ Z', 'obrót'], ['↓', 'szybciej'], ['Spacja', 'zrzut'], ['C', 'schowek'], ['M', 'mikrofon']],
    goPad: 'Graj kontrolerem', loadPad: 'Graj kontrolerem, zanim się pobierze', pressPad: (k) => `Przycisk ${k}`, padMic: (k) => `Naciśnij ${k}, by grać głosem`,
    startPad: (b) => `Krzyżak lub gałka: ruch, ${b(0)} i ${b(1)}: obrót, ${b(7)}: zrzut`,
    cheatPad: (b) => [['◀ ▶', 'ruch'], [`${b(0)} ${b(1)}`, 'obrót'], ['▼', 'szybciej'], [`▲ ${b(7)}`, 'zrzut'], [b(4), 'schowek'], [b(8), 'mikrofon']],
    startVoice: 'Powiedz ułożenie i kolumnę: „obróć cztery”', startTouch: 'Przeciągnij: ruch, dotknij: obrót, machnij w dół: zrzut', startKeys: 'Strzałki przesuwają i obracają, spacja zrzuca',
    listening: 'Słucham', listeningTry: 'Słucham. Powiedz „płasko osiem”', tapMic: 'Dotknij mikrofonu, by grać głosem', pressM: 'Naciśnij M, by grać głosem', lagging: 'To urządzenie nie nadąża. Włącz w Ustawieniach dyktowanie z przeglądarki.',
    packPct: (p) => `Pakiet głosowy ${p}%`, packNearly: 'Głos prawie gotowy', blocked: 'Klocki blokują to miejsce', slideLate: 'Ten klocek już osiadł. Powiedz „przesuń”, gdy spada lub tuż po lądowaniu', slideWhich: 'W którą stronę? Powiedz „przesuń w lewo” albo „przesuń w prawo”', armedVoice: 'Uzbrojona. Powiedz, gdzie ma spaść', armedKeys: 'Uzbrojona. Zrzuć ją na stos',
    allowHead: 'Włącz mikrofon', allowText: 'Przeglądarka pyta o dostęp do mikrofonu. Wybierz „Zezwól”.',
    getHead: 'Pobieram pakiet głosowy', getText: (p, mb) => `${p}% z ${mb} MB. To potrzebne tylko raz.`, getAgain: 'Już prawie.', tuneHead: 'Dostrajam słuch', tuneText: 'Gra uczy się słów. To potrwa kilka sekund.',
    readyHead: 'Słucham Cię', readyText: 'Krótka rozgrzewka pokaże Ci każde polecenie.', startWarm: 'Zacznij rozgrzewkę', loadKeys: 'Graj klawiszami, zanim się pobierze',
    rule: 'Liczba to kolumna lewej krawędzi klocka. Gdy powiesz „trzy”, jego skrajna lewa część wyląduje w kolumnie 3, a reszta zajmie miejsce na prawo od niej.',
    lessons: ['płasko trzy', 'pion trzy'], lessonNotes: ['zajmuje 3, 4 i 5', 'zajmuje 3 i 4'], slides: ['cztery', 'przesuń w lewo'], slideNotes: ['ląduje obok luki', 'wsuwa się pod półkę'],
    trouble: {
      denied: 'Mikrofon jest zablokowany. Zezwól na niego tej stronie w przeglądarce i dotknij ikony mikrofonu.', nomic: 'Nie widzę mikrofonu. Podłącz go i dotknij ikony mikrofonu albo graj klawiszami.', mic: 'Mikrofonu może używać inna aplikacja. Zamknij ją i dotknij ikony mikrofonu.',
      unsupported: 'Ta przeglądarka nie obsługuje mowy. Użyj Chrome, Edge lub Safari.', engine: 'Nie udało się włączyć głosu. Zaktualizuj przeglądarkę albo użyj Chrome, Edge lub Safari.', network: 'Dyktowanie z przeglądarki wymaga internetu. Połącz się i dotknij ikony mikrofonu.', lost: 'Mikrofon przestał działać. Dotknij jego ikony, by go włączyć.',
    },
    warm: {
      three: 'Sama liczba przesuwa klocek. Lewa krawędź trafi po kropkowanej linii na 3. Powiedz', flat: 'Połóż go. Z lewą krawędzią na 8 zajmie 8, 9 i 10. Powiedz', flip: '„Obróć” obraca klocek raz. Potem lewa krawędź trafi na 4. Powiedz', tall: 'Postaw go. Ma szerokość jednej kolumny, więc 10 to prawa ściana. Powiedz', slide: 'Pod półką w kolumnie 3 jest luka. Wyląduj obok i wsuń tam klocek. Powiedz', buster: 'Moc działa, gdy powiesz jej nazwę. Powiedz',
      missed: (h) => `Słyszę „${h}”. Spróbuj jeszcze raz:`, skip: 'Pomiń rozgrzewkę', ok: 'Świetnie', go: 'Zaczynamy',
    },
    paused: 'Pauza', resume: 'Graj dalej', restart: 'Zacznij od nowa', full: 'Pełny ekran', quit: 'Zakończ grę', over: 'Utrata sygnału', newBest: 'Nowy rekord', again: 'Zagraj jeszcze raz', toTitle: 'Ekran startowy', pauseLabel: 'Pauza',
    summary: (n, d, f, v) => `${n} ${plural('pl', n, { one: 'linia', few: 'linie', other: 'linii' })}, ostatnia dzielnica: ${d}.${f > 2 ? ` Najdłuższa passa: ${f}.` : ''}${v ? ' Powiedz „jeszcze”, by zagrać znowu.' : ''}`,
    fx: { multi: ['', '', 'Podwójnie', 'Potrójnie', 'Blackout'], b2b: 'Znowu', combo: 'Kombo', flow: 'Passa', level: 'Poziom', tuck: 'Wsunięty' },
    set: { pace: 'Tempo', chill: 'Spokojne', street: 'Uliczne', overclock: 'Podkręcone', after: 'Gdy podasz kolumnę', drop: 'Klocek spada', hover: 'Czeka na „spadaj”', effects: 'Efekty', fullFx: 'Pełne', calm: 'Spokojne, bez wstrząsów i błysków', engine: 'Rozpoznawanie mowy', device: 'Na tym urządzeniu', browser: 'Dyktowanie z przeglądarki', engineNote: 'Dyktowanie z przeglądarki nie wymaga pobierania, ale jest wolniejsze, a przeglądarka może wysyłać dźwięk do swojego producenta.', music: 'Muzyka', sfx: 'Efekty dźwiękowe', lang: 'Język tekstu i mowy', done: 'Gotowe' },
    guide: [
      ['p', 'Wypełnij całą linię, a zniknie. Każdemu klockowi powiedz jednym tchem, jak ma się ułożyć i gdzie spaść: najpierw ułożenie, potem liczba.'],
      ['h', 'Co oznacza liczba'], ['lesson'],
      ['p', 'Numery kolumn są pod planszą, a ten pod lewą krawędzią klocka zawsze świeci. Jeśli klocek wystawałby za prawą ścianę, sam się cofnie, aż się zmieści.'],
      ['p', 'Mały pojedynczy klocek zajmuje dokładnie jedną kolumnę, więc wystarczy podać liczbę. Używaj go do łatania dziur.'],
      ['h', 'Co mówić'],
      ['t', [['„Trzy”', 'Przesuń bez obracania'], ['„Obróć cztery”', 'Obróć raz w prawo, lewa krawędź na 4'], ['„Płasko osiem”', 'Połóż klocek, lewa krawędź na 8. Jeśli może leżeć na dwa sposoby, gra wybierze lepiej pasujący'], ['„Pion dwa”', 'Postaw klocek, lewa krawędź na 2'], ['„Podwójnie trzy”, „wstecz trzy”', 'Obróć dwa razy albo raz w drugą stronę'], ['„Odwrotnie”', 'Odwróć do góry nogami'], ['„Lewo”, „prawo dwa”', 'Przestaw w powietrzu o jedną kolumnę albo o tyle, ile powiesz'], ['„Przesuń w lewo”, „przesuń w prawo dwa”', 'Wsuń klocek w bok, gdy już wylądował'], ['„Płasko osiem spadaj”', 'Zrzuć od razu, bez czekania'], ['„Obróć cztery potem płasko osiem”', 'Ustaw ten klocek i następny'], ['„Czekaj”', 'Zawiśnij na pięć sekund'], ['„Zachowaj”', 'Odłóż klocek na później'], ['„Pauza”, „graj”, „jeszcze”', 'Zatrzymaj, wznów, zagraj jeszcze raz']]],
      ['h', 'Przesunięcie w ostatniej chwili'],
      ['p', 'Nad niektórymi lukami jest półka i nic nie wpadnie tam z góry. Wyląduj klockiem obok luki, a potem wsuń go pod spód.'], ['slides'],
      ['p', 'Powiedz to jednym tchem, „płasko osiem przesuń w lewo”, albo osobno, gdy klocek spada lub dopiero wylądował. Przesunie się o jedną kolumnę, chyba że dodasz liczbę: „przesuń w lewo dwa”. Gdy jest pod co się wsunąć, pojawiają się białe strzałki, a klocek czeka na Ciebie trochę dłużej. Za wsunięcie pod półkę dostajesz premię.'],
      ['h', 'Jak mówić, żeby gra dobrze słyszała'],
      ['l', ['Mów ułożenie i liczbę razem, bez przerwy: „płasko osiem”.', 'Mów zwykłym głosem. Nie musisz krzyczeć ani zwalniać.', 'Słuchawki pomagają, bo dźwięk gry nie trafia wtedy do mikrofonu.', 'To, co gra usłyszała, widać na pasku na dole.']],
      ['h', 'Zmiana zdania'], ['p', 'Po każdym poleceniu pod klockiem kurczy się biały pasek. Zanim zniknie, możesz podać inną kolumnę. Gdy klocek już szybko spada, działa na niego tylko „przesuń”. Każde inne polecenie dotyczy następnego klocka.'],
      ['h', 'Tempo'], ['p', 'Gdy mówisz, klocek zwalnia, a szybkość dopasowuje się do tego, jak szybko zwykle wydajesz polecenia. Z każdym poziomem masz trochę mniej czasu. Trafne polecenia jednym tchem budują passę, która mnoży premię.'],
      ['h', 'Moce'], ['p', 'Usuwanie linii ładuje pasek mocy, a złoty chip daje ją od razu. Możesz mieć trzy naraz. Powiedz nazwę, by użyć.'], ['perks'],
      ['h', 'Klawisze, kontroler i dotyk'], ['t', [['Klawisze', 'Strzałki przesuwają i obracają, a przez chwilę po lądowaniu wciąż przesuwają klocek. Z obraca w drugą stronę, spacja zrzuca, C odkłada, Q W E to moce, M mikrofon, P pauza'], ['Kontroler Xbox', 'Krzyżak lub lewa gałka przesuwa, w dół przyspiesza, krzyżak w górę lub RT zrzuca. A obraca, B obraca w drugą stronę, LB odkłada, X Y RB to moce, View włącza i wyłącza mikrofon, Menu to pauza'], ['Kontroler PS4', 'Krzyżak lub lewa gałka przesuwa, w dół przyspiesza, krzyżak w górę lub R2 zrzuca. ✕ obraca, ○ obraca w drugą stronę, L1 odkłada, □ △ R1 to moce, Share włącza i wyłącza mikrofon, Options to pauza'], ['Dotyk', 'Przeciągnij, by przesunąć, dotknij, by obrócić, ciągnij w dół, by przyspieszyć, machnij w dół, by zrzucić. Dotknij schowka lub mocy, by ich użyć']]],
    ],
    close: 'Rozumiem', q: (s) => `„${s}”`,
  },
};
