// Lets every page here open with no internet: see sw.js.
navigator.serviceWorker?.register('sw.js').catch(() => {});

// iOS 26 and later blurs the top edge of an app opened from the Home Screen, unless something solid is fixed
// there. This strip is that. Cutting its colour to its text, which it has none of, makes it invisible.
if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) {
  const strip = document.createElement('div');
  strip.className = 'top-edge';
  strip.setAttribute('aria-hidden', 'true');
  strip.style.cssText = 'position:fixed;inset:0 0 auto;height:12px;z-index:2147483647;pointer-events:none;-webkit-background-clip:text;background-clip:text';
  strip.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
  document.body.prepend(strip);
}

// Opens a dark box on top of the page, with a Close button that stays in sight. These pages have no web app
// manifest, so a link opened from a Home Screen icon could leave no way back.
function openBox(title) {
  const box = document.createElement('dialog');
  box.style.cssText = 'box-sizing:border-box;width:min(560px,calc(100% - 24px));max-height:calc(100% - 2*max(12px,env(safe-area-inset-top)));margin:auto;padding:0 20px 20px;border:0;border-radius:16px;overflow:auto;background:#1d232c;color:#f1f3f5;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';
  box.innerHTML = '<div style="position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;padding:12px 0;background:inherit"><b style="font-size:20px"></b><button style="min-height:44px;padding:0 18px;border:0;border-radius:10px;background:#4fb3ff;color:#071018;font:600 16px sans-serif">Close</button></div>';
  box.querySelector('b').textContent = title;
  box.querySelector('button').onclick = () => box.close();
  box.onclose = () => box.remove();
  box.addEventListener('touchmove', t => t.stopPropagation()); // the 4x4 game stops scrolling elsewhere
  document.body.append(box);
  box.showModal();
  return box;
}

// Shows the terms of use, for any button marked data-terms, or the licence file that it names.
addEventListener('click', async e => {
  const button = e.target.closest('[data-terms]');
  if (!button) return;
  const licence = button.dataset.terms;
  const list = document.createElement('ol');
  list.style.cssText = 'margin:0;padding-left:22px';
  openBox(licence ? 'Licence' : 'Terms of use').append(list);
  try {
    if (licence) {
      const text = await (await fetch(licence)).text();
      list.replaceWith(Object.assign(document.createElement('p'), { textContent: text, style: 'margin:0;white-space:pre-wrap;overflow-wrap:anywhere' }));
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

// How to keep the page handy, for the device and browser it is open in.
function installSteps() {
  const { userAgent: ua, maxTouchPoints } = navigator, mac = /Mac/.test(ua);
  if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) return 'You have opened it from its own icon, so there is nothing more to do.';
  if (/iPhone|iPad/.test(ua) || mac && maxTouchPoints > 1) return 'Tap <b>Share</b>, then <b>Add to Home Screen</b>. If you can’t see it, open this page in Safari. Then always open it from that icon, because the icon keeps its own settings.';
  if (/SamsungBrowser/.test(ua)) return 'Tap the <b>☰</b> menu, then <b>Add page to</b>, then <b>Home screen</b>.';
  if (/Android/.test(ua)) return 'Tap the <b>⋮</b> menu, then <b>Add to Home screen</b>.';
  if (mac && !/Chrome|Firefox/.test(ua)) return 'Choose <b>File</b>, then <b>Add to Dock</b>. Or bookmark this page.';
  return `Bookmark this page: press <b>${mac ? '⌘' : 'Ctrl'} D</b>.`;
}
for (const steps of document.querySelectorAll('[data-install]')) steps.innerHTML = installSteps();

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
