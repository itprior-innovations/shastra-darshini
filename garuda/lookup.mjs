export function normalize(input) {
  return String(input || '').normalize('NFKC').toLowerCase()
    .replace(/[\u200b\u200c\u200d\ufeff]/gu, '').trim().replace(/^[¿¡]+|[?!.।]+$/gu, '').trim().replace(/\s+/gu, ' ');
}
export function makeLookup(corpus) {
  const lookup = new Map();
  for (const row of corpus.answers) {
    if (!row.refs.length || !row.refs.every(id => corpus.passages[id]?.quote && corpus.sources[corpus.passages[id]?.source]?.scope === 'main')) throw new Error(`Uncited answer: ${row.id}`);
    for (const alias of [row.question, ...row.aliases]) {
      const key = normalize(alias);
      if (!key || (lookup.has(key) && lookup.get(key).id !== row.id)) throw new Error(`Ambiguous question: ${key}`);
      lookup.set(key, row);
    }
  }
  return input => {
    const raw = typeof input === 'string' ? input.trim() : '';
    if (!raw || raw.length > 280) return null;
    const row = lookup.get(normalize(raw));
    if (!row) return null;
    return {...row, passages: row.refs.map(id => {
      const p = corpus.passages[id];
      return {...p, ...{id, source: corpus.sources[p.source]}};
    })};
  };
}
