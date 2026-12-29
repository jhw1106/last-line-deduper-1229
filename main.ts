// Last-line deduper: keep each distinct line once, at its last occurrence,
// in the order of those last occurrences. Works on raw bytes, so lines
// are compared and written byte-exactly with no decoding at all.
const fs = require("node:fs");

const name = fs.readdirSync("/input")[0];
const buf = fs.readFileSync("/input/" + name);

// One pass over the bytes: record each line's start, length and FNV-1a
// hash. No per-line string is ever allocated, which is where a plain
// split + Set version spends most of its time.
const starts = [];
const lengths = [];
const hashes = [];
let start = 0;
let hash = 2166136261;
for (let i = 0; i < buf.length; i++) {
  const byte = buf[i];
  if (byte === 10) {
    starts.push(start);
    lengths.push(i - start);
    hashes.push(hash);
    start = i + 1;
    hash = 2166136261;
  } else {
    hash ^= byte;
    hash = Math.imul(hash, 16777619);
  }
}
// Input ends with a single trailing newline, so start === buf.length
// here; a final unterminated line would still be kept, for safety.
if (start < buf.length) {
  starts.push(start);
  lengths.push(buf.length - start);
  hashes.push(hash);
}

const count = starts.length;
let capacity = 1024;
while (capacity < count * 2) capacity *= 2;
const table = new Int32Array(capacity).fill(-1);
const mask = capacity - 1;

// Walk backwards: the first time a line is seen from the end is its
// last occurrence. Open addressing on the hash, byte-compare on a
// hash-and-length match, so collisions can never merge distinct lines.
const kept = [];
let outBytes = 0;
for (let i = count - 1; i >= 0; i--) {
  let slot = (hashes[i] >>> 0) & mask;
  for (;;) {
    const other = table[slot];
    if (other === -1) {
      table[slot] = i;
      kept.push(i);
      outBytes += lengths[i] + 1;
      break;
    }
    if (hashes[other] === hashes[i] && lengths[other] === lengths[i]) {
      let same = true;
      const a = starts[i];
      const b = starts[other];
      for (let j = 0; j < lengths[i]; j++) {
        if (buf[a + j] !== buf[b + j]) {
          same = false;
          break;
        }
      }
      if (same) break;
    }
    slot = (slot + 1) & mask;
  }
}

// Copy the kept lines out in forward (last-occurrence) order.
const out = Buffer.alloc(outBytes);
let pos = 0;
for (let k = kept.length - 1; k >= 0; k--) {
  const i = kept[k];
  buf.copy(out, pos, starts[i], starts[i] + lengths[i]);
  pos += lengths[i];
  out[pos++] = 10;
}
fs.writeFileSync("/output/" + name.replace(/\.in$/, ".out"), out);
