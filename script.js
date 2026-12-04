const routes = new Set(['about', 'works', 'cv']);
const navLinks = [...document.querySelectorAll('[data-nav]')];
const views = [...document.querySelectorAll('[data-view]')];
const projectItems = [...document.querySelectorAll('[data-project]')];
const previousButton = document.querySelector('[data-step="-1"]');
const nextButton = document.querySelector('[data-step="1"]');
const echoDetails = document.getElementById('echo-details');
const echoIndicator = document.querySelector('.project-indicator');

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
  echoIndicator.hidden = activeProject !== 0 || !echoExpanded;
  previousButton.disabled = activeProject === 0;
  nextButton.disabled = activeProject === projectItems.length - 1;
}

for (const [index, item] of projectItems.entries()) {
  item.querySelector('.project-trigger').addEventListener('click', () => {
    if (index === 0 && activeProject === 0) echoExpanded = !echoExpanded;
    else if (index === 0) echoExpanded = true;
    showProject(index);
  });
}
echoIndicator.addEventListener('click', () => {
  echoExpanded = false;
  showProject(0);
});
for (const button of [previousButton, nextButton]) {
  button.addEventListener('click', () => showProject(activeProject + Number(button.dataset.step)));
}
window.addEventListener('hashchange', showRoute);
showRoute();
showProject(0);
