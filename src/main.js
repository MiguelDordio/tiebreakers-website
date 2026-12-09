import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './styles.css';
import { getCommunity, getCompetitions, getLeaderboard, getLeaderboardScopes } from './api/opencourthub.js';
import { initRanking } from './components/ranking.js';
import { httpsUrl, renderContacts } from './components/contacts.js';

const isEnglish = location.pathname.startsWith('/en');
document.documentElement.lang = isEnglish ? 'en' : 'pt-PT';
if (isEnglish) {
  const title = 'Tiebreakers — Social padel & King of the Court MIXs';
  const description = 'A social padel community with individual King of the Court MIXs and changing partners. Discover upcoming games, rankings and Tiebreakers rules.';
  document.title = title;
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('link[rel="canonical"]').href = 'https://tiebreakers.pt/en/';
  document.querySelector('meta[property="og:title"]').content = title;
  document.querySelector('meta[property="og:description"]').content = description;
  document.querySelector('meta[property="og:url"]').content = 'https://tiebreakers.pt/en/';
}
const copy = isEnglish ? {
  nav: ['The community', 'Games', 'Ranking', 'How it works', 'Rules'], eyebrow: 'Social padel community', title: 'Rise and fall.\nPlay better.', intro: 'Tiebreakers is a social King of the Court community: individual MIXs, balanced pairings and a new challenge every round.', primary: 'Join the community', secondary: 'See upcoming games', communityTitle: 'Padel is better\ntogether.', communityBody: 'Tiebreakers brings the right people to the same court. The format is individual: pairs change, players move up and down, and every round gives you a fresh chance to climb.', stats: [['01', 'Individual King of the Court MIXs'], ['02', 'Pairings shaped by level'], ['03', 'A community that shows up']], gamesEyebrow: 'Next up', gamesTitle: 'Put yourself\nin the mix.', gamesBody: 'Open games, real players and a spot waiting for you.', rankingEyebrow: 'The leaderboard', rankingTitle: 'Play for the\nfun of it.', rankingBody: 'Keep an eye on the movers, the regulars and the names you will see again on court.', rankingLink: 'Open full ranking', howEyebrow: 'Simple by design', howTitle: 'Less organising.\nMore playing.', steps: [['01', 'Choose your level', 'Tell us how you play. We will help you find a game that feels right.'], ['02', 'Find your game', 'See what is happening next and reserve your place in OpenCourtHub.'], ['03', 'Show up and play', 'The rest happens on court. New faces, close points, one more game.']], ctaTitle: 'Your next game\nis closer than you think.', cta: 'Open OpenCourtHub', footer: 'Tiebreakers is a social padel community. Built for the next game.', language: 'PT'
} : {
  nav: ['A comunidade', 'Jogos', 'Ranking', 'Como funciona', 'Regras'],
  eyebrow: 'Comunidade social de padel',
  title: 'Sobe e desce.\nQuebra de\nduplas.',
  intro: 'A Tiebreakers é uma comunidade social de padel com MIXs individuais de sobe e desce quebra de duplas, emparelhamentos equilibrados e um novo desafio em cada ronda.',
  primary: 'Entrar na comunidade', secondary: 'Ver próximos jogos',
  communityTitle: 'Padel joga-se\nmelhor em conjunto.',
  communityBody: 'A Tiebreakers junta as pessoas certas no mesmo campo. O formato é individual: as duplas mudam, os jogadores sobem e descem e cada ronda traz uma nova oportunidade para subir.',
  stats: [['01', 'MIXs individuais de sobe e desce quebra de duplas'], ['02', 'Emparelhamentos por nível'], ['03', 'Uma comunidade que aparece']],
  gamesEyebrow: 'A seguir', gamesTitle: 'Entra\nno mix.', gamesBody: 'Jogos abertos, jogadores reais e um lugar à tua espera.',
  rankingEyebrow: 'O ranking', rankingTitle: 'Joga pelo\nprazer de jogar.', rankingBody: 'Vê quem está a subir, quem está sempre presente e os nomes que vais voltar a encontrar em campo.', rankingLink: 'Abrir ranking completo',
  howEyebrow: 'Simples por design', howTitle: 'Menos organização.\nMais jogo.',
  steps: [['01', 'Escolhe o teu nível', 'Diz-nos como jogas. Ajudamos-te a encontrar um jogo à tua medida.'], ['02', 'Encontra o teu jogo', 'Vê o que acontece a seguir e reserva o teu lugar no OpenCourtHub.'], ['03', 'Aparece e joga', 'O resto acontece no campo. Pessoas novas, pontos disputados, mais um jogo.']],
  ctaTitle: 'O teu próximo jogo\nestá mais perto do que pensas.', cta: 'Abrir OpenCourtHub', footer: 'Tiebreakers é uma comunidade social de padel. Feita para o próximo jogo.', language: 'EN'
};

