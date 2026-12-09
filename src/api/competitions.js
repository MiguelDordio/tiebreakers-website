export function normalizeCompetition(event, locale = 'pt-PT') {
  const date = new Date(event.startDate);
  const validDate = Boolean(event.startDate) && !Number.isNaN(date.getTime());
  const portuguese = locale === 'pt-PT';
  const translate = (value) => portuguese && typeof value === 'string'
    ? value.replace(/king of the court/gi, 'sobe e desce quebra de duplas')
    : value;
  const format = event.competitionFormat || ({ EVENT: portuguese ? 'Evento' : 'Event', LEAGUE: portuguese ? 'Liga' : 'League' })[event.kind];
  return {
    day: validDate ? new Intl.DateTimeFormat(locale, { day: '2-digit' }).format(date) : '—',
    month: validDate ? new Intl.DateTimeFormat(locale, { month: 'short' }).format(date).replace('.', '').toUpperCase() : '',
    title: translate(event.name) || (portuguese ? 'Jogo aberto' : 'Open game'),
    format: ({ EVENT: portuguese ? 'Evento' : 'Event', LEAGUE: portuguese ? 'Liga' : 'League', GAME: portuguese ? 'Jogo' : 'Game' })[format] || format,
    meta: [event.groupName, event.level || event.divisionName, event.location,
      validDate ? new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date) : '',
    ].filter(Boolean).map(translate).join(' · '),
    spots: event.maxPlayers == null ? '' : `${event.playerCount ?? '—'} / ${event.maxPlayers}`,
    tone: 'lime',
    appUrl: event.appUrl || 'https://opencourthub.com',
  };
}
