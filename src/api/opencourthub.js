const env = import.meta.env ?? {};
const baseUrl = env.VITE_OCH_PUBLIC_API_BASE || 'https://opencourthub.com/api/public/v1';
const productionKey = env.VITE_OCH_PROD_PUBLISHABLE_KEY || env.VITE_OCH_PUBLISHABLE_KEY || '';
const developmentKey = env.VITE_OCH_DEV_PUBLISHABLE_KEY || env.VITE_OCH_PUBLISHABLE_KEY || '';
const isProductionHost = ['tiebreakers.pt', 'www.tiebreakers.pt'].includes(location.hostname);
const publishableKey = isProductionHost ? productionKey : developmentKey;
const useLiveApi = env.VITE_OCH_USE_LIVE_API === 'true';

const fallbackGames = [
  { day: '12', month: 'DEZ', title: 'Friday Social Mix', meta: 'Nível aberto · 18:30', spots: '2 lugares', tone: 'lime', appUrl: 'https://opencourthub.com' },
  { day: '14', month: 'DEZ', title: 'Sunday Funday', meta: 'Intermédio · 10:00', spots: '4 lugares', tone: 'orange', appUrl: 'https://opencourthub.com' },
  { day: '18', month: 'DEZ', title: 'After Work Rally', meta: 'Nível aberto · 19:30', spots: '1 lugar', tone: 'blue', appUrl: 'https://opencourthub.com' }
];
const fallbackRanking = [['01', 'Rita Monteiro', '1 840'], ['02', 'Miguel Santos', '1 795'], ['03', 'João Ferreira', '1 710'], ['04', 'Marta Costa', '1 680'], ['05', 'Pedro Sousa', '1 625']];

const configured = useLiveApi && publishableKey.startsWith('och_pk_');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(path) {
  const response = await fetch(`${baseUrl}${path}`, { headers: { 'X-Api-Key': publishableKey } });
  if (!response.ok) throw new Error(`opencourthub_${response.status}`);
  return response.json();
}

function normalizeCompetition(event, locale) {
  const date = new Date(event.startDate);
  const validDate = !Number.isNaN(date.getTime());
  const number = (value) => value == null ? '—' : value;
  return {
    day: validDate ? new Intl.DateTimeFormat(locale, { day: '2-digit' }).format(date) : '—',
    month: validDate ? new Intl.DateTimeFormat(locale, { month: 'short' }).format(date).replace('.', '').toUpperCase() : '',
    title: event.name || (locale === 'pt-PT' ? 'Jogo aberto' : 'Open game'),
    meta: [event.level || event.divisionName, validDate ? new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date) : ''].filter(Boolean).join(' · '),
    spots: event.maxPlayers == null ? '' : `${number(event.playerCount)} / ${number(event.maxPlayers)}`,
    tone: 'lime',
    appUrl: event.appUrl || 'https://opencourthub.com'
  };
}

function normalizeRanking(entry) {
  const name = entry.playerName || entry.name || 'Player';
  return [String(entry.rank).padStart(2, '0'), name, new Intl.NumberFormat('pt-PT').format(entry.points ?? 0)];
}

export async function getCompetitions(locale = 'pt-PT') {
  if (!configured) { await sleep(120); return { data: fallbackGames, live: false }; }
  const data = await request('/competitions?when=UPCOMING&page=0&size=6');
  const events = data.content ?? data;
  return { data: events.map((event) => normalizeCompetition(event, locale)), live: true };
}

export async function getLeaderboardScopes() {
  if (!configured) return [];
  return request('/leaderboard/scopes');
}

export async function getCommunity() {
  if (!configured) return null;
  return request('/community');
}

export async function getLeaderboard(groupId = null) {
  if (!configured) { await sleep(120); return { data: fallbackRanking, live: false }; }
  const group = groupId ? `&group=${encodeURIComponent(groupId)}` : '';
  const data = await request(`/leaderboard?limit=10${group}`);
  const entries = data.entries ?? data.content ?? data;
  return {
    data: entries.map(normalizeRanking),
    live: true,
    mode: data.mode,
    seasonName: data.seasonName,
    appUrl: data.appUrl,
  };
}
