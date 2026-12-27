// Shows the terms of use on top of the page, for any button marked data-terms. These pages have no
// web app manifest, so a link opened from a Home Screen icon could leave no way back.
addEventListener('click', async e => {
  if (!e.target.closest('[data-terms]')) return;
  const box = document.createElement('dialog');
  box.style.cssText = 'box-sizing:border-box;width:min(560px,calc(100% - 32px));max-height:calc(100% - 32px);margin:auto;padding:20px;border:0;border-radius:16px;overflow:auto;background:#1d232c;color:#f1f3f5;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';
  box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><b style="font-size:20px">Terms of use</b><button style="min-height:44px;padding:0 18px;border:0;border-radius:10px;background:#4fb3ff;color:#071018;font:600 16px sans-serif">Close</button></div><ol style="margin:14px 0 0;padding-left:22px"></ol>';
  box.querySelector('button').onclick = () => box.close();
  box.onclose = () => box.remove();
  box.addEventListener('touchmove', t => t.stopPropagation()); // the 4x4 game stops scrolling elsewhere
  document.body.append(box);
  box.showModal();
  const list = box.querySelector('ol');
  try {
    const page = await fetch('/muz-apps/terms.html');
    const terms = new DOMParser().parseFromString(await page.text(), 'text/html').querySelectorAll('main li');
    if (!terms.length) throw new Error('No terms on the page');
    for (const term of terms) list.append(Object.assign(document.createElement('li'), { textContent: term.textContent, style: 'margin-bottom:8px' }));
  } catch {
    list.replaceWith('The terms could not be loaded. Check your internet connection, or read them at muz4x4.github.io/muz-apps/terms.html');
  }
});
