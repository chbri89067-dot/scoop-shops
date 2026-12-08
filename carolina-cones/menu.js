// Menu page search: type a flavor or treat and the "Everything we serve" list narrows to match.
// Without script the whole list stays visible and the help bar links down to it, so nothing is lost.
(() => {
  const form = document.querySelector('[data-search]');
  const menu = document.getElementById('whole-menu');
  if (!form || !menu) return;

  const input = form.querySelector('input');
  const helpbar = form.closest('.helpbar');
  const empty = menu.querySelector('[data-empty]');
  const emptyText = menu.querySelector('[data-empty-text]');
  const status = menu.querySelector('[data-status]');
  const groups = [...menu.querySelectorAll('[data-group]')];
  const defaultEmpty = emptyText.textContent;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Lower case, no accents, "&" read as "and", apostrophes dropped ("s'more" is "smore"),
  // and every other mark turned into a space, so "Cookie-Dough" reads as "cookie dough".
  const clean = (text) => text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['‘’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  // A word also matches without its plural ending: "cherries" finds "cherry", "donuts" finds "donut".
  const variants = (word) => {
    const forms = [word];
    if (word.length > 4 && word.endsWith('ies')) forms.push(`${word.slice(0, -3)}y`);
    if (word.length > 3 && word.endsWith('es')) forms.push(word.slice(0, -2));
    if (word.length > 3 && word.endsWith('s')) forms.push(word.slice(0, -1));
    return forms;
  };

  // A typed word is found inside one word of the item ("berry" finds "strawberry").
  // A long run with no spaces ("hotfudge") is also checked against the words run together.
  const found = (text, w) => text.words.includes(w) || (w.length >= 8 && text.joined.includes(w));

  // Each item is searched by its own words, any extra words it carries, and its group's heading.
  const textOf = new Map();
  groups.forEach((group) => {
    const heading = group.querySelector('h3')?.textContent ?? '';
    group.querySelectorAll('[data-item]').forEach((li) => {
      const words = clean(`${li.textContent} ${li.dataset.also ?? ''} ${heading}`);
      textOf.set(li, { words, joined: words.replace(/ /g, '') });
    });
  });

  let ready = false; // the first render is silent; later ones announce the count
  let lifted = false; // the help bar moves up once per search, so the results show below it
  const lowDown = () => helpbar.getBoundingClientRect().top > window.innerHeight * 0.35;

  const render = () => {
    const query = input.value.trim();
    const words = clean(query).split(' ').filter(Boolean);
    let shown = 0;

    groups.forEach((group) => {
      let shownHere = 0;
      group.querySelectorAll('[data-item]').forEach((li) => {
        const text = textOf.get(li);
        const match = words.every((word) => variants(word).some((w) => found(text, w)));
        li.hidden = !match;
        if (match) shownHere += 1;
      });
      group.hidden = shownHere === 0;
      shown += shownHere;
    });

    empty.hidden = shown > 0;
    emptyText.textContent = query
      ? `Nothing on the menu board matches “${query}”.`
      : defaultEmpty;
    if (status && ready) {
      status.textContent = shown === 1 ? '1 item on the menu shown' : `${shown} items on the menu shown`;
    }

    if (!query) {
      lifted = false;
    } else if (!lifted && helpbar && lowDown()) {
      lifted = true;
      helpbar.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
      // If the smooth scroll was cut short (some browsers stop it while typing), finish it at once.
      setTimeout(() => { if (lowDown()) helpbar.scrollIntoView({ block: 'start' }); }, 700);
    }
  };

  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    render();
  });

  // The floating "Pick Ben & Jerry's" button sits bottom left, right where the search box or a card's
  // button can land. While they overlap it steps aside, so a click there never leaves the page.
  const switcher = document.querySelector('.shop-switch');
  const targets = [helpbar, ...document.querySelectorAll('.menu-card .btn')].filter(Boolean);
  if (switcher && targets.length) {
    let queued = false;
    const tuck = () => {
      queued = false;
      const a = switcher.getBoundingClientRect(); // still measurable while faded out
      const overlap = targets.some((el) => {
        const b = el.getBoundingClientRect();
        return a.bottom > b.top - 8 && a.top < b.bottom + 8 && a.right > b.left && a.left < b.right;
      });
      switcher.toggleAttribute('data-tucked', overlap && document.activeElement !== switcher);
    };
    const queue = () => {
      if (!queued) { queued = true; requestAnimationFrame(tuck); }
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    tuck();
  }

  document.querySelectorAll('[data-nojs]').forEach((el) => { el.hidden = true; });
  form.hidden = false;
  render();
  ready = true;
})();