const rulesCopy = isEnglish ? {
  eyebrow: 'The Tiebreakers playbook',
  title: 'Know the game.\nEnjoy the mix.',
  intro: 'Our King of the Court MIXs work because everyone knows what happens next — from the whistle to the final ranking.',
  items: [
    ['01', 'Whistle & match end', 'The whistle decides the finish. A two-game lead ends the match immediately; a one-game lead means finishing the game. Ties are settled with a golden point.', 'Good faith matters: stop a live ball when the rule says the match ends, and never delay the next game to protect a score.'],
    ['02', 'Pairings', 'The first-round draw uses each player’s app level to create balanced matches. New players start on the penultimate or last court, depending on the field.', 'Once a month, the draw is random to encourage connection and individual improvement.'],
    ['03', 'MIX ranking', 'Standings are decided in order: matches won; win-loss difference; games won-lost difference; games won; head-to-head wins; head-to-head game difference; then a draw.', 'The first criterion that separates players decides the position.'],
    ['04', 'Season points', 'Each match win is worth 10 points, each game won is worth 1 point, and every positive game difference adds 1 point per game. A late arrival is penalised 10 points.', 'The system rewards quality and consistency.'],
    ['05', 'Results', 'At least one player should record the result in OpenCourtHub after confirming it with the others. Divergent submissions alert the organisers.', 'The app is free and optional, but it keeps the MIX moving.'],
    ['06', 'Arrivals & absences', 'Arrive 10 minutes early. Late players lose voucher eligibility and 10 season points. Cancellations inside 24 hours and no-shows carry escalating penalties.', 'Exceptions and confirmed substitutes are reviewed by the organisers.']
  ]
} : {
  eyebrow: 'O playbook Tiebreakers',
  title: 'Conhece o jogo.\nAproveita o mix.',
  intro: 'Os nossos MIXs de sobe e desce quebra de duplas funcionam porque todos sabem o que acontece a seguir — do apito à classificação final.',
  items: [
    ['01', 'Apito e fim das partidas', 'O apito define o final. Com diferença de dois ou mais jogos, termina imediatamente; com diferença de um jogo, termina-se esse jogo. Os empates resolvem-se com ponto de ouro.', 'Joga de boa-fé: interrompe a bola em curso quando a regra indica fim imediato e não atrases o jogo seguinte para proteger um resultado.'],
    ['02', 'Emparelhamentos', 'O sorteio da primeira ronda usa o nível de cada jogador na app para criar partidas equilibradas. Jogadores novos começam no penúltimo ou último campo, conforme o nível dos inscritos.', 'Uma vez por mês, o sorteio é aleatório para promover o convívio e a evolução individual.'],
    ['03', 'Classificação do MIX', 'A ordem é: partidas ganhas; diferença entre ganhas e perdidas; diferença entre jogos ganhos e perdidos; jogos ganhos; vitórias no confronto direto; diferença de jogos no confronto direto; depois, sorteio.', 'O primeiro critério que separar os jogadores define a posição.'],
    ['04', 'Pontuação da temporada', 'Cada vitória vale 10 pontos, cada jogo ganho vale 1 ponto e cada jogo de saldo positivo acrescenta 1 ponto. Um atraso penaliza 10 pontos.', 'Um sistema simples que valoriza qualidade e regularidade.'],
    ['05', 'Registo de resultados', 'No final, pelo menos um jogador deve registar o resultado na OpenCourtHub depois de o confirmar com os restantes. Resultados divergentes alertam a organização.', 'A app é gratuita e opcional, mas ajuda a manter o MIX em movimento.'],
    ['06', 'Chegadas e faltas', 'Chega 10 minutos antes. Quem chega atrasado perde o direito a voucher e 10 pontos na temporada. Desistências nas últimas 24 horas e faltas sem aviso têm penalizações progressivas.', 'Situações excecionais e substitutos confirmados são avaliados pela organização.']
  ]
};

