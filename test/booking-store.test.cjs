const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { getScreeningKey, readReservations, writeReservations } = require('../booking-store.js');

function createStorage(initial = null) {
  let value = initial;
  return {
    getItem() { return value; },
    setItem(_key, next) { value = next; },
  };
}

test('screening keys distinguish movie, date, and showtime', () => {
  assert.equal(getScreeningKey('1', '2026-12-10', '14:00'), '1|2026-12-10|14:00');
  assert.notEqual(getScreeningKey('1', '2026-12-10', '14:00'), getScreeningKey('1', '2026-12-10', '17:30'));
  assert.equal(getScreeningKey('', '2026-12-10', '14:00'), '');
});

test('local reservations can be saved and restored', () => {
  const storage = createStorage();
  const reservation = { reference: 'TSM-DEMO', seatIds: ['seat-1-2'] };
  writeReservations(storage, { '1|2026-12-10|14:00': reservation });
  assert.deepEqual(readReservations(storage), { '1|2026-12-10|14:00': reservation });
});

test('invalid or unavailable browser storage safely produces an empty list', () => {
  assert.deepEqual(readReservations(createStorage('{broken')), {});
  assert.deepEqual(readReservations({ getItem() { throw new Error('blocked'); } }), {});
});

test('the booking page explains its local-only behavior and supports mobile layout', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '../style.css'), 'utf8');
  assert.match(html, /type="date"[^>]*required/);
  assert.match(html, /not shared with a cinema or other devices/i);
  assert.match(html, /booking-store\.js/);
  assert.match(css, /@media\s*\(max-width:\s*560px\)/);
});
