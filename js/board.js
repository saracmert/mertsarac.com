{
  const byId = (id) => document.getElementById(id);
  const hero = byId('hero');
  const svg = byId('traces');
  const chip = byId('chip');
  const buttons = [...document.querySelectorAll('#parts button')];
  let selected = 'p-mongo';

  document.documentElement.classList.add('js');

  const add = (tag, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.append(el);
    return el;
  };

  // Route a trace the way a board layout does: straight, one 45 degree run, straight.
  const route = (x1, y1, x2, y2, bend) => {
    const dir = Math.sign(x2 - x1);
    const dy = y2 - y1;
    const run = Math.min(Math.abs(dy), Math.abs(x2 - x1) - bend);
    return `M${x1} ${y1}H${x1 + dir * bend}L${x1 + dir * (bend + run)} ${y1 + Math.sign(dy) * run}V${y2}H${x2}`;
  };

  const draw = () => {
    const o = hero.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    const left = c.left - o.left;
    const right = c.right - o.left;
    const top = c.top - o.top;
    svg.replaceChildren();

    // Pins on the top edge lead off the board, or to a row of vias when text sits above the chip.
    const stacked = matchMedia('(max-width: 860px)').matches;
    const pitch = c.width * 0.12;
    for (let i = 0; i < 6; i++) {
      const x = left + c.width * 0.2 + i * pitch;
      if (stacked) {
        const y = top - 24 - Math.min(i, 5 - i) * 11;
        add('path', { d: `M${x} ${top + 4}V${y}` });
        add('circle', { cx: x, cy: y, r: 4 });
      } else {
        // Offsetting each bend by pitch * tan(22.5) keeps the spacing even through the diagonal.
        const y = top * 0.72 - i * pitch * 0.414;
        const run = top * 0.42;
        add('path', { d: `M${x} ${top + 4}V${y}L${x - run} ${y - run}V-10` });
      }
    }

    const pads = [];
    buttons.forEach((b, i) => {
      const onLeft = i < 4;
      const row = i % 4;
      const r = b.getBoundingClientRect();
      const y = r.top - o.top + r.height / 2;
      const pinY = top + c.height * (0.1 + row * 0.267);
      const pinX = onLeft ? left : right;
      const padX = onLeft ? r.right - o.left + 13 : r.left - o.left - 13;
      const bend = (row === 0 || row === 3) ? 5 : 9;
      const on = b.dataset.for === selected ? 'on' : '';
      add('path', { d: route(pinX, pinY, padX, y, bend), class: on });
      pads.push({ cx: padX, cy: y, r: 6, class: on });
    });
    for (const pad of pads) add('circle', pad);
  };

  const select = (id) => {
    selected = id;
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.for === id);
    for (const p of byId('readout').children) p.classList.toggle('on', p.id === id);
    draw();
  };

  for (const b of buttons) b.addEventListener('click', () => select(b.dataset.for));
  new ResizeObserver(draw).observe(hero);
  document.fonts?.ready.then(draw);
  select(selected);

  // An old habit of this site: type "meow".
  let typed = '';
  addEventListener('keydown', (e) => {
    typed = (typed + e.key.toLowerCase()).slice(-4);
    if (typed === 'meow') byId('cat').classList.toggle('on');
  });
}
