// Menu page search and filters: type a flavour, pick a menu section, a flavour family, or non-dairy only.
// Without script the whole menu stays visible (and the search box stays hidden), so nothing is lost.
(() => {
  const form = document.querySelector('[data-filters]');
  const empty = document.querySelector('[data-empty]');
  const status = document.querySelector('[data-status]');
  const search = document.querySelector('[data-search]');
  const sections = [...document.querySelectorAll('[data-section]')];
  if (!form) return;

  // Lower case, no accents, "&" read as "and", apostrophes dropped ("s'more" is "smore"),
  // and every other mark turned into a space, so "Cookie-Dough" reads as "cookie dough".
  const clean = (text) => text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['\u2018\u2019`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  // A word also matches without its plural ending: "cookies" finds "cookie", "cherries" finds "cherry".
  const variants = (word) => {
    const forms = [word];
    if (word.length > 4 && word.endsWith('ies')) forms.push(`${word.slice(0, -3)}y`);
    if (word.length > 3 && word.endsWith('es')) forms.push(word.slice(0, -2));
    if (word.length > 3 && word.endsWith('s')) forms.push(word.slice(0, -1));
    return forms;
  };

  // A typed word is found inside one word of the item ("berry" finds "raspberry").
  // A long run with no spaces ("cookiedough") is also checked against the words run together.
  const found = (text, w) => text.words.includes(w) || (w.length >= 8 && text.joined.includes(w));

  // Each item is searched by its own name and description, plus the heading of its section and group.
  const textOf = new Map();
  sections.forEach((section) => {
    const sectionName = section.querySelector('h2')?.textContent ?? '';
    section.querySelectorAll('[data-group]').forEach((group) => {
      const groupName = group.querySelector('h3')?.textContent ?? '';
      group.querySelectorAll('li[data-family]').forEach((li) => {
        const words = clean(`${li.textContent} ${groupName} ${sectionName}`);
        textOf.set(li, { words, joined: words.replace(/ /g, '') });
      });
    });
  });

  const defaultEmpty = empty.textContent;
  let ready = false; // the first render is silent; later ones announce the count

  const render = () => {
    const pick = form.section.value;
    const family = form.family.value;
    const nonDairy = form.nondairy.checked;
    const query = form.q.value.trim();
    const words = clean(query).split(' ').filter(Boolean);
    let shown = 0;

    sections.forEach((section) => {
      const inPick = pick === 'all' || section.dataset.section === pick;
      let shownHere = 0;
      section.querySelectorAll('[data-group]').forEach((group) => {
        let shownInGroup = 0;
        group.querySelectorAll('li[data-family]').forEach((li) => {
          const families = li.dataset.family.split(' ').filter(Boolean);
          const text = textOf.get(li);
          const match = inPick
            && (family === 'all' || families.includes(family))
            && (!nonDairy || li.dataset.nondairy === 'yes')
            && words.every((word) => variants(word).some((w) => found(text, w)));
          li.hidden = !match;
          if (match) shownInGroup += 1;
        });
        group.hidden = shownInGroup === 0;
        shownHere += shownInGroup;
      });
      section.hidden = shownHere === 0;
      shown += shownHere;
    });

    empty.hidden = shown > 0;
    empty.textContent = query
      ? `Nothing on the menu matches “${query}” with those choices. Try another word, or clear the search to see more.`
      : defaultEmpty;
    if (status && ready) {
      status.textContent = shown === 1 ? '1 item on the menu shown' : `${shown} items on the menu shown`;
    }
  };

  let timer;
  form.q.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  });
  form.addEventListener('change', render);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    render();
  });
  if (search) search.hidden = false;
  render();
  ready = true;
})();
