import test from 'node:test';
import assert from 'node:assert/strict';
import { initRanking } from '../src/components/ranking.js';

function element() {
  return {
    innerHTML: '', hidden: false, value: '', href: 'https://opencourthub.com/', attributes: {}, listeners: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(name, callback) { this.listeners[name] = callback; },
  };
}
const result = (data = [], extra = {}) => ({ data, live: true, mode: 'ACTIVE_SEASON', seasonName: 'Outono', ...extra });
function setup(overrides = {}) {
  return {
    card: element(), select: element(), control: { ...element(), hidden: true }, link: element(),
    getScopes: async () => [{ type: 'CLUB', id: 'community', name: 'Tiebreakers' }, { type: 'GROUP', id: 'saturday', name: 'Sábado' }],
    getRanking: async () => result(), isEnglish: false, ...overrides,
  };
}
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
};

test('discovers public groups and switches ranking, season and app link together', async () => {
  const requested = [];
  const ui = setup({ getRanking: async (id) => {
    requested.push(id);
    return result([['01', id ? 'Group player' : 'Community player', '98']], { seasonName: id ? 'Inverno' : 'Outono', appUrl: `https://opencourthub.com/rankings${id ? '?group=' + id : ''}` });
  } });
  await initRanking(ui);
  assert.equal(ui.control.hidden, false);
  assert.match(ui.select.innerHTML, /value="saturday"/);
  assert.match(ui.card.innerHTML, /Community player/);
  ui.select.value = 'saturday';
  await ui.select.listeners.change();
  assert.deepEqual(requested, [null, 'saturday']);
  assert.match(ui.card.innerHTML, /Group player/);
  assert.match(ui.card.innerHTML, /Inverno/);
  assert.equal(ui.link.href, 'https://opencourthub.com/rankings?group=saturday');
  ui.select.value = '';
  await ui.select.listeners.change();
  assert.equal(requested.at(-1), null);
  assert.match(ui.card.innerHTML, /Community player/);
});

test('renders empty group and localizes labels without showing stale community data', async () => {
  const ui = setup({ isEnglish: true });
  await initRanking(ui);
  assert.match(ui.card.innerHTML, /No ranked players/);
  assert.match(ui.card.innerHTML, /Points/);
  ui.select.value = 'saturday';
  await ui.select.listeners.change();
  assert.equal(ui.link.hidden, true);
  assert.equal(ui.card.attributes['aria-busy'], 'false');
});

test('older responses cannot overwrite the latest selected group', async () => {
  const first = deferred();
  const second = deferred();
  const ui = setup({ getRanking: (id) => id === 'first' ? first.promise : id === 'second' ? second.promise : Promise.resolve(result()) });
  await initRanking(ui);
  ui.select.value = 'first';
  const oldRequest = ui.select.listeners.change();
  ui.select.value = 'second';
  const newRequest = ui.select.listeners.change();
  second.resolve(result([['01', 'Latest player', '100']], { appUrl: 'https://opencourthub.com/second' }));
  await newRequest;
  first.resolve(result([['01', 'Old player', '90']], { appUrl: 'https://opencourthub.com/first' }));
  await oldRequest;
  assert.match(ui.card.innerHTML, /Latest player/);
  assert.doesNotMatch(ui.card.innerHTML, /Old player/);
  assert.equal(ui.link.href, 'https://opencourthub.com/second');
});

test('group discovery failure still displays the community ranking', async () => {
  const ui = setup({ getScopes: async () => { throw Error('unavailable'); }, getRanking: async () => result([['01', 'Community player', '98']]) });
  await initRanking(ui);
  assert.match(ui.card.innerHTML, /Community player/);
  assert.match(ui.control.textContent, /temporariamente indisponíveis/);
});

test('failed selected ranking clears the prior data and link', async () => {
  const ui = setup({ getRanking: async (id) => {
    if (id) throw Error('unavailable');
    return result([['01', 'Community player', '98']]);
  } });
  await initRanking(ui);
  ui.select.value = 'saturday';
  await ui.select.listeners.change();
  assert.match(ui.card.innerHTML, /temporariamente indisponível/);
  assert.doesNotMatch(ui.card.innerHTML, /Community player/);
  assert.equal(ui.link.hidden, true);
  assert.equal(ui.card.attributes['aria-busy'], 'false');
});

test('escapes names, season labels and scope options supplied by the API', async () => {
  const ui = setup({
    getScopes: async () => [{ type: 'GROUP', id: 'id"test', name: '<img src=x>' }],
    getRanking: async () => result([['01', '<script>alert(1)</script>', '98']], { seasonName: '<b>Season</b>' }),
  });
  await initRanking(ui);
  assert.doesNotMatch(ui.card.innerHTML, /<script>|<b>Season/);
  assert.match(ui.card.innerHTML, /&lt;script&gt;/);
  assert.match(ui.select.innerHTML, /id&quot;test/);
  assert.match(ui.select.innerHTML, /&lt;img/);
});
