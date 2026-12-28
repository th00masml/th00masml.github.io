{
  const $ = id => document.getElementById(id);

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

  const source = new Set(anchors($('source').textContent).map(a => a.key));
  function check() {
    const v = $('verdict'), all = anchors($('answer').value);
    const bad = all.filter(a => !source.has(a.key));
    v.className = bad.length ? 'bad' : '';
    v.textContent = bad.length ? `${v.dataset.fail} ${bad.map(a => a.raw).join('; ')}` : all.length ? v.dataset.pass : v.dataset.none;
  }
  $('answer').addEventListener('input', check);
  check();
}
