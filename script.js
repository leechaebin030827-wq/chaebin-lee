const routes = new Set(['about', 'works', 'cv']);
const navLinks = [...document.querySelectorAll('[data-nav]')];
const views = [...document.querySelectorAll('[data-view]')];
const projectItems = [...document.querySelectorAll('[data-project]')];
const previousButton = document.querySelector('[data-step="-1"]');
const nextButton = document.querySelector('[data-step="1"]');
const echoDetails = document.getElementById('echo-details');
const echoTitle = projectItems[0].querySelector('.project-trigger > span:first-child');
const echoZip = projectItems[0].querySelector('.project-ext');
const customCursor = document.querySelector('.custom-cursor');
const worksEmblem = document.querySelector('.works-emblem');
const aboutCuriosities = document.querySelector('.about-curiosities');
const aboutGallery = document.querySelector('.about-gallery');
const aboutBio = document.querySelector('.about-bio');
const aboutBioIntro = aboutBio.querySelector('.about-bio__intro');
const aboutBioPhoto = aboutBio.querySelector('.about-bio__photo');
const curiosityTrigger = aboutCuriosities.querySelector('.about-curiosities__trigger');
const curiosityWords = aboutCuriosities.querySelector('.about-curiosities__words');
const curiosityTerms = [...curiosityWords.children];
const curiosityMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const gridGuides = document.getElementById('grid-guides');
const gridGuideRows = gridGuides.querySelector('.grid-guides__rows');
const cvScrollPanels = [...document.querySelectorAll('.cv-left-column, .cv-right-column')];
const cvFilterButtons = [...document.querySelectorAll('[data-cv-filter]')];
const cvFilterGroups = [...document.querySelectorAll('.cv-projects, .cv-research')];
const allCvTags = cvFilterButtons.map(button => button.dataset.cvFilter);
const selectedCvTags = new Set(allCvTags);

let activeProject = 0;
let projectExpanded = false;
let filterTimer;
let entranceTimer;
let gridGuideFrame = 0;
let gridGuideUntil = 0;
let curiosityFrame = 0;
let curiosityLastTime = 0;
let curiosityPopTimer = 0;
let curiosityMode = 'label';
let curiosityParticles = [];
const curiosityLabel = { element: curiosityTrigger, x: 0, y: 0, vx: 34, vy: -23, width: 0, height: 0 };

function drawGridGuides() {
  const selectors = {
    about: '.identity, .site-nav, .about-mark, .about-title, .about-bio__intro p, .about-bio__photo',
    works: '.identity, .site-nav, .project-trigger, .project-details.is-open, .detail-row',
    cv: '.identity, .site-nav, .cv-title, .cv-intro h2, .cv-disciplines, .cv-group > h2, .cv-entry, .cv-project'
  };
  const positions = new Set();
  for (const element of document.querySelectorAll(selectors[document.body.dataset.route] || selectors.works)) {
    if (element.closest('[hidden], .project-details:not(.is-open)')) continue;
    const bounds = element.getBoundingClientRect();
    if (!bounds.width) continue;
    const panel = element.closest('.cv-left-column, .cv-right-column');
    const panelBounds = panel?.getBoundingClientRect();
    const top = panelBounds ? Math.max(0, panelBounds.top) : 0;
    const bottom = panelBounds ? Math.min(innerHeight, panelBounds.bottom) : innerHeight;
    for (const y of [bounds.top, bounds.bottom]) {
      if (y >= top && y <= bottom) positions.add(Math.round(y * 2) / 2);
    }
  }
  const lines = document.createDocumentFragment();
  for (const y of [...positions].sort((a, b) => a - b)) {
    const line = document.createElement('span');
    line.style.top = `${y}px`;
    lines.append(line);
  }
  gridGuideRows.replaceChildren(lines);
}

function queueGridGuides(duration = 0) {
  if (gridGuides.hidden) return;
  gridGuideUntil = Math.max(gridGuideUntil, performance.now() + duration);
  if (gridGuideFrame) return;
  const tick = () => {
    drawGridGuides();
    gridGuideFrame = performance.now() < gridGuideUntil ? requestAnimationFrame(tick) : 0;
  };
  gridGuideFrame = requestAnimationFrame(tick);
}

