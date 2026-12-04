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

let activeProject = 0;
let echoExpanded = true;

function showRoute() {
  const route = location.hash.slice(1).toLowerCase();
  const selected = routes.has(route) ? route : 'works';
  for (const view of views) view.hidden = view.dataset.view !== selected;
  for (const link of navLinks) {
    if (link.dataset.nav === selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = `${selected.toUpperCase()} — Chaebin Lee`;
}

function showProject(index) {
  activeProject = Math.max(0, Math.min(projectItems.length - 1, index));
  for (const [itemIndex, item] of projectItems.entries()) {
    const selected = itemIndex === activeProject;
    item.classList.toggle('is-active', selected);
    const trigger = item.querySelector('.project-trigger');
    if (itemIndex === 0) trigger.setAttribute('aria-expanded', String(selected && echoExpanded));
    else trigger.setAttribute('aria-pressed', String(selected));
  }
  echoDetails.hidden = activeProject !== 0 || !echoExpanded;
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

for (const [index, item] of projectItems.entries()) {
  const trigger = item.querySelector('.project-trigger');
  trigger.addEventListener('click', () => {
    if (index === 0 && activeProject === 0) echoExpanded = !echoExpanded;
    else if (index === 0) echoExpanded = true;
    showProject(index);
    customCursor.textContent = projectCursorLabel(trigger);
  });
}
for (const button of [previousButton, nextButton]) {
  button.addEventListener('click', () => showProject(activeProject + Number(button.dataset.step)));
}
window.addEventListener('hashchange', showRoute);
window.addEventListener('resize', alignDetails);
document.fonts?.ready.then(alignDetails);

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.documentElement.classList.add('has-custom-cursor');
  document.addEventListener('pointermove', (event) => {
    customCursor.classList.add('is-visible');
    customCursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    const target = event.target;
    const trigger = target.closest('.project-trigger');
    if (trigger) customCursor.textContent = projectCursorLabel(trigger);
    else if (target.closest('[data-step="-1"]')) customCursor.textContent = '←';
    else if (target.closest('[data-step="1"]')) customCursor.textContent = '→';
    else if (target.closest('a')) customCursor.textContent = '↗';
    else customCursor.textContent = '+';
  });
  document.addEventListener('pointerleave', () => customCursor.classList.remove('is-visible'));
}

showRoute();
showProject(0);
alignDetails();
