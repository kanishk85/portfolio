function typeHeroTitle(replay = false) {
  const root = document.documentElement;
  if (root.dataset.intro !== (replay ? undefined : 'pending')) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) {
    delete root.dataset.intro;
    return;
  }

  const heading = document.querySelector('.hero-title');
  const lines = [...heading.querySelectorAll('.hero-title-line')];
  const textNodes = lines.map(line => line.firstChild);
  const messages = textNodes.map(text => text.data);
  const period = heading.querySelector('.hero-period');
  const caret = heading.querySelector('.hero-caret');
  const destination = replay ? null : document.getElementById(location.hash.slice(1));
  const scrollRestoration = history.scrollRestoration;
  let timer;

  try { sessionStorage.setItem('portfolio-intro-played', '1'); } catch {}
  history.scrollRestoration = 'manual';
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (replay) heading.focus({ preventScroll: true });

  textNodes.forEach(text => { text.data = ''; });
  period.hidden = true;
  caret.classList.add('is-typing');
  lines[0].append(caret);
  root.dataset.intro = 'typing';

  function completeTitle() {
    textNodes.forEach((text, index) => { text.data = messages[index]; });
    period.hidden = false;
    lines[lines.length - 1].append(caret);
    caret.classList.remove('is-typing');
  }

  function endIntro() {
    clearTimeout(timer);
    completeTitle();
    delete root.dataset.intro;
    history.scrollRestoration = scrollRestoration;
    destination?.scrollIntoView({ behavior: 'instant' });
    window.removeEventListener('keydown', skipIntro);
  }

  function skipIntro(event) {
    if (event.key === 'Tab' || event.key === 'Escape') endIntro();
  }

  function revealPage() {
    if (reducedMotion.matches) {
      endIntro();
      return;
    }

    root.dataset.intro = 'revealing';
    window.scrollTo({ top: 0, behavior: 'instant' });
    timer = setTimeout(endIntro, 780);
  }

  function typeCharacter(lineIndex, count) {
    if (reducedMotion.matches) {
      endIntro();
      return;
    }

    const message = messages[lineIndex];
    if (count > message.length) {
      const nextLine = lines[lineIndex + 1];
      if (nextLine) {
        nextLine.append(caret);
        timer = setTimeout(() => typeCharacter(lineIndex + 1, 1), 100);
      } else {
        completeTitle();
        timer = setTimeout(revealPage, 400);
      }
      return;
    }

    textNodes[lineIndex].data = message.slice(0, count);
    const delay = message[count - 1] === ',' ? 115 : 58;
    timer = setTimeout(() => typeCharacter(lineIndex, count + 1), delay);
  }

  window.addEventListener('keydown', skipIntro);
  timer = setTimeout(() => typeCharacter(0, 1), 155);
}

typeHeroTitle();
const playIntroButton = document.querySelector('#play-intro');
playIntroButton.hidden = false;
playIntroButton.addEventListener('click', () => typeHeroTitle(true));

const icons={monitor:'<rect x="3" y="4" width="42" height="28" rx="3"/><path d="M16 43h16M24 32v11M8 20h8l4-8 7 14 4-6h9"/>',vote:'<rect x="7" y="23" width="34" height="20" rx="3"/><path d="M14 23l6-18 18 6-4 12M14 29h20M23 13l3 4 6-6"/>',image:'<rect x="5" y="5" width="38" height="38" rx="4"/><circle cx="17" cy="17" r="4"/><path d="M5 36l12-12 9 8 8-13 9 10M37 2v8M33 6h8"/>'};
function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
function projectLink(url, label, style, title) {
  let destination;
  try { destination = new URL(url); } catch {}
  if (destination && ['http:', 'https:'].includes(destination.protocol)) {
    const anchor = node('a', 'project-link ' + style, label);
    anchor.href = destination.href;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.setAttribute('aria-label', label + ' for ' + title);
    return anchor;
  }

  const unavailable = node('span', 'project-link link-unavailable', label);
  unavailable.title = label + ' URL unavailable';
  unavailable.setAttribute('role', 'link');
  unavailable.setAttribute('aria-disabled', 'true');
  unavailable.setAttribute('aria-label', label + ' unavailable for ' + title);
  return unavailable;
}

