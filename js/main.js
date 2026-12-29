{
  const $ = id => document.getElementById(id);

  // Mobile menu
  const nav = $('nav'), menu = $('menu');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Sample strip
  const strip = $('strip');
  if (strip) {
    const move = d => strip.scrollBy({ left: d * strip.clientWidth * 0.7,
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    $('prev').addEventListener('click', () => move(-1));
    $('next').addEventListener('click', () => move(1));
    strip.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); }
    });

    // Enlarged sample
    const view = $('view');
    strip.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      $('big').src = b.dataset.img;
      $('big').alt = b.querySelector('img').alt;
      $('cap').textContent = b.querySelector('b').textContent;
      view.showModal();
    });
    $('close').addEventListener('click', () => view.close());
    view.addEventListener('click', e => { if (e.target === view) view.close(); });
  }

  // ---------- Motion ----------
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Header gets a shadow once the page is scrolled
  const head = document.querySelector('header');
  const stick = () => head.classList.toggle('stuck', scrollY > 8);
  addEventListener('scroll', stick, { passive: true });
  stick();

  // Menu highlights the section being read
  const links = [...nav.querySelectorAll('a')];
  const spots = links.map(a => $(a.hash.slice(1))).filter(Boolean);
  const spy = () => {
    const y = innerHeight * .4;
    let now = 'home', best = -Infinity;
    spots.forEach(s => { const t = s.getBoundingClientRect().top; if (s.id !== 'home' && t <= y && t > best) { best = t; now = s.id; } });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) now = 'contact';
    links.forEach(a => a.hash === '#' + now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  if (strip) { addEventListener('scroll', spy, { passive: true }); spy(); }

  // Scroll-in effects. Without this script everything simply shows.
  const looks = {
    up:   { from: { opacity: 0, transform: 'translateY(40px)' }, ms: 700, gap: 0,  ease: 'cubic-bezier(.2,.75,.25,1)' },
    pop:  { from: { opacity: 0, transform: 'scale(.5)' }, ms: 500, gap: 0, ease: 'cubic-bezier(.3,1.5,.5,1)' },
    deal: { from: { opacity: 0, transform: 'translate(90px,50px) rotate(9deg)' }, ms: 750, gap: 90, whole: true, ease: 'cubic-bezier(.3,1.2,.5,1)' }, // children, one after another
    stack: { from: { opacity: 0, transform: 'translateY(46px) scale(.96)' }, ms: 650, gap: 110, ease: 'cubic-bezier(.3,1.3,.5,1)' },
    tick: { from: { opacity: 0, transform: 'translateX(30px)' }, ms: 500, gap: 90, ease: 'cubic-bezier(.2,.75,.25,1)' },
    draw: { from: { clipPath: 'inset(-4px 100% 100% -4px)' }, to: { clipPath: 'inset(-4px)' }, ms: 1300, gap: 0, ease: 'ease-in-out' }
  };
  if (!calm) {
    // Everything below the first screen waits, then plays once it is properly in view
    const waiting = new Map();
    const seen = new IntersectionObserver(list => {
      let n = 0;
      list.filter(e => e.isIntersecting).forEach(e => {
        seen.unobserve(e.target);
        const l = looks[e.target.dataset.in || e.target.parentElement.dataset.in];
        const wait = l.gap * Math.min(n++, 7);
        (waiting.get(e.target) || []).forEach((a, i) => setTimeout(() => a.play(), wait + (l.whole ? Math.min(i, 6) * l.gap : 0)));
        waiting.delete(e.target);
      });
    }, { rootMargin: '0px 0px -9% 0px' });
    const hold = (el, from, to, o) => { const a = el.animate([from, to || {}], { ...o, fill: 'backwards' }); a.pause(); return a; };
    document.querySelectorAll('[data-in]').forEach(box => {
      const l = looks[box.dataset.in], o = { duration: l.ms, easing: l.ease };
      const watch = l.gap && !l.whole ? [...box.children] : [box];
      watch.forEach(el => {
        const list = (l.whole ? [...el.children] : [el]).map(p => hold(p, l.from, l.to, o));
        if (box.dataset.in === 'tick') list.push(hold(el.querySelector('path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, { duration: 450, delay: 250 }));
        waiting.set(el, list);
        seen.observe(el);
      });
    });
    addEventListener('beforeprint', () => { waiting.forEach(l => l.forEach(a => a.finish())); waiting.clear(); });
  }

  // ---------- Bug trails, from the Bug Trail worksheet ----------
  // <svg class="trail" data-bug="bee|ladybird|butterfly" height="84">: the bug draws the dotted line as it goes,
  // and nudges each numbered badge it passes. It repeats while on screen; a click or tap replays it.
  // With the device's reduced-motion setting on: one flight each time it comes into view, no nudges.
  const N = '#1f3a5f';
  const petals = [0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-10" r="7.5" transform="rotate(${a})"/>`).join('');
  const bugs = {
    bee: { line: N, flower: true, tilt: 28, speed: 2.6,
      path: (x0, end) => { const n = Math.max(3, Math.round((end - x0) / 130)), s = (end - x0) / n; return `M${x0} 46` + ` q${s / 4} -44 ${s / 2} 0 t${s / 2} 0`.repeat(n); },
      art: `<g stroke="${N}" stroke-width="2.5" stroke-linejoin="round"><g class="wings"><ellipse cx="-3" cy="-14" rx="7" ry="10" transform="rotate(-24 -3 -14)" fill="#d8ecf8"/><ellipse cx="7" cy="-13" rx="6" ry="9" transform="rotate(14 7 -13)" fill="#d8ecf8"/></g><ellipse rx="18" ry="12" fill="#ffc93c"/><path d="M-7-11V11M1-12V12" stroke-width="5"/><path d="M12-10Q14-19 20-18" fill="none"/></g><circle cx="11" cy="-3" r="2.2" fill="${N}"/><path d="M8 4Q12 7 15 3" fill="none" stroke="${N}" stroke-width="2" stroke-linecap="round"/>` },
    ladybird: { line: N, flower: true, tilt: 57.3, speed: 3,
      path: (x0, end) => { const n = Math.max(3, Math.round((end - x0) / 150)), s = (end - x0) / n; return `M${x0} 62` + ` h${s / 4} v-36 h${s / 2} v36 h${s / 4}`.repeat(n); },
      art: `<g stroke="${N}" stroke-width="2.5" stroke-linecap="round"><path d="M-8-14L-11-19M2-15V-20M-8 14L-11 19M2 15V20" fill="none"/><path d="M15-5Q22-10 25-8M15 5Q22 10 25 8" fill="none"/><circle cx="13" r="8" fill="${N}"/><ellipse cx="-2" rx="16" ry="14.5" fill="#e5484d"/><path d="M-18 0H13"/></g><g fill="${N}"><circle cx="-9" cy="-7" r="2.8"/><circle cx="1" cy="-8" r="2.8"/><circle cx="-9" cy="7" r="2.8"/><circle cx="1" cy="8" r="2.8"/></g>` },
    butterfly: { line: '#ffffff99', flower: false, tilt: 16, speed: 4, fly: true,
      path: (x0, end) => { const s = (end - x0) / 3; return `M${x0} 74` + ` q${s / 2} -104 ${s} 0`.repeat(3); },
      art: `<g stroke="${N}" stroke-width="2.5" stroke-linejoin="round"><g class="wings"><path d="M-2-2C-8-22-26-20-23-6C-22 0-12 2-2-2ZM2-2C8-22 26-20 23-6C22 0 12 2 2-2Z" fill="#e66f8b"/><path d="M-2 1C-16 0-20 14-11 16C-5 17-3 9-2 1ZM2 1C16 0 20 14 11 16C5 17 3 9 2 1Z" fill="#f2a93b"/></g><ellipse cy="1" rx="3.5" ry="12" fill="#4f9bd8"/><path d="M-1-11Q-3-18-8-19M1-11Q3-18 8-19" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>` }
  };

  const setTrail = (svg, k) => {
    const b = bugs[svg.dataset.bug], badges = [...svg.parentElement.querySelectorAll('ol i')];
    let line, cut, bug, len = 0, wide = 0, done = false, near = false, frame = 0, rest = 0, marks = [];
    const place = t => {
      const at = len * t, p = line.getPointAtLength(at), q = line.getPointAtLength(Math.min(len, at + 4));
      const tilt = t < 1 ? Math.atan2(q.y - p.y, q.x - p.x) * b.tilt : 0;
      cut.style.strokeDasharray = len; cut.style.strokeDashoffset = len * (1 - t);
      bug.setAttribute('transform', `translate(${p.x} ${p.y - (b.fly ? 12 : b.tilt > 50 ? 0 : 4)}) rotate(${tilt})`);
      return p.x;
    };
    const draw = () => {
      const w = svg.clientWidth;
      if (!w || w === wide) return;
      wide = w;
      const gut = b.fly ? (w > 560 ? w / 8 : 30) : Math.max(24, svg.parentElement.matches('.hero') ? (w - 1216) / 2 : 24);
      const x0 = gut, end = b.fly ? w - gut : w - gut - 62, d = b.path(x0, end);
      svg.innerHTML = `<defs><mask id="mk${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="84"><path class="cut" d="${d}" fill="none" stroke="#fff" stroke-width="12"/></mask></defs>
        <path class="dots" d="${d}" fill="none" stroke="${b.line}" stroke-width="3" stroke-dasharray="8 8" stroke-linecap="round" mask="url(#mk${k})"/>
        ${b.flower ? `<g transform="translate(${w - gut - 22} 38)"><path d="M0 8V40M0 30Q10 26 13 18" fill="none" stroke="#48b074" stroke-width="4" stroke-linecap="round"/><g class="bloom" fill="#e66f8b" stroke="${N}" stroke-width="2.5">${petals}<circle r="6.5" fill="#f2a93b"/></g></g>` : ''}
        <g class="bug${b.fly ? ' fly' : ''}"><g class="buzz">${b.art}</g></g>`;
      line = svg.querySelector('.dots'); cut = svg.querySelector('.cut'); bug = svg.querySelector('.bug');
      len = line.getTotalLength();
      place(done ? 1 : 0);
    };
    const go = () => {
      clearTimeout(rest); cancelAnimationFrame(frame);
      done = false; place(0);
      svg.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      const left = svg.getBoundingClientRect().left;
      marks = badges.map(i => { const r = i.getBoundingClientRect(); return { i, x: r.left + r.width / 2 - left }; });
      const began = performance.now(), ms = Math.min(6500, 2200 + wide * b.speed);
      const step = now => {
        const t = Math.min(1, Math.max(0, now - began) / ms), x = place(b.flower ? 1 - (1 - t) ** 1.6 : t);
        marks = marks.filter(m => {
          if (x < m.x - 2 && t < 1) return true;
          if (!calm) m.i.animate([{ transform: 'none' }, { transform: 'scale(1.4) rotate(-12deg)' }, { transform: 'scale(.95) rotate(6deg)' }, { transform: 'none' }], { duration: 650, easing: 'ease-out' });
          return false;
        });
        if (t < 1) { frame = requestAnimationFrame(step); return; }
        done = true;
        if (!calm) svg.querySelector('.bloom')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(20deg)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-in-out' });
        if (!calm) rest = setTimeout(() => { if (near) go(); }, 3500);
      };
      frame = requestAnimationFrame(step);
    };
    draw();
    const sizer = new ResizeObserver(draw);
    sizer.observe(svg);
    svg.addEventListener('click', go);
    const onScreen = new IntersectionObserver(l => {
      near = l[l.length - 1].isIntersecting;
      if (near) go(); else { clearTimeout(rest); cancelAnimationFrame(frame); }
    }, { threshold: .3 });
    onScreen.observe(svg);
  };
  document.querySelectorAll('.trail').forEach(setTrail);
}
