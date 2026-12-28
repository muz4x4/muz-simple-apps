// Lets every page here open with no internet: see sw.js.
navigator.serviceWorker?.register('sw.js').catch(() => {});

// Shows the terms of use on top of the page, for any button marked data-terms, or the licence file that it
// names. These pages have no web app manifest, so a link opened from a Home Screen icon could leave no way back.
addEventListener('click', async e => {
  const button = e.target.closest('[data-terms]');
  if (!button) return;
  const licence = button.dataset.terms;
  const box = document.createElement('dialog');
  box.style.cssText = 'box-sizing:border-box;width:min(560px,calc(100% - 32px));max-height:calc(100% - 32px);margin:auto;padding:20px;border:0;border-radius:16px;overflow:auto;background:#1d232c;color:#f1f3f5;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';
  box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><b style="font-size:20px">' + (licence ? 'Licence' : 'Terms of use') + '</b><button style="min-height:44px;padding:0 18px;border:0;border-radius:10px;background:#4fb3ff;color:#071018;font:600 16px sans-serif">Close</button></div><ol style="margin:14px 0 0;padding-left:22px"></ol>';
  box.querySelector('button').onclick = () => box.close();
  box.onclose = () => box.remove();
  box.addEventListener('touchmove', t => t.stopPropagation()); // the 4x4 game stops scrolling elsewhere
  document.body.append(box);
  box.showModal();
  const list = box.querySelector('ol');
  try {
    if (licence) {
      const text = await (await fetch(licence)).text();
      list.replaceWith(Object.assign(document.createElement('p'), { textContent: text, style: 'margin-top:14px;white-space:pre-wrap;overflow-wrap:anywhere' }));
      return;
    }
    const page = await fetch('/muz-apps/terms.html');
    const terms = new DOMParser().parseFromString(await page.text(), 'text/html').querySelectorAll('main li');
    if (!terms.length) throw new Error('No terms on the page');
    for (const term of terms) list.append(Object.assign(document.createElement('li'), { textContent: term.textContent, style: 'margin-bottom:8px' }));
  } catch {
    list.replaceWith(licence ? 'This could not be loaded. Check your internet connection.' : 'The terms could not be loaded. Check your internet connection, or read them at muz4x4.github.io/muz-apps/terms.html');
  }
});

// One line, the first time each page opens on a device. It goes by itself.
const openedKey = 'muz-simple-apps-opened:' + location.pathname.split('/').pop();
try {
  if (!localStorage.getItem(openedKey)) {
    localStorage.setItem(openedKey, '1');
    const line = document.createElement('p');
    line.style.cssText = 'position:fixed;right:calc(6px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));z-index:9999;margin:0;padding:2px 14px;border-radius:12px;background:#1d232c;color:#f1f3f5;white-space:nowrap;font:15px sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5)';
    line.innerHTML = '© 2026 Muz. Free to use<br>at your own risk. <button data-terms style="min-height:44px;border:0;background:none;color:inherit;font:inherit;text-decoration:underline">Terms</button>';
    document.body.append(line);
    setTimeout(() => line.remove(), 15000);
  }
} catch { /* no storage: nothing to remember it by */ }
