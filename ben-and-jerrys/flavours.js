// Flavours page: filters and the "more flavours" toggle.
// Without script every flavour stays visible, so nothing is lost.
(() => {
  const form = document.querySelector('[data-filters]');
  const more = document.querySelector('[data-more]');
  const toggle = document.querySelector('[data-more-toggle]');
  const label = document.querySelector('[data-more-label]');
  const empty = document.querySelector('[data-empty]');
  const note = document.querySelector('[data-serving-note]');
  const items = [...document.querySelectorAll('[data-flavours] > li')];
  const moreItems = [...more.querySelectorAll('li')];

  const servingNotes = {
    cup: 'Every flavour below comes by the scoop, in a cup or a cone.',
    shake: 'Any flavour below can be blended into a thick shake.',
    sundae: 'Any flavour below can go under hot fudge in a sundae.',
  };

  let expanded = false;

  const setExpanded = (open) => {
    expanded = open;
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Fewer flavours' : 'More flavours';
    render();
  };

  const render = () => {
    const family = form.family.value;
    const nonDairy = form.nondairy.checked;
    const filtering = family !== 'all' || nonDairy;
    let shown = 0;
    let shownInMore = 0;

    items.forEach((li) => {
      const families = li.dataset.family.split(' ');
      const match = (family === 'all' || families.includes(family)) && (!nonDairy || li.dataset.nondairy === 'yes');
      li.hidden = !match;
      if (match) {
        shown += 1;
        if (moreItems.includes(li)) shownInMore += 1;
      }
    });

    // While a filter is on, show every match; otherwise the toggle decides.
    more.hidden = filtering ? shownInMore === 0 : !expanded;
    toggle.hidden = filtering;
    empty.hidden = shown > 0;
  };

  form.addEventListener('change', (e) => {
    if (e.target.name === 'serving') note.textContent = servingNotes[e.target.value] || servingNotes.cup;
    render();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  toggle.addEventListener('click', () => setExpanded(!expanded));

  setExpanded(false);
})();
