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
const cvScrollPanels = [...document.querySelectorAll('.cv-left-column, .cv-right-column')];

let activeProject = 0;
let projectExpanded = false;

function showRoute() {
  const route = location.hash.slice(1).toLowerCase();
  const selected = routes.has(route) ? route : 'works';
  document.body.dataset.route = selected;
  for (const view of views) view.hidden = view.dataset.view !== selected;
  for (const link of navLinks) {
    if (link.dataset.nav === selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = `${selected.toUpperCase()} — Chaebin Lee`;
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
}

function alignDetails() {
  const item = projectItems[0].getBoundingClientRect();
  const title = echoTitle.getBoundingClientRect();
  const zip = echoZip.getBoundingClientRect();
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
window.addEventListener('hashchange', showRoute);
window.addEventListener('hashchange', () => cvScrollPanels.forEach(updateCvBlockOpacity));
window.addEventListener('resize', () => {
  alignDetails();
  cvScrollPanels.forEach(updateCvBlockOpacity);
});
document.fonts?.ready.then(alignDetails);

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.documentElement.classList.add('has-custom-cursor');
  document.addEventListener('pointermove', (event) => {
    const target = event.target;
    const trigger = target.closest('.project-trigger');
    if (!document.querySelector('[data-view="works"]').hidden) {
      if (trigger) {
        const index = Number(trigger.closest('[data-project]').dataset.project);
        if (index !== activeProject || !projectExpanded) showProject(index, true);
      } else if (!target.closest('.project-details, .project-navigation') && projectExpanded) {
        showProject(activeProject, false);
      }
    }
    customCursor.classList.add('is-visible');
    customCursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    if (trigger) customCursor.textContent = projectCursorLabel(trigger);
    else if (target.closest('[data-step="-1"]')) customCursor.textContent = '←';
    else if (target.closest('[data-step="1"]')) customCursor.textContent = '→';
    else if (target.closest('a')) customCursor.textContent = '↗';
    else customCursor.textContent = '+';
  });
  document.addEventListener('pointerleave', () => {
    customCursor.classList.remove('is-visible');
    if (!document.querySelector('[data-view="works"]').hidden && projectExpanded) showProject(activeProject, false);
  });
}

showRoute();
showProject(0, false);
alignDetails();
cvScrollPanels.forEach(updateCvBlockOpacity);
