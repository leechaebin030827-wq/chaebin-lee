// Render both the live page and the detached document used by the CMS.
function renderArchive(root) {
  const { cv, galleries, tags } = ARCHIVE;
  function el(tag, className, text) {
    const node = root.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function cvEntry(entry) {
    const item = entry.location ? el('article', 'cv-project') : el('div', 'cv-entry');
    const content = entry.url ? el('a', 'cv-experience__link') : item;
    if (entry.url) {
      Object.assign(content, { href: entry.url, target: '_blank', rel: 'noopener noreferrer' });
      content.dataset.cursorLabel = 'VISIT WEBSITE';
      content.setAttribute('aria-label', entry.linkLabel);
      item.append(content);
    }
    if (entry.location) {
      const meta = el('div', 'cv-project__meta');
      meta.append(el('span', '', entry.date), el('span', '', entry.location));
      content.append(meta);
    } else if (entry.date) content.append(el('span', 'cv-date', entry.date));
    content.append(el('h3', '', entry.title), el('p', '', entry.copy));
    return item;
  }

  for (const section of root.querySelectorAll('[data-cv-group]')) {
    const key = section.dataset.cvGroup;
    const heading = el('h2');
    heading.id = 'cv-' + key + '-title';
    heading.append(el('span', '', cv[key].title));
    const body = el('div', 'cv-group__body');
    body.append(...cv[key].entries.map(cvEntry));
    section.replaceChildren(heading, body);
  }
  root.querySelector('.cv-disciplines').replaceChildren(...Object.entries(tags).map(([id, name]) => {
    const item = el('li');
    const button = el('button', '', '[-] ' + name);
    button.type = 'button';
    button.dataset.cvFilter = id;
    button.setAttribute('aria-pressed', 'true');
    item.append(button);
    return item;
  }));
  root.querySelector('.cv-mobile-download').replaceChildren(
    ...Array.from(root.querySelectorAll('#cv-download-options a'), link => link.cloneNode(true))
  );

  for (const grid of root.querySelectorAll('[data-gallery]')) {
    const key = grid.dataset.gallery;
    const { path, items, thumbnail, label, cropRatios } = galleries[key];
    const videoCount = items.filter(([name]) => name.endsWith('.mp4')).length;
    let photos = 0, videos = 0;
    grid.replaceChildren();
    items.forEach(([name, width, height]) => {
      const isVideo = name.endsWith('.mp4');
      const media = el(isVideo ? 'video' : 'img');
      if (isVideo) {
        Object.assign(media, { defaultMuted: true, muted: true, loop: true, playsInline: true, preload: 'none',
          poster: path + name.replace('.mp4', '-poster.jpg') });
        media.setAttribute('aria-label', label + ' video ' + ++videos + ' of ' + videoCount);
      } else {
        if (cropRatios?.[name]) {
          media.dataset.crop = cropRatios[name];
          media.style.setProperty('--crop-ratio', media.dataset.crop);
        }
        media.alt = label + ' photograph ' + ++photos + ' of ' + (items.length - videoCount);
        media.loading = 'lazy';
        media.decoding = 'async';
        if (thumbnail && thumbnail.width < width) {
          media.sizes = 'auto, 100vw';
          media.srcset = `${path}${thumbnail.folder}${name} ${thumbnail.width}w, ${path}${name} ${width}w`;
        }
      }
      Object.assign(media, { width, height, src: path + name });
      if (grid.matches('ol, ul')) {
        const item = el('li');
        item.append(media);
        grid.append(item);
      } else {
        const item = el('div', 'project-photo-item');
        item.append(media);
        grid.append(item);
      }
    });
  }
}
if (document.querySelector('.cv-view')) renderArchive(document);