const partnersCopy = isEnglish ? { label: 'The community network', title: 'Four clubs.\nOne more game.', body: 'Tiebreakers brings players together across the clubs that make our community possible.', soon: 'Partner club' } : { label: 'A rede da comunidade', title: 'Quatro clubes.\nMais um jogo.', body: 'A Tiebreakers junta jogadores nos clubes que tornam esta comunidade possível.', soon: 'Clube parceiro' };

const OCH_URL = 'https://opencourthub.com';
const brandLogo = '<img class="community-logo" src="/community-logo.png" alt="" width="64" height="64">';
const multiline = (value) => value.replaceAll('\n', '<br>');
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const icon = (name) => ({ arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>', bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 2-8 12h6l-1 8 8-12h-6z"/></svg>', court: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M12 4v16M3 12h18"/></svg>' }[name]);

document.querySelector('#app').innerHTML = `
  <header class="header shell" id="top">
    <a class="wordmark" href="#top" aria-label="Tiebreakers home">${brandLogo}<span>TIEBREAKERS<small>PADEL COMMUNITY</small></span></a>
    <nav class="nav" aria-label="Main navigation">${copy.nav.map((item, i) => `<a href="#${['community','games','ranking','how','rules'][i]}">${item}</a>`).join('')}</nav>
    <div class="header-actions"><a class="lang" href="${isEnglish ? '/' : '/en/'}">${copy.language}</a><a class="button button--small" href="${OCH_URL}" target="_blank" rel="noopener">${copy.primary}</a><button class="menu-toggle" aria-label="Menu" aria-expanded="false"><span></span><span></span></button></div>
  </header>
  <main>
    <section class="hero shell"><div class="hero-copy"><p class="eyebrow">${copy.eyebrow} <span>✦</span></p><h1>${multiline(copy.title)}</h1><p class="hero-intro">${copy.intro}</p></div><div class="hero-art" aria-label="Abstract padel court illustration"><div class="court court--back"></div><div class="court court--front"></div><div class="ball ball--one"></div><div class="ball ball--two"></div><div class="stamp">PLAY<br><b>MORE</b><br>TOGETHER</div><div class="hero-note">TIEBREAKERS<br><span>EST. 2024 · LISBOA</span></div></div></section>
    <section class="section community shell" id="community"><div class="section-label">01 / ${copy.nav[0]}</div><div class="community-grid"><div><h2>${multiline(copy.communityTitle)}</h2><p class="large-copy">${copy.communityBody}</p><a class="text-link" href="#how">${copy.howTitle.split('\n')[0]} ${icon('arrow')}</a></div><div class="stats">${copy.stats.map(([num, text]) => `<div class="stat"><strong>${num}</strong><span>${text}</span></div>`).join('')}</div></div></section>
    <section class="section games-section" id="games"><div class="shell"><div class="section-header"><div><div class="section-label">02 / ${copy.gamesEyebrow}</div><h2>${multiline(copy.gamesTitle)}</h2></div><p>${copy.gamesBody}</p></div><div class="games-grid" id="games-grid"><div class="state-panel">Loading OpenCourtHub…</div></div><div class="section-footer"><span>Powered by OpenCourtHub</span><a class="text-link" href="${OCH_URL}" target="_blank" rel="noopener">${copy.secondary} ${icon('arrow')}</a></div></div></section>
    <section class="section ranking-section" id="ranking"><div class="shell ranking-grid"><div><div class="section-label">03 / ${copy.rankingEyebrow}</div><h2>${multiline(copy.rankingTitle)}</h2><p class="large-copy">${copy.rankingBody}</p><div class="ranking-scope" id="ranking-scope-control" hidden><label for="ranking-scope">${isEnglish ? 'Choose leaderboard' : 'Escolher ranking'}</label><span><select id="ranking-scope"></select></span></div><a class="button button--light" id="ranking-link" href="${OCH_URL}" target="_blank" rel="noopener">${copy.rankingLink}</a></div><div class="ranking-card" id="ranking-card" aria-live="polite" aria-busy="true"><div class="state-panel">${isEnglish ? 'Loading leaderboard…' : 'A carregar ranking…'}</div></div></div></section>
    <section class="section how-section" id="how"><div class="shell"><div class="section-header"><div><div class="section-label">04 / ${copy.howEyebrow}</div><h2>${multiline(copy.howTitle)}</h2></div></div><div class="steps">${copy.steps.map(([num,title,body]) => `<article class="step"><span class="step-num">${num}</span><span class="step-icon">${icon(num === '02' ? 'court' : 'bolt')}</span><h3>${title}</h3><p>${body}</p></article>`).join('')}</div></div></section>
    <section class="section rules-section" id="rules"><div class="shell"><div class="rules-intro"><div><div class="section-label">05 / ${rulesCopy.eyebrow}</div><h2>${multiline(rulesCopy.title)}</h2></div><p>${rulesCopy.intro}</p></div><div class="rules-grid">${rulesCopy.items.map(([num,title,body,note]) => `<details class="rule-card" ${num === '01' ? 'open' : ''}><summary><span class="rule-num">${num}</span><span><strong>${title}</strong><small>${body}</small></span><span class="rule-plus">+</span></summary><div class="rule-detail"><p>${note}</p></div></details>`).join('')}</div></div></section>
    <section class="section partners-section"><div class="shell"><div class="section-header"><div><div class="section-label">${partnersCopy.label}</div><h2>${multiline(partnersCopy.title)}</h2></div><p>${partnersCopy.body}</p></div><div class="partners-grid"><article class="partner-card"><span class="partner-initials">MP</span><strong>Masters Premium Padel</strong><small>OpenCourtHub</small></article><article class="partner-card"><span class="partner-initials">GI</span><strong>Grand Indoor Padel</strong><small>OpenCourtHub</small></article><article class="partner-card partner-card--pending"><span class="partner-initials">OP</span><strong>One Padel Club</strong><small>${partnersCopy.soon}</small></article><article class="partner-card partner-card--pending"><span class="partner-initials">DP</span><strong>Dream Padel Center</strong><small>${partnersCopy.soon}</small></article></div></div></section>
    <section class="section contacts-section" id="contacts" hidden><div class="shell"><div class="section-header"><div><div class="section-label">${isEnglish ? 'Keep in touch' : 'Estamos por aqui'}</div><h2>${isEnglish ? 'Off court.<br>Still connected.' : 'Fora do campo.<br>Sempre ligados.'}</h2></div><p>${isEnglish ? 'Follow the community, join the conversation or talk to the organisers before your next MIX.' : 'Segue a comunidade, entra na conversa ou fala com a organização antes do teu próximo MIX.'}</p></div><div class="contacts-grid" id="contacts-grid"></div></div></section>
    <section class="cta shell"><div class="cta-mark">✦</div><div><div class="section-label">TIEBREAKERS / OPEN COURT</div><h2>${multiline(copy.ctaTitle)}</h2></div><a class="button button--dark" href="${OCH_URL}" target="_blank" rel="noopener">${copy.cta} ${icon('arrow')}</a></section>
  </main>
  <footer class="footer"><div class="shell footer-grid"><a class="wordmark" href="#top">${brandLogo}<span>TIEBREAKERS<small>PADEL COMMUNITY</small></span></a><p>${copy.footer}</p><div class="footer-links"><a href="${OCH_URL}" target="_blank" rel="noopener">OpenCourtHub</a><div class="footer-contacts" id="footer-contacts" hidden></div></div></div><div class="shell footer-bottom"><span>© ${new Date().getFullYear()} Tiebreakers</span><span>Made for the next game <b>✦</b></span></div></footer>
`;

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') === 'true'; menu.setAttribute('aria-expanded', String(!open)); nav.classList.toggle('nav--open', !open); });
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('nav--open'); }));

