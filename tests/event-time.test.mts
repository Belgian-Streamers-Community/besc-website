import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isAllDay,eventStart,eventWhen,eventOrder} from '../src/lib/event-time.ts';
test('hele-dag-events tonen alleen datums', () => {
  assert.equal(isAllDay('2024-10-18T22:00:00Z','2024-10-20T21:59:00Z'),true);
  assert.equal(eventWhen('2024-10-18T22:00:00Z','2024-10-20T21:59:00Z'),'19–20 oktober 2024');
  assert.equal(eventWhen('2026-05-29T22:00:00Z','2026-05-31T21:59:00Z'),'30–31 mei 2026');
  assert.equal(eventWhen('2024-10-30T23:00:00Z','2024-11-01T22:59:00Z'),'31 oktober 2024 – 1 november 2024');
  assert.equal(eventStart('2024-10-18T22:00:00Z','2024-10-20T21:59:00Z'),'19 oktober 2024');
});
test('events met uren tonen tijden', () => {
  assert.equal(isAllDay('2024-11-01T19:00:00Z','2024-11-03T22:00:00Z'),false);
  assert.match(eventWhen('2024-11-01T19:00:00Z','2024-11-03T22:00:00Z'),/1 november 2024.*20:00.*3 november 2024.*23:00/);
  assert.match(eventWhen('2026-05-01T08:00:00Z','2026-05-01T16:00:00Z'),/^1 mei 2026, 10:00 – 18:00$/);
  assert.match(eventStart('2024-11-01T19:00:00Z','2024-11-03T22:00:00Z'),/20:00/);
});
test('voorbije events nieuwste eerst, komende events eerstvolgende eerst', () => {
  const rows=[{starts_at:'2024-11-01T19:00:00Z'},{starts_at:'2026-05-01T11:30:00Z'},{starts_at:'2025-05-31T07:00:00Z'}];
  assert.deepEqual([...rows].sort(eventOrder('archive')).map(r=>r.starts_at.slice(0,4)),['2026','2025','2024']);
  assert.deepEqual([...rows].sort(eventOrder('upcoming')).map(r=>r.starts_at.slice(0,4)),['2024','2025','2026']);
});
