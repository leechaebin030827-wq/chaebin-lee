// The same artwork and text feed the pointer and its CMS specimens.
const cursorLabels = {
  open: '[+]', close: '[-]', unpack: 'UNPACK',
  note: 'CHAEP.ZIP is both an archive and a home.\nFEEL FREE TO UNPACK'
};
const cursorIcons = {
  arrow: `<svg class="custom-cursor__arrow" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M-1.83102e-05 -0.000469971L19.4738 7.33959L11.1121 11.1116L7.34007 19.4734L-1.83102e-05 -0.000469971Z" fill="currentColor" />
      </svg>`,
  square: `<svg class="custom-cursor__square" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="15" height="15" fill="currentColor" />
      </svg>`,
};
document.querySelector('.custom-cursor')?.insertAdjacentHTML('afterbegin', cursorIcons.arrow + cursorIcons.square);

for (const stage of document.querySelectorAll('[data-cursor-specimen]')) {
  const key = stage.dataset.cursorSpecimen;
  if (cursorIcons[key]) {
    stage.innerHTML = cursorIcons[key];
    stage.firstElementChild.setAttribute('aria-label', key === 'arrow' ? '기본 화살표 커서' : '정사각형 커서');
  } else {
    const [line, next] = cursorLabels[key].split('\n');
    stage.firstElementChild.append(line);
    if (next) stage.firstElementChild.append(document.createElement('br'), next);
  }
  const style = getComputedStyle(stage.firstElementChild);
  const weight = style.fontWeight === siteMetrics('font-weight-medium').toString() ? 'Medium' : style.fontWeight;
  const metric = cursorIcons[key]
    ? parseFloat(style.width) + ' × ' + parseFloat(style.height) + ' SVG'
    : style.fontSize + ' ' + weight;
  stage.nextElementSibling.querySelector('p').append(metric + (key === 'note' ? ', 두 줄' : ''));
}