function placeCuriosity(entity) {
  entity.element.style.transform = `translate3d(${entity.x}px, ${entity.y}px, 0)`;
}

function curiosityBounds(entity) {
  const inset = innerWidth <= 560 ? 20 : 24;
  return {
    minX: inset,
    maxX: Math.max(inset, innerWidth - entity.width - inset),
    minY: 72,
    maxY: Math.max(72, innerHeight - entity.height - inset)
  };
}

function clampCuriosity(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function moveCuriosity(entity, elapsed) {
  const bounds = curiosityBounds(entity);
  entity.x += entity.vx * elapsed;
  entity.y += entity.vy * elapsed;
  if (entity.x <= bounds.minX || entity.x >= bounds.maxX) {
    entity.x = clampCuriosity(entity.x, bounds.minX, bounds.maxX);
    entity.vx *= -1;
  }
  if (entity.y <= bounds.minY || entity.y >= bounds.maxY) {
    entity.y = clampCuriosity(entity.y, bounds.minY, bounds.maxY);
    entity.vy *= -1;
  }
  placeCuriosity(entity);
}

function curiosityDestination(entity, index) {
  const desktop = [[.12, .18], [.65, .15], [.35, .33], [.72, .43], [.08, .58], [.48, .68], [.21, .84], [.68, .82]];
  const mobile = [[.04, .12], [.62, .21], [.14, .32], [.59, .43], [.05, .55], [.45, .66], [.13, .78], [.54, .89]];
  const [horizontal, vertical] = (innerWidth <= 640 ? mobile : desktop)[index];
  const bounds = curiosityBounds(entity);
  return {
    x: bounds.minX + horizontal * (bounds.maxX - bounds.minX),
    y: bounds.minY + vertical * (bounds.maxY - bounds.minY)
  };
}

function animateCuriosities(now) {
  if (document.body.dataset.route !== 'about' || curiosityMotionPreference.matches) {
    curiosityFrame = 0;
    return;
  }
  const elapsed = Math.min((now - curiosityLastTime) / 1000, .05);
  curiosityLastTime = now;
  if (curiosityMode === 'label') moveCuriosity(curiosityLabel, elapsed);
  else for (const particle of curiosityParticles) {
    if (!particle.arrived) {
      const progress = clampCuriosity((now - particle.start) / 1150, 0, 1);
      const eased = progress * progress * (3 - 2 * progress);
      particle.x = particle.originX + (particle.targetX - particle.originX) * eased;
      particle.y = particle.originY + (particle.targetY - particle.originY) * eased;
      particle.element.style.opacity = String(Math.min(1, progress * 1.35));
      if (progress === 1) {
        particle.arrived = true;
        particle.settledAt = now;
      }
      placeCuriosity(particle);
    } else moveCuriosity(particle, elapsed * Math.min(1, (now - particle.settledAt) / 900));
  }
  curiosityFrame = requestAnimationFrame(animateCuriosities);
}

function startCuriosityMotion() {
  if (curiosityFrame || curiosityMotionPreference.matches || document.body.dataset.route !== 'about') return;
  curiosityLastTime = performance.now();
  curiosityFrame = requestAnimationFrame(animateCuriosities);
}

function stopCuriosityMotion() {
  cancelAnimationFrame(curiosityFrame);
  curiosityFrame = 0;
}

function resetCuriosities() {
  clearTimeout(curiosityPopTimer);
  curiosityMode = 'label';
  curiosityParticles = [];
  curiosityTrigger.hidden = false;
  curiosityTrigger.classList.remove('is-popping');
  curiosityTrigger.setAttribute('aria-expanded', 'false');
  curiosityWords.hidden = true;
  for (const term of curiosityTerms) term.style.opacity = '';
}

function enterCuriosities() {
  resetCuriosities();
  curiosityLabel.width = curiosityTrigger.offsetWidth;
  curiosityLabel.height = curiosityTrigger.offsetHeight;
  const bounds = curiosityBounds(curiosityLabel);
  curiosityLabel.x = clampCuriosity(innerWidth * .1578, bounds.minX, bounds.maxX);
  curiosityLabel.y = clampCuriosity(innerHeight * .4639, bounds.minY, bounds.maxY);
  placeCuriosity(curiosityLabel);
  startCuriosityMotion();
}

function burstCuriosities() {
  if (curiosityMode !== 'label') return;
  const label = curiosityTrigger.getBoundingClientRect();
  const centerX = label.left + label.width / 2;
  const centerY = label.top + label.height / 2;
  curiosityMode = 'words';
  curiosityTrigger.setAttribute('aria-expanded', 'true');
  curiosityTrigger.classList.add('is-popping');
  curiosityWords.hidden = false;
  const now = performance.now();
  curiosityParticles = curiosityTerms.map((element, index) => {
    const particle = {
      element,
      width: element.offsetWidth,
      height: element.offsetHeight,
      x: 0, y: 0,
      vx: (index % 2 ? -1 : 1) * (18 + index * 3),
      vy: (index % 3 ? 1 : -1) * (16 + index * 2),
      start: now + index * 12,
      arrived: false
    };
    particle.originX = centerX - particle.width / 2;
    particle.originY = centerY - particle.height / 2;
    const target = curiosityDestination(particle, index);
    particle.targetX = target.x;
    particle.targetY = target.y;
    particle.x = particle.originX;
    particle.y = particle.originY;
    element.style.opacity = '0';
    placeCuriosity(particle);
    return particle;
  });
  if (curiosityMotionPreference.matches) {
    for (const particle of curiosityParticles) {
      particle.x = particle.targetX;
      particle.y = particle.targetY;
      particle.arrived = true;
      particle.settledAt = now;
      particle.element.style.opacity = '1';
      placeCuriosity(particle);
    }
  } else startCuriosityMotion();
  curiosityPopTimer = setTimeout(() => {
    curiosityTrigger.hidden = true;
    curiosityWords.focus();
  }, curiosityMotionPreference.matches ? 0 : 420);
}

function cvItemKey(item) {
  const section = item.closest('.cv-group').className.match(/\bcv-(projects|research)\b/)[1];
  return `${section}:${item.querySelector('h3').textContent.trim()}`;
}

function applyCvFilters() {
  for (const group of cvFilterGroups) {
    let visible = 0;
    for (const item of group.querySelectorAll('.cv-entry, .cv-project')) {
      const tags = window.CV_TAGS?.[cvItemKey(item)] || [];
      item.hidden = selectedCvTags.size !== allCvTags.length && !tags.some(tag => selectedCvTags.has(tag));
      if (!item.hidden) visible++;
    }
    group.hidden = visible === 0;
  }
  for (const button of cvFilterButtons) {
    const selected = selectedCvTags.has(button.dataset.cvFilter);
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = `[${selected ? '-' : '+'}] ${button.dataset.cvLabel}`;
  }
  cvScrollPanels.forEach(panel => {
    panel.scrollTop = 0;
    updateCvBlockOpacity(panel);
  });
  queueGridGuides();
}

function animateRoute(view) {
  clearTimeout(entranceTimer);
  document.querySelectorAll('.route-enter').forEach(item => item.classList.remove('route-enter'));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const isVisible = item => {
    if (item.hidden || item.closest('[hidden]')) return false;
    const rect = item.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return false;
    const panel = item.closest('.cv-left-column, .cv-right-column');
    if (!panel) return true;
    const bounds = panel.getBoundingClientRect();
    return rect.bottom > bounds.top && rect.top < bounds.bottom;
  };
  const shown = [];
  const addLane = (items, start, step) => [...items].filter(isVisible).forEach((item, index) => {
    item.style.setProperty('--enter-delay', `${start + Math.min(index, 12) * step}ms`);
    item.classList.add('route-enter');
    shown.push(item);
  });
  if (view.dataset.view === 'cv') {
    addLane(view.querySelectorAll('.cv-title, .cv-intro h2, .cv-disciplines li, .cv-download'), 0, 48);
    addLane(view.querySelectorAll('.cv-left-column .cv-group > h2, .cv-left-column .cv-entry'), 390, 75);
    addLane(view.querySelectorAll('.cv-right-column .cv-group > h2, .cv-right-column .cv-project, .cv-right-column .cv-entry'), 390, 75);
  } else if (view.dataset.view === 'works') {
    addLane(view.querySelectorAll('.project-trigger'), 0, 85);
    addLane(view.querySelectorAll('.project-navigation'), 0, 85);
  } else {
    addLane(view.querySelectorAll('.about-mark, .about-title, .about-bio__intro p'), 0, 75);
  }
  entranceTimer = setTimeout(() => shown.forEach(item => item.classList.remove('route-enter')), 1850);
}

function updateAboutBio() {
  const photoMode = document.body.dataset.route === 'about' && aboutGallery.getBoundingClientRect().top <= 0;
  aboutBio.classList.toggle('is-photo-mode', photoMode);
  aboutBioIntro.setAttribute('aria-hidden', String(photoMode));
  aboutBioPhoto.setAttribute('aria-hidden', String(!photoMode));
}

function revealAboutGallery() {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    const galleryLeft = aboutGallery.getBoundingClientRect().left;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const column = Math.max(0, Math.min(4, Math.round((entry.boundingClientRect.left - galleryLeft) / (entry.boundingClientRect.width + 8))));
      entry.target.style.setProperty('--gallery-delay', `${column * 45}ms`);
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: .01 });
  aboutGallery.classList.add('is-ready');
  aboutGallery.querySelectorAll('li').forEach(item => observer.observe(item));
}

