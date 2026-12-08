// Menu page search: type a flavor or treat and the matches from this page show right under the box,
// the flavors in the case and the prices on the three cards. Without script the page is unchanged.
(() => {
  const form = document.querySelector('[data-search]');
  const results = document.querySelector('[data-results]');
  if (!form || !results) return;

  const input = form.querySelector('input');
  const helpbar = form.closest('.helpbar');
  const list = results.querySelector('[data-list]');
  const empty = results.querySelector('[data-empty]');
  const emptyText = results.querySelector('[data-empty-text]');
  const status = document.querySelector('[data-status]');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Lower case, no accents, "&" read as "and", apostrophes dropped ("kid's" is "kids"),
  // and every other mark turned into a space.
  const clean = (text) => text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['‘’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  // A word also matches without its plural ending: "cherries" finds "cherry", "sundae" finds "sundaes".
  const variants = (word) => {
    const forms = [word];
    if (word.length > 4 && word.endsWith('ies')) forms.push(`${word.slice(0, -3)}y`);
    if (word.length > 3 && word.endsWith('es')) forms.push(word.slice(0, -2));
    if (word.length > 3 && word.endsWith('s')) forms.push(word.slice(0, -1));
    return forms;
  };

  // What there is to find, read straight from the page: the flavors listed in the
  // "Choose a flavor" sheet, then every priced line on the three menu cards.
  const entries = [];
  document.querySelectorAll('#dlg-flavors .cols li').forEach((li) => {
    entries.push({ name: li.textContent.trim(), note: 'Flavor in the case', price: '', extra: 'ice cream scoop' });
  });
  document.querySelectorAll('.menu-card').forEach((card) => {
    const cardName = card.querySelector('h2')?.textContent.trim() ?? '';
    card.querySelectorAll('.prices div').forEach((row) => {
      entries.push({
        name: row.querySelector('dt')?.textContent.trim() ?? '',
        note: cardName,
        price: row.querySelector('dd')?.textContent.replace(/\s+/g, ' ').trim() ?? '',
        extra: '',
      });
    });
  });

  // One list item per entry, built once; a search only shows or hides them.
  const items = entries.map((entry) => {
    const li = document.createElement('li');
    const label = document.createElement('div');
    const name = document.createElement('b');
    const note = document.createElement('small');
    name.textContent = entry.name;
    note.textContent = entry.note;
    label.append(name, note);
    li.append(label);
    if (entry.price) {
      const price = document.createElement('strong');
      price.textContent = entry.price;
      li.append(price);
    }
    li.hidden = true;
    list.append(li);
    return { li, words: clean(`${entry.name} ${entry.note} ${entry.extra}`) };
  });

  let lifted = false; // the help bar moves up once per search, so the matches show below it
  const lowDown = () => helpbar && helpbar.getBoundingClientRect().top > window.innerHeight * 0.35;

  const render = () => {
    const query = input.value.trim();
    const words = clean(query).split(' ').filter(Boolean);
    let shown = 0;

    items.forEach(({ li, words: text }) => {
      const match = words.length > 0 && words.every((word) => variants(word).some((w) => text.includes(w)));
      li.hidden = !match;
      if (match) shown += 1;
    });

    results.hidden = !query;
    list.hidden = shown === 0;
    empty.hidden = !query || shown > 0;
    emptyText.textContent = `Nothing on our menu matches “${query}”.`;
    if (status) {
      status.textContent = !query ? '' : shown === 1 ? '1 match' : `${shown} matches`;
    }

    if (!query) {
      lifted = false;
    } else if (!lifted && lowDown()) {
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

  // With script running, the search box takes the place of the plain "Looking for a flavor?" button.
  document.querySelectorAll('[data-nojs]').forEach((el) => { el.hidden = true; });
  form.hidden = false;
})();
