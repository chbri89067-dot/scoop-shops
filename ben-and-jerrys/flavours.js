// Menu page filters: pick a menu section, a flavour family, or non-dairy only.
// Without script the whole menu stays visible, so nothing is lost.
(() => {
  const form = document.querySelector('[data-filters]');
  const empty = document.querySelector('[data-empty]');
  const sections = [...document.querySelectorAll('[data-section]')];
  if (!form) return;

  const render = () => {
    const pick = form.section.value;
    const family = form.family.value;
    const nonDairy = form.nondairy.checked;
    let shown = 0;

    sections.forEach((section) => {
      const inPick = pick === 'all' || section.dataset.section === pick;
      let shownHere = 0;
      section.querySelectorAll('[data-group]').forEach((group) => {
        let shownInGroup = 0;
        group.querySelectorAll('li[data-family]').forEach((li) => {
          const families = li.dataset.family.split(' ').filter(Boolean);
          const match = inPick
            && (family === 'all' || families.includes(family))
            && (!nonDairy || li.dataset.nondairy === 'yes');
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
  };

  form.addEventListener('change', render);
  form.addEventListener('submit', (e) => e.preventDefault());
  render();
})();
