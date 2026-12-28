// Shows a page's help on top of it, for any button marked data-help. The words are in the page's
// <template id="help">, and each <h3> there gets a button in the menu. Needs terms.js.
addEventListener('click', e => {
  if (!e.target.closest('[data-help]')) return;
  const box = openBox('Help');
  box.classList.add('help');
  box.append(document.getElementById('help').content.cloneNode(true));
  box.querySelector('[data-install]').innerHTML = installSteps();
  const nav = box.querySelector('nav'), button = (text, go) => Object.assign(document.createElement('button'), { textContent: text, onclick: go });
  const show = part => () => part.scrollIntoView({ behavior: 'smooth' });
  for (const heading of box.querySelectorAll('h3')) nav.append(button(heading.textContent, show(heading)));
  const bar = document.createElement('div');
  bar.className = 'bar';
  bar.append(button('☰ Menu', show(nav)), button('↑ Top', () => box.scrollTo({ top: 0, behavior: 'smooth' })));
  box.append(bar);
});

document.head.append(Object.assign(document.createElement('style'), { textContent: `
  .help :is(p,ul,ol,h3,img,nav){margin:0 0 12px}
  .help h3{margin-top:26px;font-size:20px;color:#4fb3ff}
  .help :is(nav,h3){scroll-margin-top:76px}
  .help :is(ul,ol){padding-left:20px}
  .help li{margin-bottom:6px}
  .help img{display:block;width:100%;border-radius:10px}
  .help nav{display:flex;flex-wrap:wrap;gap:8px}
  .help :is(nav,.bar) button,.help [data-terms]{min-height:44px;padding:0 14px;border:1px solid #55606e;border-radius:10px;background:#2b333e;color:#f1f3f5;font:600 15px sans-serif}
  .help .bar{position:sticky;bottom:12px;display:flex;justify-content:flex-end;gap:8px;margin-top:20px}` }));
