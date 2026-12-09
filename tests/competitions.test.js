import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCompetition } from '../src/api/competitions.js';

test('public group MIXs keep group, venue, format, occupancy and registration link', () => {
  const game = normalizeCompetition({ name: 'MIX de sábado', competitionFormat: 'MIX',
    groupId: 'group', groupName: 'Sábado', location: 'Clube parceiro',
    startDate: '2026-12-12T10:30:00', playerCount: 0, maxPlayers: 16,
    appUrl: 'https://opencourthub.com/tournaments/example',
  });
  assert.equal(game.day, '12');
  assert.equal(game.format, 'MIX');
  assert.match(game.meta, /Sábado · Clube parceiro · 10:30/);
  assert.equal(game.spots, '0 / 16');
  assert.equal(game.appUrl, 'https://opencourthub.com/tournaments/example');
});

test('Portuguese competition wording uses the local format name while English retains its name', () => {
  const event = { name: 'King of the Court individual', groupName: 'King of the Court' };
  const pt = normalizeCompetition(event);
  assert.equal(pt.title, 'sobe e desce quebra de duplas individual');
  assert.doesNotMatch(pt.meta, /King of the Court/i);
  assert.equal(normalizeCompetition(event, 'en-GB').title, event.name);
});

test('community events without group or date remain valid without displaying an invented date', () => {
  const game = normalizeCompetition({ kind: 'EVENT', startDate: null });
  assert.equal(game.day, '—');
  assert.equal(game.meta, '');
  assert.equal(game.format, 'Evento');
  assert.equal(game.spots, '');
});
