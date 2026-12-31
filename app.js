import { Q, generateSecret, publicKey, prove, verify } from './vrf.js';
const el = id => document.getElementById(id);
let secret = generateSecret();
let proof = null;
let busy = false;
function status(message, kind = 'idle') {
  el('status').textContent = message;
  el('status').className = 'status ' + kind;
}
function toggleActions() {
  el('prove').disabled = busy;
  el('message').disabled = busy;
  el('new-key').disabled = busy;
  el('verify').disabled = busy || !proof;
  el('tamper').disabled = busy || !proof;
}
function renderProof() {
  for (const k of ['gamma', 'a', 'b', 's']) el(k).textContent = proof ? proof[k].toString() : '—';
  el('digest').textContent = proof ? proof.digest : 'Generate a proof first';
  toggleActions();
}
function resetKey() {
  secret = generateSecret();
  proof = null;
  el('key').textContent = publicKey(secret).toString();
  renderProof();
  status('New toy key generated. Generate a proof to begin.');
}
async function run(action) {
  if (busy) return;
  busy = true;
  toggleActions();
  try { await action(); }
  catch (error) { status('Unable to complete the operation: ' + error.message, 'failure'); }
  finally { busy = false; toggleActions(); }
}
el('key').textContent = publicKey(secret).toString();
el('new-key').addEventListener('click', resetKey);
el('prove').addEventListener('click', () => run(async () => {
  status('Generating proof…');
  proof = await prove(secret, el('message').value);
  renderProof();
  status('Proof generated. Run public verification to check it.');
}));
el('verify').addEventListener('click', () => run(async () => {
  const valid = await verify(el('message').value, proof);
  status(valid ? 'Verified: both public proof equations hold.' : 'Verification failed: the supplied evidence does not match.', valid ? 'success' : 'failure');
}));
el('tamper').addEventListener('click', () => run(async () => {
  // Make a one-off mutation without destroying the original proof.
  const modified = { ...proof, s: (proof.s + 1n) % Q };
  const valid = await verify(el('message').value, modified);
  status(valid ? 'Unexpected result: the toy proof accepted the mutation.' : 'Tampering rejected: changing response s breaks the proof. Original proof retained.', valid ? 'failure' : 'success');
}));
el('message').addEventListener('input', () => { if (proof) status('Message edited. Verify to check whether the current proof still matches, or generate a new one.'); });
renderProof();
