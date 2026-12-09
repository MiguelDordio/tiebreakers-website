const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function httpsUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

const shapes = {
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7"/>',
  email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  phone: '<path d="m7 3 3 5-3 2c1 3 3 5 6 6l2-3 5 3c0 3-2 5-5 5C8 20 3 15 3 8c0-3 1-5 4-5Z"/>',
  whatsapp: '<path d="M4 17a9 9 0 1 1 4 3l-5 1Z"/><path d="m8 7 2 3-1 1c1 2 2 3 4 3l1-1 3 2c-1 2-3 2-5 1-3-1-5-4-5-6 0-1 0-2 1-3Z"/>',
  community: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5"/>',
  facebook: '<path d="M14 21v-8h3l1-4h-4V7c0-1 1-2 2-2h2V2h-3c-3 0-5 2-5 5v2H7v4h3v8"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${shapes[name]}</svg>`;

export function communityContacts(community, isEnglish = false) {
  const contacts = community?.contacts ?? {};
  const actions = Object.fromEntries((community?.actions ?? []).map(({ type, url }) => [type, url]));
  const links = [];
  const add = (kind, label, value, href) => { if (href) links.push({ kind, label, value, href }); };
  const instagram = httpsUrl(contacts.instagramUrl);
  const handle = instagram ? new URL(instagram).pathname.split('/').filter(Boolean)[0] : null;
  add('instagram', 'Instagram', handle ? `@${handle}` : 'Instagram', instagram);

  const email = typeof contacts.email === 'string' ? contacts.email.trim() : '';
  if (/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email)) {
    add('email', 'Email', email, `mailto:${encodeURIComponent(email).replace('%40', '@')}`);
  }
  const phone = typeof contacts.phone === 'string' ? contacts.phone.trim() : '';
  const phoneNumber = phone.replace(/[^\d+]/g, '');
  if (/^\+?\d{7,15}$/.test(phoneNumber)) add('phone', isEnglish ? 'Phone' : 'Telefone', phone, `tel:${phoneNumber}`);

  const whatsapp = String(contacts.whatsapp ?? '').replace(/\D/g, '');
  const whatsappUrl = /^\d{7,15}$/.test(whatsapp) ? `https://wa.me/${whatsapp}` : httpsUrl(actions.OPEN_WHATSAPP);
  add('whatsapp', 'WhatsApp', isEnglish ? 'Talk to the organisers' : 'Fala com a organização', whatsappUrl);
  add('community', isEnglish ? 'WhatsApp community' : 'Comunidade WhatsApp', isEnglish ? 'Join the conversation' : 'Entra na conversa', httpsUrl(contacts.whatsappCommunityUrl) || httpsUrl(actions.WHATSAPP_COMMUNITY));
  add('facebook', 'Facebook', isEnglish ? 'Follow the community' : 'Segue a comunidade', httpsUrl(contacts.facebookUrl));
  return links;
}

export function renderContacts({ community, section, grid, footer, isEnglish }) {
  const links = communityContacts(community, isEnglish);
  section.hidden = !links.length;
  footer.hidden = !links.length;
  const attributes = ({ href }) => `href="${escape(href)}"${href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}`;
  grid.innerHTML = links.map((link) => `<a class="contact-card" ${attributes(link)}><span class="contact-icon">${icon(link.kind)}</span><span class="contact-label">${escape(link.label)}</span><strong>${escape(link.value)}</strong></a>`).join('');
  footer.innerHTML = links.map((link) => `<a class="footer-contact" ${attributes(link)} aria-label="${escape(link.label)}" title="${escape(link.label)}">${icon(link.kind)}<span>${escape(link.label)}</span></a>`).join('');
}
