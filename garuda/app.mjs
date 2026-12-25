const $ = id => document.getElementById(id);
function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function sourceLink(src, text) {
  const a = el('a', text || src.title);
  a.href = src.url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
import {makeLookup} from './lookup.mjs';
try {
  const response = await fetch(new URL('./corpus.json', import.meta.url));
  if (!response.ok) throw new Error('corpus unavailable');
  const data = await response.json();
  const lookup = makeLookup(data);
  $('ask').disabled = false;
  $('edition').textContent = `${data.edition.title}. ${data.edition.note}`;
  const kinds = { question: 'పాఠంలోని ప్రశ్న', answer: 'పాఠంలోని జవాబు', frame: 'పాఠంలోని కథనం' };
  const run = query => {
    if (!query.trim()) return;
    const root = $('answer');
    const found = lookup(query);
    root.replaceChildren(el('h3', found ? 'తెలుగు భావం' : 'జవాబు దొరకలేదు'));
    if (!found) {
      root.append(el('p', data.abstain));
      return;
    }
    root.append(el('p', found.answer));
    if (found.ritual) root.append(el('p', data.ritualNote, 'scope'));
    for (const p of found.passages) {
      const article = el('article', '', 'passage');
      const quote = el('blockquote', p.quote);
      quote.lang = 'sa';
      const meta = [kinds[p.kind]];
      if (p.speaker && !kinds[p.kind].includes(p.speaker)) meta.push(p.speaker);
      if (p.excerpt) meta.push('శ్లోకంలో కొంత భాగం');
      article.append(el('h4', p.ref), el('small', meta.join(' · ')), quote, sourceLink(p.source, 'సంచికలో చూడండి ↗'));
      root.append(article);
    }
  };
  $('ask').onclick = () => run($('query').value);
  $('query').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) run(e.target.value); };
  for (const row of data.answers) {
    const button = el('button', row.question);
    button.type = 'button';
    button.onclick = () => { $('query').value = row.question; run(row.question); $('answer').scrollIntoView({block:'nearest'}); };
    $('examples').append(button);
  }
  for (const src of Object.values(data.sources)) {
    const item = el('li'); item.append(sourceLink(src)); $('sources').append(item);
  }
} catch {
  $('answer').append(el('p', 'పాఠ్య భాగాలు తెరుచుకోలేదు. దయచేసి పేజీని మళ్లీ తెరవండి.'));
}
