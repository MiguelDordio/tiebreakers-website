const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export async function initRanking({ card, select, control, link, getScopes, getRanking, isEnglish }) {
  const copy = isEnglish ? {
    community: 'Community', loading: 'Loading leaderboard…', points: 'Points',
    season: 'Current season', ranking: 'Leaderboard', preview: 'Preview',
    empty: 'No ranked players in this leaderboard yet.',
    unavailable: 'The ranking is temporarily unavailable.',
    scopesUnavailable: 'Group rankings are temporarily unavailable. Showing the community ranking.',
  } : {
    community: 'Comunidade', loading: 'A carregar ranking…', points: 'Pontos',
    season: 'Temporada em curso', ranking: 'Classificação', preview: 'Pré-visualização',
    empty: 'Este ranking ainda não tem jogadores classificados.',
    unavailable: 'O ranking está temporariamente indisponível.',
    scopesUnavailable: 'Os rankings dos grupos estão temporariamente indisponíveis. A mostrar o ranking da comunidade.',
  };
  const defaultLink = link.href;
  let version = 0;

  async function showRanking(groupId = null) {
    const requestVersion = ++version;
    card.setAttribute('aria-busy', 'true');
    card.innerHTML = `<div class="state-panel">${copy.loading}</div>`;
    link.href = defaultLink;
    link.hidden = true;
    try {
      const result = await getRanking(groupId);
      if (requestVersion !== version) return;
      const period = !result.live ? copy.preview : result.seasonName || (result.mode === 'ACTIVE_SEASON' ? copy.season : copy.ranking);
      const heading = `<div class="ranking-card-head"><span>${escape(period)}</span><span>${copy.points}</span></div>`;
      card.innerHTML = heading + (result.data.length ? result.data.map(([rank, name, points], i) => `
        <div class="rank-row ${i === 0 ? 'rank-row--top' : ''}">
          <strong>${escape(rank)}</strong>
          <span class="avatar" aria-hidden="true">${escape(name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join(''))}</span>
          <span class="rank-name">${escape(name)}</span><b>${escape(points)}</b>
        </div>`).join('') : `<div class="state-panel">${copy.empty}</div>`);
      // Only offer the selected ranking's link once that response has arrived.
      const destination = result.appUrl || (!groupId ? defaultLink : null);
      if (destination) {
        const url = new URL(destination, defaultLink);
        if (url.protocol === 'https:') {
          link.href = url.href;
          link.hidden = false;
        }
      }
    } catch {
      if (requestVersion === version) card.innerHTML = `<div class="state-panel">${copy.unavailable}</div>`;
    } finally {
      if (requestVersion === version) card.setAttribute('aria-busy', 'false');
    }
  }

  select.addEventListener('change', () => showRanking(select.value || null));
  // Community standings still load if discovering the group choices fails.
  const rankingRequest = showRanking();
  try {
    const scopes = await getScopes();
    const publicScopes = Array.isArray(scopes) ? scopes : [];
    const groups = publicScopes.filter((scope) => scope.type === 'GROUP' && scope.id != null);
    if (groups.length) {
      const community = publicScopes.find((scope) => scope.type === 'CLUB');
      const options = [{ id: '', name: community ? `${copy.community} · ${community.name}` : copy.community }, ...groups];
      select.innerHTML = options.map((scope) => `<option value="${escape(scope.id)}">${escape(scope.name)}</option>`).join('');
      control.hidden = false;
    }
  } catch {
    control.hidden = false;
    control.textContent = copy.scopesUnavailable;
  }
  await rankingRequest;
}
