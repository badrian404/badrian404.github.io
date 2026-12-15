// Collects microphone samples into ~60 ms chunks and posts them with their loudness.
class Mic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.n = Math.round(sampleRate * 0.06);
    this.buf = new Float32Array(this.n);
    this.i = 0;
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let k = 0; k < ch.length; k++) {
      this.buf[this.i++] = ch[k];
      if (this.i === this.n) {
        let s = 0;
        for (let j = 0; j < this.n; j++) s += this.buf[j] * this.buf[j];
        this.port.postMessage({ data: this.buf, rms: Math.sqrt(s / this.n) }, [this.buf.buffer]);
        this.buf = new Float32Array(this.n);
        this.i = 0;
      }
    }
    return true;
  }
}
registerProcessor('voxfall-mic', Mic);
