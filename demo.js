{
  const $ = id => document.getElementById(id);
  const demo = $('demo'), note = $('note'), started = Date.now();
  const row = f => demo.querySelector(`[data-row="${f}"]`);
  let done = false;

  // The pen mark, drawn once the mistake is found.
  const ring = '<svg class="ring" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M60 3C28 0 3 8 3 21s24 17 50 16 45-8 44-19S70 2 38 5"/></svg>';

  function reveal(message) {
    done = true;
    note.textContent = message;
    demo.querySelector('[data-fact=net]').insertAdjacentHTML('beforeend', ring);
    row('net').querySelector('dd').insertAdjacentHTML('beforeend', ring);
    demo.classList.add('done');
    $('show').hidden = true;
    $('after').hidden = false;
    check();
  }

  demo.addEventListener('click', e => {
    const b = e.target.closest('[data-fact]');
    if (!b || done) return;
    if (b.dataset.fact === 'net') {
      return reveal(note.dataset.found.replace('%s', Math.max(1, Math.round((Date.now() - started) / 1000))));
    }
    b.classList.add('ok');
    row(b.dataset.fact).classList.add('ok');
    note.textContent = note.dataset.ok;
  });
  $('show').addEventListener('click', () => { if (!done) reveal(note.dataset.shown); });

  // Port of the number, date and code matching in rag-claim-gate (anchors.py).
  const DATE = /(?<!\w)(\d{4}-\d{2}-\d{2}|\d{2}[./]\d{2}[./]\d{4})(?!\w)/g;
  const CODE = /\b[A-Z]{2,}[A-Z0-9]*(?:[-_][A-Z0-9]+)+\b/g;
  const NUMBER = /(?<![\w.-])(?:[$€£]\s*)?\d{1,3}(?:[ \u00a0]\d{3})+(?:[.,]\d+)?%?|(?<![\w.-])(?:[$€£]\s*)?\d+(?:[.,]\d+)?%?/g;

  function number(raw) {
    const pct = raw.endsWith('%') ? '%' : '';
    let s = raw.replace(/[ $€£\u00a0%]/g, '').replace(',', '.');
    s = s.replace(/^0+(?=\d)/, '');
    if (s.includes('.')) s = s.replace(/\.?0+$/, '');
    return s + pct;
  }
  function anchors(text) {
    const found = [];
    const take = (re, fn) => { text = text.replace(re, raw => { found.push({ raw, key: fn(raw) }); return '\n'.repeat(raw.length); }); };
    take(DATE, r => r.includes('-') ? r : r.split(/[./]/).reverse().join('-'));
    take(CODE, r => r);
    take(NUMBER, number);
    return found;
  }

  const source = new Set(anchors([...demo.querySelectorAll('dl > div')].map(d => d.innerText.replace(/\n/g, ' ')).join('\n')).map(a => a.key));
  function check() {
    const v = $('verdict'), all = anchors($('try').value);
    const bad = all.filter(a => !source.has(a.key));
    v.className = 'verdict ' + (bad.length ? 'bad' : all.length ? 'good' : '');
    v.textContent = bad.length ? `${v.dataset.fail} ${bad.map(a => a.raw).join('; ')}` : all.length ? v.dataset.pass : v.dataset.none;
  }
  $('try').addEventListener('input', check);
}
