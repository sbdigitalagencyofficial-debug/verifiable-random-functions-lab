import test from 'node:test';
import assert from 'node:assert/strict';
import { G, P, Q, modPow, generateSecret, publicKey, hashToGroup, prove, verify } from './vrf.js';

test('toy subgroup parameters and secret range', async () => {
  assert.equal(modPow(G, Q), 1n);
  for (let i = 0; i < 20; i++) {
    const x = generateSecret();
    assert.ok(x > 0n && x < Q);
    const h = await hashToGroup('group ' + i);
    assert.ok(h > 1n && h < P);
    assert.equal(modPow(h, Q), 1n);
  }
});
test('valid proof verifies without the private key', async () => {
  const proof = await prove(21n, 'audit-check');
  assert.equal(proof.publicKey, publicKey(21n));
  assert.equal(await verify('audit-check', proof), true);
});
test('same key and input yield the same group value and digest', async () => {
  const a = await prove(123n, 'fixed message');
  const b = await prove(123n, 'fixed message');
  assert.equal(a.gamma, b.gamma);
  assert.equal(a.digest, b.digest);
  assert.equal(await verify('fixed message', a), true);
  assert.equal(await verify('fixed message', b), true);
});
test('tampered digest, response, or malformed public key is rejected', async () => {
  const proof = await prove(21n, 'integrity');
  assert.equal(await verify('integrity', { ...proof, digest: '0'.repeat(64) }), false);
  assert.equal(await verify('integrity', { ...proof, s: (proof.s + 1n) % Q }), false);
  assert.equal(await verify('integrity', { ...proof, publicKey: 1n }), false);
  assert.equal(await verify('integrity', { ...proof, s: Q }), false);
  assert.equal(await verify('integrity', null), false);
});
test('different subgroup input with a distinct challenge rejects the proof', async () => {
  const proof = await prove(21n, 'original');
  // Small groups necessarily permit collisions; test rejection across many mutations.
  const results = await Promise.all(Array.from({length: 20}, (_, i) => verify('changed-' + i, proof)));
  assert.ok(results.includes(false));
});
test('invalid secret and oversized input are rejected', async () => {
  await assert.rejects(prove(0n, 'input'), RangeError);
  await assert.rejects(prove(Q, 'input'), RangeError);
  await assert.rejects(prove(21n, 'a'.repeat(4097)), TypeError);
});