const locale = isEnglish ? 'en-GB' : 'pt-PT';
const gamesGrid = document.querySelector('#games-grid');

async function loadCommunity() {
  try {
    const community = await getCommunity();
    if (!community) return;
    renderContacts({
      community,
      section: document.querySelector('#contacts'),
      grid: document.querySelector('#contacts-grid'),
      footer: document.querySelector('#footer-contacts'),
      isEnglish,
    });
    const join = httpsUrl(community.actions?.find((action) => action.type === 'JOIN_CLUB')?.url) || httpsUrl(community.appUrl);
    if (join) document.querySelectorAll('.header-actions .button, .cta .button').forEach((link) => { link.href = join; });
    if (!community?.logoUrl) return;
    const url = new URL(community.logoUrl);
    if (url.protocol !== 'https:') return;
    // Keep the bundled branding until the API's logo has loaded successfully.
    const image = new Image();
    image.src = url.href;
    await image.decode();
    document.querySelectorAll('.community-logo').forEach((logo) => {
      logo.onerror = () => { logo.onerror = null; logo.src = '/community-logo.png'; };
      logo.src = url.href;
    });
    document.querySelector('link[rel="icon"]').href = url.href;
    document.querySelector('link[rel="apple-touch-icon"]').href = url.href;
  } catch {
    // Static icons and the uploaded logo remain available without API access.
  }
}