function showRoute() {
  const route = location.hash.slice(1).toLowerCase();
  const selected = routes.has(route) ? route : 'works';
  if (document.body.dataset.route && document.body.dataset.route !== selected) window.scrollTo(0, 0);
  document.body.dataset.route = selected;
  if (selected !== 'works') worksEmblem.classList.remove('is-wiped');
  if (selected !== 'about') {
    stopCuriosityMotion();
    resetCuriosities();
  }
  customCursor.classList.remove('is-visible', 'is-about-note', 'is-about-action');
  for (const view of views) view.hidden = view.dataset.view !== selected;
  aboutCuriosities.hidden = selected !== 'about';
  if (selected === 'about') enterCuriosities();
  for (const link of navLinks) {
    if (link.dataset.nav === selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (selected === 'works') alignDetails();
  document.title = `${selected.toUpperCase()} — Chaebin Lee`;
  updateAboutBio();
  animateRoute(views.find(view => view.dataset.view === selected));
  queueGridGuides(1850);
}

function showProject(index, expanded = false) {
  activeProject = Math.max(0, Math.min(projectItems.length - 1, index));
  projectExpanded = expanded;
  for (const [itemIndex, item] of projectItems.entries()) {
    const selected = itemIndex === activeProject;
    const open = selected && projectExpanded;
    item.classList.toggle('is-active', selected);
    item.classList.toggle('is-open', open);
    const trigger = item.querySelector('.project-trigger');
    if (itemIndex === 0) trigger.setAttribute('aria-expanded', String(open));
    else trigger.setAttribute('aria-pressed', String(open));
  }
  const echoOpen = activeProject === 0 && projectExpanded;
  echoDetails.classList.toggle('is-open', echoOpen);
  echoDetails.setAttribute('aria-hidden', String(!echoOpen));
  previousButton.disabled = activeProject === 0;
  nextButton.disabled = activeProject === projectItems.length - 1;
  queueGridGuides(450);
}

function alignDetails() {
  const item = projectItems[0].getBoundingClientRect();
  const title = echoTitle.getBoundingClientRect();
  const zip = echoZip.getBoundingClientRect();
  if (!item.width || !title.width || !zip.width) return;
  echoDetails.style.setProperty('--detail-left', `${title.right - item.left}px`);
  echoDetails.style.setProperty('--detail-right', `${item.right - zip.left}px`);
}

function projectCursorLabel(trigger) {
  return trigger.getAttribute('aria-expanded') === 'true' || trigger.getAttribute('aria-pressed') === 'true' ? '[-]' : '[+]';
}

function isDesktopCv() {
  return document.body.dataset.route === 'cv' && window.innerWidth > 1200;
}

function isAtScrollEnd(panel) {
  return panel.scrollTop >= panel.scrollHeight - panel.clientHeight - 2;
}

function updateCvBlockOpacity(panel) {
  const desktop = isDesktopCv();
  const bounds = panel.getBoundingClientRect();
  for (const block of panel.querySelectorAll('.cv-entry, .cv-project')) {
    if (!desktop) {
      block.style.removeProperty('--block-opacity');
      continue;
    }
    const top = block.getBoundingClientRect().top;
    const leaving = Math.min(1, Math.max(0, (top - bounds.top + 24) / 36));
    const entering = Math.min(1, Math.max(0, (bounds.bottom - top) / 48));
    block.style.setProperty('--block-opacity', Math.min(leaving, entering).toFixed(3));
  }
}

for (const panel of cvScrollPanels) {
  let lastWheelAt = 0;
  let wrapLocked = false;
  let releaseTimer;
  let opacityFrame;

  panel.addEventListener('scroll', () => {
    if (opacityFrame) return;
    opacityFrame = requestAnimationFrame(() => {
      opacityFrame = 0;
      updateCvBlockOpacity(panel);
    });
  }, { passive: true });

  panel.addEventListener('wheel', (event) => {
    if (!isDesktopCv()) return;
    const now = performance.now();
    const nextGesture = now - lastWheelAt > 240;
    lastWheelAt = now;

    if (wrapLocked) {
      event.preventDefault();
      clearTimeout(releaseTimer);
      releaseTimer = setTimeout(() => { wrapLocked = false; }, 180);
      return;
    }
    if (event.deltaY <= 0 || !nextGesture || !isAtScrollEnd(panel)) return;

    event.preventDefault();
    wrapLocked = true;
    panel.scrollTop = 0;
    releaseTimer = setTimeout(() => { wrapLocked = false; }, 180);
  }, { passive: false });

  panel.addEventListener('keydown', (event) => {
    if (!isDesktopCv() || !['ArrowDown', 'PageDown', ' '].includes(event.key) || !isAtScrollEnd(panel)) return;
    event.preventDefault();
    panel.scrollTop = 0;
  });
}

for (const button of cvFilterButtons) {
  button.dataset.cvLabel = button.textContent.replace(/^\[[+-]\]\s*/, '');
  button.addEventListener('click', () => {
    const tag = button.dataset.cvFilter;
    if (selectedCvTags.size === allCvTags.length) {
      selectedCvTags.clear();
      selectedCvTags.add(tag);
    } else if (selectedCvTags.has(tag) && selectedCvTags.size === 1) {
      allCvTags.forEach(value => selectedCvTags.add(value));
    } else if (selectedCvTags.has(tag)) {
      selectedCvTags.delete(tag);
    } else {
      selectedCvTags.add(tag);
    }
    const columns = document.querySelector('.cv-columns');
    columns.classList.add('is-filtering');
    clearTimeout(filterTimer);
    filterTimer = setTimeout(() => {
      applyCvFilters();
      requestAnimationFrame(() => columns.classList.remove('is-filtering'));
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160);
  });
}

for (const link of document.querySelectorAll('[data-cv-pdf]')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    window.downloadCvPdf(link.dataset.cvPdf, selectedCvTags);
  });
}

for (const [index, item] of projectItems.entries()) {
  const trigger = item.querySelector('.project-trigger');
  trigger.addEventListener('click', (event) => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && event.detail > 0) return;
    showProject(index, index === activeProject ? !projectExpanded : true);
    customCursor.textContent = projectCursorLabel(trigger);
  });
}
for (const button of [previousButton, nextButton]) {
  button.addEventListener('click', () => showProject(activeProject + Number(button.dataset.step), true));
}
curiosityTrigger.addEventListener('click', burstCuriosities);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || curiosityMode !== 'words' || document.body.dataset.route !== 'about') return;
  resetCuriosities();
  curiosityTrigger.focus();
  startCuriosityMotion();
});
curiosityMotionPreference.addEventListener('change', () => {
  if (curiosityMotionPreference.matches) {
    stopCuriosityMotion();
    for (const particle of curiosityParticles) {
      particle.x = particle.targetX;
      particle.y = particle.targetY;
      particle.arrived = true;
      particle.settledAt = performance.now();
      particle.element.style.opacity = '1';
      placeCuriosity(particle);
    }
  } else startCuriosityMotion();
});
window.addEventListener('hashchange', showRoute);
window.addEventListener('hashchange', () => cvScrollPanels.forEach(updateCvBlockOpacity));
window.addEventListener('resize', () => {
  alignDetails();
  updateAboutBio();
  cvScrollPanels.forEach(updateCvBlockOpacity);
  curiosityLabel.width = curiosityTrigger.offsetWidth;
  curiosityLabel.height = curiosityTrigger.offsetHeight;
  if (curiosityMode === 'label') {
    const bounds = curiosityBounds(curiosityLabel);
    curiosityLabel.x = clampCuriosity(curiosityLabel.x, bounds.minX, bounds.maxX);
    curiosityLabel.y = clampCuriosity(curiosityLabel.y, bounds.minY, bounds.maxY);
    placeCuriosity(curiosityLabel);
  } else for (const [index, particle] of curiosityParticles.entries()) {
    particle.width = particle.element.offsetWidth;
    particle.height = particle.element.offsetHeight;
    const bounds = curiosityBounds(particle);
    const target = curiosityDestination(particle, index);
    particle.targetX = target.x;
    particle.targetY = target.y;
    particle.x = clampCuriosity(particle.x, bounds.minX, bounds.maxX);
    particle.y = clampCuriosity(particle.y, bounds.minY, bounds.maxY);
    placeCuriosity(particle);
  }
  queueGridGuides();
});
document.fonts?.ready.then(() => {
  alignDetails();
  queueGridGuides();
});
document.addEventListener('scroll', () => {
  updateAboutBio();
  queueGridGuides();
}, { capture: true, passive: true });
document.addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'g' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
  gridGuides.hidden = !gridGuides.hidden;
  if (gridGuides.hidden) {
    cancelAnimationFrame(gridGuideFrame);
    gridGuideFrame = 0;
    gridGuideUntil = 0;
  } else {
    queueGridGuides(1850);
  }
});

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.documentElement.classList.add('has-custom-cursor');
  document.addEventListener('pointermove', (event) => {
    const target = event.target;
    const trigger = target.closest('.project-trigger');
    const aboutBrand = document.body.dataset.route === 'about' && target.closest('.about-brand');
    const aboutAction = document.body.dataset.route === 'about' && target.closest('.about-curiosities__trigger');
    worksEmblem.classList.toggle('is-wiped', document.body.dataset.route === 'works' && !!target.closest('.project-trigger, .project-details, .project-navigation'));
    if (!document.querySelector('[data-view="works"]').hidden) {
      if (trigger) {
        const index = Number(trigger.closest('[data-project]').dataset.project);
        if (index !== activeProject || !projectExpanded) showProject(index, true);
      } else if (!target.closest('.project-details, .project-navigation') && projectExpanded) {
        showProject(activeProject, false);
      }
    }
    customCursor.classList.add('is-visible');
    customCursor.classList.toggle('is-about-note', !!aboutBrand);
    customCursor.classList.toggle('is-about-action', !!aboutAction);
    if (aboutBrand) {
      const x = Math.max(16, Math.min(event.clientX + 18, innerWidth - 243));
      customCursor.style.transform = `translate3d(${x}px, ${event.clientY + 10}px, 0)`;
    } else if (aboutAction) {
      const x = Math.min(event.clientX + 14, innerWidth - 65);
      customCursor.style.transform = `translate3d(${x}px, ${event.clientY + 18}px, 0)`;
    } else {
      customCursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    }
    if (aboutBrand) customCursor.textContent = 'CHAEP.ZIP is both an archive and a home.\nFEEL FREE TO UNPACK';
    else if (aboutAction) customCursor.textContent = 'UNPACK';
    else if (trigger) customCursor.textContent = projectCursorLabel(trigger);
    else if (target.closest('[data-step="-1"]')) customCursor.textContent = '←';
    else if (target.closest('[data-step="1"]')) customCursor.textContent = '→';
    else if (target.closest('a')) customCursor.textContent = '↗';
    else customCursor.textContent = '+';
  });
  document.addEventListener('pointerleave', () => {
    customCursor.classList.remove('is-visible');
    customCursor.classList.remove('is-about-note', 'is-about-action');
    worksEmblem.classList.remove('is-wiped');
    if (!document.querySelector('[data-view="works"]').hidden && projectExpanded) showProject(activeProject, false);
  });
}

revealAboutGallery();
showRoute();
showProject(0, false);
alignDetails();
applyCvFilters();
cvScrollPanels.forEach(updateCvBlockOpacity);
const gridParam = new URLSearchParams(location.search).get('grid');
gridGuides.hidden = gridParam !== '1';
queueGridGuides(1850);
