// Microphone → words. Two engines behind one face:
//  device:  a small recogniser that runs on this machine and only knows the game's words (default)
//  browser: the browser's own dictation, where it exists (Chrome, Edge, Safari)
import { WORDS, grammar } from './lang.js';

const model = (lang) => new URL('../voice/' + WORDS[lang].model, import.meta.url).href;
const WORKER = new URL('../voice/vosk-worker.js', import.meta.url).href;
const WORKLET = new URL('../voice/mic-worklet.js', import.meta.url).href;

// When only the word list changed between two voice packs, turn the saved old pack into the new one instead of
// downloading it all again. The recogniser keeps its files in an IndexedDB store, under a path made from the URL.
// Whatever goes wrong here, the old pack is removed and the new one is simply downloaded.
async function upgradePack({ model: to, from, patch }) {
  if (!from) return;
  const wait = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const slug = (f) => ('_voice_' + f).replace(/[^a-z0-9]/gi, '_');
  let db;
  try {
    const open = indexedDB.open('/vosk');
    open.onupgradeneeded = () => open.transaction.abort(); // nothing saved yet: leave no empty database behind
    db = await wait(open);
    const store = () => db.transaction('FILE_DATA', 'readwrite').objectStore('FILE_DATA');
    const keys = (await wait(store().getAllKeys())).map(String), old = keys.filter((k) => k.includes(slug(from)));
    if (!old.length) return;
    const whole = old.some((k) => k.endsWith('/extracted.ok')) && !keys.some((k) => k.includes(slug(to)));
    let words = null;
    if (whole) { const r = await fetch(new URL('../voice/' + patch, import.meta.url)).catch(() => null); if (r?.ok) words = new Uint8Array(await r.arrayBuffer()); }
    if (words) {
      const files = []; for (const k of old) files.push([k, await wait(store().get(k))]);
      const s = store(), done = new Promise((ok, no) => { s.transaction.oncomplete = ok; s.transaction.onerror = s.transaction.onabort = no; });
      for (const [k, f] of files) { s.put(k.endsWith('/graph/Gr.fst') ? { ...f, contents: words } : f, k.replace(slug(from), slug(to))); s.delete(k); }
      await done;
    } else if (navigator.onLine) await wait(store().delete(IDBKeyRange.bound(old[0].slice(0, old[0].indexOf(slug(from)) + slug(from).length), old[0].slice(0, old[0].indexOf(slug(from)) + slug(from).length) + '\uffff')));
  } catch {} finally { db?.close(); }
}

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

export const canDevice = !!(window.WebAssembly && window.AudioWorkletNode && navigator.mediaDevices?.getUserMedia);
export const canBrowser = !!SR;

export class Voice {
  constructor({ onText, onState, audio }) {
    this.onText = onText;
    this.onState = onState;
    this.audio = audio; // () => AudioContext, shared with the sound engine
    this.state = 'off';
    this.level = 0; // loudness 0..1 for the scope
    this.floor = 0.004;
    this.loud = false;
    this.wave = new Float32Array(96);
    this.behind = 0;
    this.lagged = false;
    this.ready = null;
    this.lang = 'en';
  }

  // The recogniser knows one language at a time. A running mic has to be started again by the caller.
  setLang(lang) { if (lang !== this.lang) { this.lang = lang; this.dropDevice(); } }

  set(state, info = {}) { this.state = state; this.onState(state, info); }
  get on() { return this.state === 'on'; }

  // Resolves once words can arrive. Rejects with { code } when they can't.
  async start(engine = 'device') {
    this.want = true;
    this.engine = engine === 'device' && !canDevice ? 'browser' : engine;
    if (this.engine === 'browser' && !canBrowser) return this.fail('unsupported');
    try {
      await this.openMic();
    } catch (e) {
      return this.fail(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'denied' : e.name === 'NotFoundError' ? 'nomic' : 'mic', e);
    }
    if (!this.want) return this.stop();
    if (this.engine === 'device') {
      try {
        if (!this.ready) await upgradePack(WORDS[this.lang]);
        await this.loadDevice();
      } catch (e) {
        console.warn('On-device voice failed', e);
        this.dropDevice();
        if (!canBrowser) return this.fail('engine', e);
        this.engine = 'browser';
      }
    }
    if (!this.want) return this.stop();
    if (this.engine === 'browser') this.startBrowser();
    this.set('on', { engine: this.engine });
  }
  fail(code, cause) { this.stop(); this.set('error', { code }); throw Object.assign(new Error(code), { code, cause }); }

  stop() {
    this.want = false;
    if (this.rec) { const r = this.rec; this.rec = null; r.onend = null; try { r.abort(); } catch {} }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.src?.disconnect(); this.node?.disconnect();
    this.stream = this.src = this.node = null;
    this.level = 0; this.loud = false; this.behind = 0;
    if (this.state !== 'off') this.set('off');
  }