projects.forEach((project, index) => {
  const card = node('article', 'project glass-card project-' + project.icon);
  const links = node('div', 'project-links');
  if (project.live !== undefined) {
    const liveDemo = projectLink(project.live, 'Live demo', 'live-link', project.title);
    links.append(liveDemo);
    if (liveDemo.matches('a')) {
      const indicator = node('span', 'live-indicator');
      indicator.setAttribute('aria-hidden', 'true');
      card.append(indicator);
    }
  }
  links.append(projectLink(project.github, 'GitHub', 'github-link', project.title));

  const visual = node('div', 'visual');
  visual.innerHTML = '<span class="visual-index">0' + (index + 1) + ' / PROJECT</span>' +
    '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[project.icon] + '</svg>';
  visual.append(node('span', 'metric', project.metric));

  const body = node('div', 'project-body');
  body.append(
    node('p', 'meta', project.type + ' · ' + project.date),
    node('h3', '', project.title),
    node('p', '', project.description)
  );

  const tags = node('div', 'tags');
  project.stack.forEach(skill => tags.append(node('span', '', skill)));

  const details = node('details');
  const highlights = node('ul');
  project.details.forEach(detail => highlights.append(node('li', '', detail)));
  details.append(node('summary', '', 'Technical highlights'), highlights);
  body.append(tags, details, links);

  card.append(visual, body);
  document.querySelector('#project-list').append(card);
});
const theme=document.querySelector('#theme');try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light';}catch{}theme.addEventListener('click',()=>{const light=document.documentElement.dataset.theme!=='light';document.documentElement.dataset.theme=light?'light':'dark';try{localStorage.setItem('theme',light?'light':'dark');}catch{}});

function prepareGlassRefraction() {
  // CSS accepts this syntax in engines that do not render backdrop displacement.
  const chromium = navigator.userAgentData?.brands.some(({ brand }) => brand === 'Chromium')
    || /\b(?:Chrome|HeadlessChrome)\//.test(navigator.userAgent);
  if (!chromium || !CSS.supports('backdrop-filter', 'url("#glass-refraction")')) return;

  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) return;

  // The red and green channels point into the glass along its rounded bevel.
  const cornerRadius = 0.12;
  const bevelWidth = 0.18;
  const map = context.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const horizontal = (x + 0.5) / size - 0.5;
      const vertical = (y + 0.5) / size - 0.5;
      const cornerX = Math.abs(horizontal) - (0.5 - cornerRadius);
      const cornerY = Math.abs(vertical) - (0.5 - cornerRadius);
      const outsideX = Math.max(cornerX, 0);
      const outsideY = Math.max(cornerY, 0);
      const outsideDistance = Math.hypot(outsideX, outsideY);
      const edgeDistance = cornerRadius - outsideDistance - Math.min(Math.max(cornerX, cornerY), 0);
      const depth = 1 - Math.min(1, Math.max(0, edgeDistance / bevelWidth));
      const offset = 127 * depth * depth * (3 - 2 * depth);
      const normalX = outsideDistance ? outsideX / outsideDistance : Number(cornerX >= cornerY);
      const normalY = outsideDistance ? outsideY / outsideDistance : Number(cornerY > cornerX);

      const pixel = (y * size + x) * 4;
      map.data[pixel] = 128 - Math.sign(horizontal) * normalX * offset;
      map.data[pixel + 1] = 128 - Math.sign(vertical) * normalY * offset;
      map.data[pixel + 3] = 255;
    }
  }
  context.putImageData(map, 0, 0);
  document.querySelector('#glass-displacement').setAttribute('href', canvas.toDataURL());
  document.documentElement.classList.add('has-glass-refraction');
}

prepareGlassRefraction();

const glassCards = document.querySelectorAll('.glass-card');
const liquidMotion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
glassCards.forEach(card => {
  let frame = null;
  let pointerX;
  let pointerY;

  card.addEventListener('pointermove', event => {
    if (!liquidMotion.matches || event.pointerType === 'touch') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frame !== null) return;

    frame = requestAnimationFrame(() => {
      frame = null;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--sheen-x', (pointerX - bounds.left) + 'px');
      card.style.setProperty('--sheen-y', (pointerY - bounds.top) + 'px');
      card.classList.add('has-glass-sheen');
    });
  });

  card.addEventListener('pointerleave', () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    card.classList.remove('has-glass-sheen');
  });
});

if ('IntersectionObserver' in window && 'animate' in Element.prototype) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (reducedMotion.matches) continue;

      entry.target.animate([
        { opacity: 0.82, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 360, easing: 'cubic-bezier(.2, .7, .3, 1)' });
    }
  }, { threshold: 0.12 });

  document.querySelectorAll('.project, .timeline article, .education').forEach(card => {
    reveal.observe(card);
  });
}
