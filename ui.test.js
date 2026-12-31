import test from 'node:test';
import assert from 'node:assert/strict';

test('UI controllers generate, verify and reject a modified proof', async () => {
  const ids = ['message','key','prove','new-key','gamma','a','b','s','digest','status','verify','tamper'];
  const elements = Object.fromEntries(ids.map(id => [id, { value: '', textContent: '', className: '', disabled: false, handlers: {}, addEventListener(event, handler) { this.handlers[event] = handler; } }]));
  globalThis.document = { getElementById: id => elements[id] };
  try {
    elements.message.value = 'Demo input';
    await import('./app.js');
    assert.equal(elements.verify.disabled, true);
    await elements.prove.handlers.click();
    assert.equal(elements.verify.disabled, false);
    assert.match(elements.digest.textContent, /^[a-f0-9]{64}$/);
    await elements.verify.handlers.click();
    assert.match(elements.status.textContent, /^Verified:/);
    await elements.tamper.handlers.click();
    assert.match(elements.status.textContent, /^Tampering rejected:/);
    elements['new-key'].handlers.click();
    assert.equal(elements.verify.disabled, true);
  } finally { delete globalThis.document; }
});
