import test from 'node:test';
import assert from 'node:assert/strict';
import { communityContacts, renderContacts } from '../src/components/contacts.js';

test('maps API contacts to usable profile, mail, call and distinct WhatsApp destinations', () => {
  const links = communityContacts({ contacts: {
    instagramUrl: 'https://www.instagram.com/test_club/', email: 'club@example.com',
    phone: '+351 900 000 000', whatsapp: '+351 900 000 000',
    whatsappCommunityUrl: 'https://chat.whatsapp.com/test', facebookUrl: null,
  } });
  assert.equal(links.length, 5);
  assert.equal(links.find((link) => link.kind === 'instagram').value, '@test_club');
  assert.equal(links.find((link) => link.kind === 'email').href, 'mailto:club@example.com');
  assert.equal(links.find((link) => link.kind === 'phone').href, 'tel:+351900000000');
  assert.equal(links.find((link) => link.kind === 'whatsapp').href, 'https://wa.me/351900000000');
  assert.equal(links.find((link) => link.kind === 'community').href, 'https://chat.whatsapp.com/test');
});

test('missing or unsafe contacts are omitted and WhatsApp actions are supported', () => {
  assert.deepEqual(communityContacts(null), []);
  assert.deepEqual(communityContacts({ contacts: { instagramUrl: 'javascript:alert(1)', email: 'bad\n@example.com', phone: '123', facebookUrl: 'http://example.com' } }), []);
  const links = communityContacts({ actions: [{ type: 'WHATSAPP_COMMUNITY', url: 'https://chat.whatsapp.com/invite' }] }, true);
  assert.equal(links[0].label, 'WhatsApp community');
  assert.equal(links[0].href, 'https://chat.whatsapp.com/invite');
});

test('renders accessible escaped links and hides an empty contact section', () => {
  const section = {}, grid = {}, footer = {};
  renderContacts({ community: null, section, grid, footer });
  assert.equal(section.hidden, true);
  assert.equal(footer.hidden, true);
  renderContacts({ community: { contacts: { instagramUrl: 'https://instagram.com/test/?a=1&b=2' } }, section, grid, footer });
  assert.equal(section.hidden, false);
  assert.match(grid.innerHTML, /a=1&amp;b=2/);
  assert.match(footer.innerHTML, /aria-label="Instagram"/);
  assert.match(grid.innerHTML, /rel="noopener noreferrer"/);
});
