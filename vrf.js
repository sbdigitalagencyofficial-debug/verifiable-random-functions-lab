/**
 * Educational proof-of-equal-discrete-logs demonstration.
 * NOT a secure VRF, NOT RFC 9381 compliant, NOT the Dodis–Yampolskiy construction.
 * The tiny group is deliberately insecure and chosen for readable arithmetic.
 */
export const P = 1019n;
export const Q = 509n;
export const G = 4n;
const DOMAIN = 'VRF-LAB-TOY-v1';
const encoder = new TextEncoder();

const mod = (x, m) => ((x % m) + m) % m;
export function modPow(base, exponent, modulus = P) {
  if (exponent < 0n || modulus <= 0n) throw new RangeError('Invalid exponent or modulus');
  let result = 1n;
  let b = mod(base, modulus);
  for (let e = exponent; e > 0n; e >>= 1n) {
    if (e & 1n) result = result * b % modulus;
    b = b * b % modulus;
  }
  return result;
}
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
async function hash(...parts) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify([DOMAIN, ...parts.map(String)]))));
}
const hashInteger = bytes => BigInt('0x' + hex(bytes));
const validScalar = x => typeof x === 'bigint' && x > 0n && x < Q;
const validElement = x => typeof x === 'bigint' && x > 1n && x < P && modPow(x, Q) === 1n;
function messageText(input) {
  if (typeof input !== 'string' || encoder.encode(input).length > 4096) throw new TypeError('Message must be UTF-8 text of at most 4096 bytes');
  return input;
}
export function generateSecret() {
  const range = Number(Q - 1n);
  const limit = Math.floor(2 ** 32 / range) * range;
  const buffer = new Uint32Array(1);
  do { crypto.getRandomValues(buffer); } while (buffer[0] >= limit);
  return BigInt(buffer[0] % range + 1);
}
export function publicKey(secret) {
  if (!validScalar(secret)) throw new RangeError('Secret outside toy scalar range');
  return modPow(G, secret);
}
export async function hashToGroup(input) {
  messageText(input);
  for (let counter = 0; counter < 256; counter++) {
    const u = 2n + hashInteger(await hash('H', input, counter)) % (P - 3n);
    const h = modPow(u, 2n);
    if (validElement(h)) return h;
  }
  throw new Error('Unable to map message to subgroup');
}
async function challenge(input, y, h, gamma, a, b) {
  return hashInteger(await hash('challenge', input, y, h, gamma, a, b)) % Q;
}
export async function outputDigest(gamma) {
  if (!validElement(gamma)) throw new RangeError('Invalid group output');
  return hex(await hash('output', gamma));
}
export async function prove(secret, input) {
  if (!validScalar(secret)) throw new RangeError('Secret outside toy scalar range');
  messageText(input);
  const y = publicKey(secret);
  const h = await hashToGroup(input);
  const gamma = modPow(h, secret);
  const r = generateSecret();
  const a = modPow(G, r);
  const b = modPow(h, r);
  const c = await challenge(input, y, h, gamma, a, b);
  const s = mod(r + c * secret, Q);
  return { publicKey: y, gamma, a, b, s, digest: await outputDigest(gamma) };
}
export async function verify(input, proof) {
  try {
    messageText(input);
    if (!proof || !validElement(proof.publicKey) || !validElement(proof.gamma) || !validElement(proof.a) || !validElement(proof.b)) return false;
    if (typeof proof.s !== 'bigint' || proof.s < 0n || proof.s >= Q) return false;
    if (typeof proof.digest !== 'string' || proof.digest !== await outputDigest(proof.gamma)) return false;
    const h = await hashToGroup(input);
    const c = await challenge(input, proof.publicKey, h, proof.gamma, proof.a, proof.b);
    return modPow(G, proof.s) === proof.a * modPow(proof.publicKey, c) % P &&
      modPow(h, proof.s) === proof.b * modPow(proof.gamma, c) % P;
  } catch { return false; }
}