function renderGames({ data, live }) {
  gamesGrid.innerHTML = `${data.map((game) => `<a class="game-card game-card--${game.tone}" href="${escape(httpsUrl(game.appUrl) || OCH_URL)}" target="_blank" rel="noopener"><div class="game-date"><strong>${escape(game.day)}</strong><span>${escape(game.month)}</span></div><div class="game-info"><span class="game-tag">${live ? escape(game.format || 'OPENCOURTHUB') : 'PREVIEW'}</span><h3>${escape(game.title)}</h3><p>${escape(game.meta)}</p></div><span class="game-spots">${escape(game.spots)} ${icon('arrow')}</span></a>`).join('') || `<div class="state-panel">${isEnglish ? 'No upcoming games yet.' : 'Ainda não há jogos próximos.'}</div>`}`;
}

Promise.all([
  loadCommunity(),
  getCompetitions(locale).then(renderGames).catch(() => { gamesGrid.innerHTML = `<div class="state-panel">${isEnglish ? 'OpenCourtHub games are temporarily unavailable.' : 'Os jogos OpenCourtHub estão temporariamente indisponíveis.'}</div>`; }),
  initRanking({
    card: document.querySelector('#ranking-card'),
    select: document.querySelector('#ranking-scope'),
    control: document.querySelector('#ranking-scope-control'),
    link: document.querySelector('#ranking-link'),
    getScopes: getLeaderboardScopes,
    getRanking: getLeaderboard,
    isEnglish,
  }),
]);
