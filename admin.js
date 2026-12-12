const rootStyles = getComputedStyle(document.documentElement);
const token = name => rootStyles.getPropertyValue(name).trim();

for (const swatch of document.querySelectorAll('.admin-swatch[data-token]')) {
  const value = token(swatch.dataset.token);
  swatch.style.setProperty('--sample-color', value);
  swatch.querySelector('.admin-token-value').textContent = value;
}

const typeRows = [...document.querySelectorAll('[data-type-token]')];
for (const row of typeRows) row.querySelector('.admin-type-sample').style.fontSize = `var(${row.dataset.typeToken})`;
function updateTypeValues() {
  for (const row of typeRows) {
    row.querySelector('.admin-token-value').textContent = getComputedStyle(row.querySelector('.admin-type-sample')).fontSize;
  }
}
updateTypeValues();
let typeResizeFrame = 0;
window.addEventListener('resize', () => {
  cancelAnimationFrame(typeResizeFrame);
  typeResizeFrame = requestAnimationFrame(updateTypeValues);
}, { passive: true });

for (const row of document.querySelectorAll('[data-space-token]')) {
  const value = token(row.dataset.spaceToken);
  row.style.setProperty('--space-width', value);
  row.querySelector('.admin-token-value').textContent = value;
}

for (const element of document.querySelectorAll('[data-token-value]')) {
  element.textContent = token(element.dataset.tokenValue).toUpperCase();
}

const indexLinks = [...document.querySelectorAll('.admin-index a')];
const sections = [...document.querySelectorAll('.admin-section')];
const sectionObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const link of indexLinks) {
      if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
}, { rootMargin: '-15% 0px -70% 0px' });
sections.forEach(section => sectionObserver.observe(section));