  async openMic() {
    if (this.stream) return;
    this.set('asking');
    const ctx = this.audio();
    // Echo cancelling keeps the game's own sound out of its ears.
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    this.stream.getAudioTracks()[0].addEventListener('ended', () => { if (this.want) { this.stop(); this.set('error', { code: 'lost' }); } });
    await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 1500))]);
    if (!this.worklet) this.worklet = ctx.audioWorklet.addModule(WORKLET);
    await this.worklet;
    this.src = ctx.createMediaStreamSource(this.stream);
    this.node = new AudioWorkletNode(ctx, 'voxfall-mic', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' });
    this.node.port.onmessage = (e) => this.chunk(e.data, ctx.sampleRate);
    const mute = ctx.createGain(); mute.gain.value = 0; // keeps the graph pulled without playing the mic back
    this.src.connect(this.node).connect(mute).connect(ctx.destination);
  }

  chunk({ data, rms }, sampleRate) {
    this.floor += (rms - this.floor) * (rms < this.floor ? 0.2 : 0.004);
    this.loud = rms > Math.max(0.01, this.floor * 3.2);
    this.level = Math.min(1, rms * 7);
    const n = this.wave.length, step = Math.floor(data.length / n);
    for (let i = 0; i < n; i++) this.wave[i] = data[i * step];
    if (this.engine !== 'device' || !this.recReady) return;
    if (this.behind > 30) { this.lagged = true; return; } // this machine can't keep up: skip rather than pile up
    for (let i = 0; i < data.length; i++) data[i] *= 32768;
    this.behind++;
    this.worker.postMessage({ action: 'audioChunk', recognizerId: 'v', data, sampleRate }, [data.buffer]);
  }

  loadDevice() {
    if (this.ready) return this.ready;
    this.set('loading', { pct: 0 });
    return (this.ready = new Promise((res, rej) => {
      const w = (this.worker = new Worker(WORKER));
      const rate = this.audio().sampleRate;
      w.onerror = (e) => rej(new Error(e.message || 'worker'));
      w.onmessage = ({ data: m }) => {
        if (!m) return;
        if (m.event === 'progress') this.set('loading', { pct: m.total ? m.loaded / m.total : 0 });
        else if (m.event === 'load') {
          if (!m.result) return rej(new Error('load'));
          this.set('loading', { pct: 1 });
          w.postMessage({ action: 'create', recognizerId: 'v', sampleRate: rate, grammar: JSON.stringify(grammar(this.lang)) });
          // A moment of silence proves the recogniser is built and warm before anyone speaks to it.
          this.warm = () => { this.warm = null; this.recReady = true; res(); };
          this.behind = 1;
          w.postMessage({ action: 'audioChunk', recognizerId: 'v', data: new Float32Array(Math.round(rate * 0.06)), sampleRate: rate });
        } else if (m.event === 'partialresult' || m.event === 'result') {
          this.behind = Math.max(0, this.behind - 1);
          if (this.warm) return this.warm();
          if (!this.want) return;
          if (m.event === 'result') this.onText(m.result.text || '', true);
          else if (m.result.partial) this.onText(m.result.partial, false);
        } else if (m.event === 'error') {
          if (this.recReady) { this.behind = Math.max(0, this.behind - 1); console.warn(m.error); } else rej(new Error(m.error));
        }
      };
      w.postMessage({ action: 'set', key: 'logLevel', value: -2 });
      w.postMessage({ action: 'load', modelUrl: model(this.lang) });
    }));
  }
  dropDevice() { this.worker?.terminate(); this.worker = null; this.ready = null; this.recReady = false; }

  startBrowser() {
    const android = /Android/i.test(navigator.userAgent);
    if (android) { this.stream?.getTracks().forEach((t) => t.stop()); this.stream = null; } // only one listener may hold the mic there
    const r = (this.rec = new SR());
    r.lang = WORDS[this.lang].tag; r.interimResults = true; r.continuous = !android; r.maxAlternatives = 1;
    let lastFinal = '', lastAt = 0, quick = 0, began = 0;
    r.onstart = () => { began = Date.now(); };
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const text = e.results[i][0].transcript, fin = e.results[i].isFinal;
        if (fin) {
          if (text === lastFinal && Date.now() - lastAt < 900) continue; // Android reports the same phrase twice
          lastFinal = text; lastAt = Date.now();
        }
        this.onText(text, fin);
      }
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.stop(); this.set('error', { code: 'denied' }); }
      else if (e.error === 'network') { this.stop(); this.set('error', { code: 'network' }); }
    };
    r.onend = () => {
      if (!this.want || this.rec !== r) return;
      quick = Date.now() - began < 400 ? quick + 1 : 0;
      if (quick > 6) { this.stop(); this.set('error', { code: 'lost' }); return; }
      setTimeout(() => { if (this.want && this.rec === r) try { r.start(); } catch {} }, quick * 150);
    };
    r.start();
  }
}
