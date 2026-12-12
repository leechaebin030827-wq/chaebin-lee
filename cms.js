const TAGS = [
  ['ux-design', 'UX Design'],
  ['creative-technology', 'Creative Technology'],
  ['physical-ai', 'Physical AI'],
  ['web-development', 'Web Development'],
  ['research', 'Research']
];
const GROUPS = [
  ['projects', 'Projects'],
  ['research', 'Research']
];
const groupRoot = document.getElementById('cms-groups');
const status = document.getElementById('cms-status');
const search = document.getElementById('cms-search');
const count = document.getElementById('cms-count');
const photoGrid = document.getElementById('cms-photo-grid');
const photoCount = document.getElementById('cms-gallery-count');
const captionGrid = document.getElementById('cms-caption-grid');
const aboutCaptionGrid = document.getElementById('cms-about-caption-grid');
const lieuGrid = document.getElementById('cms-lieu-grid');
const lieuCount = document.getElementById('cms-lieu-count');
const preview = document.getElementById('cms-preview');
const footer = document.querySelector('.cms-footer');
const saveButton = document.getElementById('cms-save');
const resetButton = document.getElementById('cms-reset');
let savedTags = structuredClone(window.CV_TAGS || {});
let savedPhotoOrder = [...(window.ABOUT_PHOTO_ORDER || [])];
let savedCaptions = structuredClone(window.PROJECT_ECHO_CAPTIONS || {});
let savedAboutCaptions = structuredClone(window.ABOUT_PHOTO_CAPTIONS || {});
let savedLieuGallery = structuredClone(window.LIEU_GALLERY_DATA || { hidden: [], captions: {} });
let photoSources = new Map();
let currentTab = 'tags';
let draggedPhoto = null;
let loadError = '';

function refreshCount() {
  const query = search.value.trim().toLocaleLowerCase();
  let visible = 0;
  for (const section of groupRoot.querySelectorAll('.cms-section')) {
    let sectionVisible = 0;
    for (const item of section.querySelectorAll('.cms-item')) {
      item.hidden = !item.querySelector('h3').textContent.toLocaleLowerCase().includes(query);
      if (!item.hidden) { visible++; sectionVisible++; }
    }
    section.hidden = sectionVisible === 0;
  }
  count.textContent = `${visible}개 항목`;
}

function renderItems(source) {
  groupRoot.replaceChildren();
  for (const [slug, label] of GROUPS) {
    const sourceGroup = source.querySelector(`.cv-${slug}`);
    const section = document.createElement('section');
    section.className = 'cms-section l-section';
    const heading = document.createElement('h2');
    heading.textContent = label;
    section.append(heading);
    for (const item of sourceGroup.querySelectorAll('.cv-entry, .cv-project')) {
      const title = item.querySelector('h3').textContent.trim();
      const key = `${slug}:${title}`;
      const row = document.createElement('div');
      row.className = 'cms-item l-grid';
      row.dataset.key = key;
      const info = document.createElement('div');
      const name = document.createElement('h3');
      name.textContent = title;
      const date = document.createElement('small');
      date.textContent = item.querySelector('.cv-date, .cv-project__meta span')?.textContent.trim() || '';
      info.append(name, date);
      const controls = document.createElement('div');
      controls.className = 'cms-tags';
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', `${title} 태그`);
      for (const [tag, tagLabel] of TAGS) {
        const choice = document.createElement('label');
        choice.className = 'cms-tag';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.value = tag;
        input.checked = (savedTags[key] || []).includes(tag);
        const text = document.createElement('span');
        text.textContent = tagLabel;
        choice.append(input, text);
        controls.append(choice);
      }
      row.append(info, controls);
      section.append(row);
    }
    groupRoot.append(section);
  }
  refreshCount();
}

function photoOrder() {
  return [...photoGrid.querySelectorAll('.cms-photo')].map(item => Number(item.dataset.id));
}

function refreshPhotoNumbers() {
  for (const [index, item] of [...photoGrid.children].entries()) {
    item.querySelector('.cms-photo__number').textContent = String(index + 1).padStart(2, '0');
    item.setAttribute('aria-label', `${index + 1}번 사진, 원본 ${item.dataset.id}번`);
  }
  photoCount.textContent = `${photoGrid.children.length}장`;
}

function renderPhotos(source) {
  const images = [...source.querySelectorAll('.about-gallery img')];
  photoSources = new Map(images.map(image => {
    const id = Number(image.getAttribute('src').match(/photo-(\d{3})\.jpg$/)?.[1]);
    return [id, { src: image.getAttribute('src'), alt: image.alt }];
  }));
  const sourceOrder = [...photoSources.keys()];
  const validOrder = [];
  const seen = new Set();
  for (const id of [...savedPhotoOrder, ...sourceOrder]) {
    if (photoSources.has(id) && !seen.has(id)) {
      validOrder.push(id);
      seen.add(id);
    }
  }
  savedPhotoOrder = validOrder;
  photoGrid.replaceChildren(...savedPhotoOrder.map(id => {
    const item = document.createElement('li');
    item.className = 'cms-photo ui-card';
    item.dataset.variant = 'interactive';
    item.dataset.id = id;
    item.draggable = true;
    const image = document.createElement('img');
    image.src = photoSources.get(id).src;
    image.alt = photoSources.get(id).alt;
    image.loading = 'lazy';
    image.draggable = false;
    const meta = document.createElement('div');
    meta.className = 'cms-photo__meta';
    const number = document.createElement('span');
    number.className = 'cms-photo__number';
    const file = document.createElement('span');
    file.className = 'cms-photo__file';
    file.textContent = `PHOTO ${String(id).padStart(3, '0')}`;
    meta.append(number, file);
    const controls = document.createElement('div');
    controls.className = 'cms-photo__controls';
    for (const [direction, label, symbol] of [[-1, '앞 순서로 이동', '←︎'], [1, '뒤 순서로 이동', '→︎']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.move = direction;
      button.setAttribute('aria-label', `${id}번 사진 ${label}`);
      button.textContent = symbol;
      controls.append(button);
    }
    item.append(image, meta, controls);
    return item;
  }));
  refreshPhotoNumbers();
}

function renderCaptionCards(source, selector, grid, saved, idPrefix) {
  const images = [...source.querySelectorAll(selector)];
  if (grid === aboutCaptionGrid) {
    const rank = new Map(savedPhotoOrder.map((id, index) => [id, index]));
    images.sort((a, b) => {
      const idA = Number(a.getAttribute('src').match(/photo-(\d{3})\.jpg$/)?.[1]);
      const idB = Number(b.getAttribute('src').match(/photo-(\d{3})\.jpg$/)?.[1]);
      return (rank.get(idA) ?? Infinity) - (rank.get(idB) ?? Infinity);
    });
  }
  grid.replaceChildren(...images.map((image, index) => {
    const filename = image.getAttribute('src').split('/').pop();
    const card = document.createElement('article');
    card.className = 'cms-caption-card l-grid ui-card';
    card.dataset.filename = filename;
    const previewImage = document.createElement('img');
    previewImage.src = image.getAttribute('src');
    previewImage.alt = image.alt;
    previewImage.loading = 'lazy';
    const fields = document.createElement('div');
    fields.className = 'cms-caption-card__fields';
    const label = document.createElement('label');
    label.htmlFor = `${idPrefix}-${index}`;
    label.textContent = `${String(index + 1).padStart(2, '0')} / ${filename}`;
    const input = document.createElement('textarea');
    input.id = label.htmlFor;
    input.maxLength = 500;
    input.placeholder = '코멘트 입력';
    input.value = saved[filename]?.korean || '';
    const display = document.createElement('p');
    display.className = 'cms-caption-card__display';
    display.textContent = input.value ? `표시 문구: ${input.value}` : '표시 문구 없음';
    fields.append(label, input, display);
    card.append(previewImage, fields);
    return card;
  }));
}

function renderCaptions(source) {
  renderCaptionCards(source, '.project-echo-gallery-section img', captionGrid, savedCaptions, 'cms-caption');
  renderCaptionCards(source, '.about-gallery img', aboutCaptionGrid, savedAboutCaptions, 'cms-about-caption');
}

function renderLieuGallery(source) {
  const media = [...source.querySelectorAll('.lieu-gallery-section .project-echo-photo-item img, .lieu-gallery-section .project-echo-photo-item video')];
  lieuGrid.replaceChildren(...media.map((entry, index) => {
    const filename = entry.getAttribute('src').split('/').pop();
    const card = document.createElement('article');
    card.className = 'cms-lieu-card ui-card';
    card.dataset.filename = filename;
    const previewImage = document.createElement('img');
    previewImage.src = entry.tagName === 'VIDEO' ? entry.getAttribute('poster') : entry.getAttribute('src');
    if (entry.tagName === 'IMG' && entry.hasAttribute('srcset')) {
      previewImage.srcset = entry.getAttribute('srcset');
      previewImage.sizes = '255px';
    }
    previewImage.alt = entry.alt || entry.getAttribute('aria-label') || filename;
    previewImage.loading = 'lazy';
    const info = document.createElement('div');
    info.className = 'cms-lieu-card__info';
    const title = document.createElement('strong');
    title.textContent = `${String(index + 1).padStart(2, '0')} / ${filename}${entry.tagName === 'VIDEO' ? ' · 영상' : ''}`;
    const toggle = document.createElement('label');
    toggle.className = 'cms-lieu-card__toggle';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = savedLieuGallery.hidden.includes(filename);
    const toggleText = document.createElement('span');
    toggleText.textContent = '갤러리에서 제외';
    toggle.append(checkbox, toggleText);
    info.append(title, toggle);
    if (entry.tagName === 'IMG') {
      const commentLabel = document.createElement('label');
      commentLabel.textContent = '확대 화면 코멘트';
      const textarea = document.createElement('textarea');
      textarea.maxLength = 500;
      textarea.placeholder = '코멘트 입력';
      textarea.value = savedLieuGallery.captions[filename]?.korean || '';
      commentLabel.append(textarea);
      info.append(commentLabel);
    }
    card.append(previewImage, info);
    return card;
  }));
  refreshLieuCount();
}

function refreshLieuCount() {
  const hidden = lieuGrid.querySelectorAll('input:checked').length;
  lieuCount.textContent = `전체 ${lieuGrid.children.length}개 · 제외 ${hidden}개`;
}

function collectLieuGallery() {
  const cards = [...lieuGrid.children];
  return {
    hidden: cards.filter(card => card.querySelector('input').checked).map(card => card.dataset.filename),
    captions: Object.fromEntries(cards.filter(card => card.querySelector('textarea')?.value.trim())
      .map(card => [card.dataset.filename, { korean: card.querySelector('textarea').value.trim() }]))
  };
}

function collectCaptions(grid) {
  return Object.fromEntries([...grid.children].map(card => [card.dataset.filename, card.querySelector('textarea').value.trim()]));
}

function setTab(tab) {
  currentTab = ['tags', 'gallery', 'about-captions', 'captions', 'lieu-gallery', 'cursors'].includes(tab) ? tab : 'tags';
  for (const button of document.querySelectorAll('[data-cms-tab]')) {
    const active = button.dataset.cmsTab === currentTab;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    document.getElementById(`cms-${button.dataset.cmsTab}-panel`).hidden = !active;
  }
  footer.hidden = currentTab === 'cursors';
  preview.href = currentTab === 'tags' ? 'index.html#cv' : currentTab === 'captions' ? 'index.html#project-echo' : currentTab === 'lieu-gallery' ? 'index.html#physical-ai-lieu' : 'index.html#about';
  preview.textContent = currentTab === 'tags' ? 'CV 미리보기 ↗︎' : currentTab === 'captions' ? 'Project ECHO 미리보기 ↗︎' : currentTab === 'lieu-gallery' ? 'LIEU 미리보기 ↗︎' : 'About 미리보기 ↗︎';
  saveButton.textContent = currentTab === 'gallery' ? '순서 저장' : currentTab === 'lieu-gallery' ? '갤러리 저장' : ['captions', 'about-captions'].includes(currentTab) ? '코멘트 저장' : '태그 저장';
  status.textContent = loadError || (currentTab === 'lieu-gallery' ? '제외할 항목과 사진 코멘트를 고른 뒤 갤러리 저장을 누르세요.' : currentTab === 'gallery' ? '사진을 드래그한 뒤 순서 저장을 누르세요.' : ['captions', 'about-captions'].includes(currentTab) ? '한국어 코멘트를 입력한 뒤 저장하세요.' : '태그를 선택한 뒤 저장하세요.');
}

async function loadContent() {
  try {
    const response = await fetch('index.html', { cache: 'no-store' });
    if (!response.ok) throw new Error('CV 파일을 열 수 없습니다.');
    const source = new DOMParser().parseFromString(await response.text(), 'text/html');
    renderItems(source);
    renderPhotos(source);
    renderCaptions(source);
    renderLieuGallery(source);
    setTab(location.hash.slice(1));
  } catch (error) {
    loadError = `${error.message} 터미널에서 python3 cms_server.py를 실행해 주세요.`;
    setTab(location.hash.slice(1));
  }
}

function collectTags() {
  const result = {};
  for (const row of groupRoot.querySelectorAll('.cms-item')) {
    result[row.dataset.key] = [...row.querySelectorAll('input:checked')].map(input => input.value);
  }
  return result;
}

saveButton.addEventListener('click', async () => {
  const gallery = currentTab === 'gallery';
  const aboutCaptions = currentTab === 'about-captions';
  const projectCaptions = currentTab === 'captions';
  const lieuGallery = currentTab === 'lieu-gallery';
  const captions = aboutCaptions || projectCaptions;
  const grid = aboutCaptions ? aboutCaptionGrid : captionGrid;
  const next = gallery ? photoOrder() : lieuGallery ? collectLieuGallery() : captions ? collectCaptions(grid) : collectTags();
  status.textContent = '저장 중...';
  try {
    const endpoint = gallery ? '/api/about-order' : lieuGallery ? '/api/lieu-gallery' : aboutCaptions ? '/api/about-captions' : projectCaptions ? '/api/project-echo-captions' : '/api/tags';
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next)
    });
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.error || '저장 서버에 연결할 수 없습니다.');
    }
    if (lieuGallery) {
      savedLieuGallery = structuredClone(next);
      window.LIEU_GALLERY_DATA = structuredClone(next);
      status.textContent = 'LIEU 갤러리를 저장했습니다. 미리보기를 새로고침하면 반영됩니다.';
    } else if (gallery) {
      savedPhotoOrder = [...next];
      window.ABOUT_PHOTO_ORDER = [...next];
      status.textContent = '사진 순서를 저장했습니다. About 미리보기를 새로고침하면 반영됩니다.';
    } else if (captions) {
      const result = await response.json();
      if (aboutCaptions) {
        savedAboutCaptions = structuredClone(result.captions);
        window.ABOUT_PHOTO_CAPTIONS = savedAboutCaptions;
      } else {
        savedCaptions = structuredClone(result.captions);
        window.PROJECT_ECHO_CAPTIONS = savedCaptions;
      }
      const saved = aboutCaptions ? savedAboutCaptions : savedCaptions;
      for (const card of grid.children) {
        const korean = saved[card.dataset.filename]?.korean;
        card.querySelector('.cms-caption-card__display').textContent = korean ? `표시 문구: ${korean}` : '표시 문구 없음';
      }
      status.textContent = `코멘트를 저장했습니다. ${aboutCaptions ? 'About' : 'Project ECHO'} 미리보기를 새로고침하면 적용됩니다.`;
    } else {
      savedTags = structuredClone(next);
      window.CV_TAGS = next;
      status.textContent = '저장했습니다. CV 미리보기를 새로고침하면 필터와 PDF에 적용됩니다.';
    }
  } catch (error) {
    status.textContent = error instanceof TypeError
      ? '저장 서버에 연결할 수 없습니다. 터미널에서 python3 cms_server.py를 실행해 주세요.'
      : error.message;
  }
});
resetButton.addEventListener('click', () => {
  if (currentTab === 'lieu-gallery') {
    for (const card of lieuGrid.children) {
      card.querySelector('input').checked = savedLieuGallery.hidden.includes(card.dataset.filename);
      const textarea = card.querySelector('textarea');
      if (textarea) textarea.value = savedLieuGallery.captions[card.dataset.filename]?.korean || '';
    }
    refreshLieuCount();
  } else if (currentTab === 'gallery') {
    const byId = new Map([...photoGrid.children].map(item => [Number(item.dataset.id), item]));
    photoGrid.replaceChildren(...savedPhotoOrder.map(id => byId.get(id)));
    refreshPhotoNumbers();
  } else if (currentTab === 'captions' || currentTab === 'about-captions') {
    const grid = currentTab === 'about-captions' ? aboutCaptionGrid : captionGrid;
    const saved = currentTab === 'about-captions' ? savedAboutCaptions : savedCaptions;
    for (const card of grid.children) card.querySelector('textarea').value = saved[card.dataset.filename]?.korean || '';
  } else {
    for (const row of groupRoot.querySelectorAll('.cms-item')) {
      for (const input of row.querySelectorAll('input')) input.checked = (savedTags[row.dataset.key] || []).includes(input.value);
    }
  }
  status.textContent = '저장되지 않은 변경을 취소했습니다.';
});

function clearDropTargets() {
  photoGrid.querySelectorAll('.drop-before, .drop-after').forEach(item => item.classList.remove('drop-before', 'drop-after'));
}

photoGrid.addEventListener('dragstart', event => {
  draggedPhoto = event.target.closest?.('.cms-photo');
  if (!draggedPhoto) return;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', draggedPhoto.dataset.id);
  requestAnimationFrame(() => draggedPhoto?.classList.add('is-dragging'));
});
photoGrid.addEventListener('dragover', event => {
  if (!draggedPhoto) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  clearDropTargets();
  const target = event.target.closest?.('.cms-photo');
  if (!target || target === draggedPhoto) return;
  const after = event.clientX > target.getBoundingClientRect().left + target.getBoundingClientRect().width / 2;
  target.classList.add(after ? 'drop-after' : 'drop-before');
});
photoGrid.addEventListener('drop', event => {
  if (!draggedPhoto) return;
  event.preventDefault();
  const target = event.target.closest?.('.cms-photo');
  if (target && target !== draggedPhoto) {
    photoGrid.insertBefore(draggedPhoto, target.classList.contains('drop-after') ? target.nextSibling : target);
  } else if (!target) photoGrid.append(draggedPhoto);
  clearDropTargets();
  refreshPhotoNumbers();
  status.textContent = '순서가 바뀌었습니다. 순서 저장을 눌러 적용하세요.';
});
photoGrid.addEventListener('dragend', () => {
  draggedPhoto?.classList.remove('is-dragging');
  draggedPhoto = null;
  clearDropTargets();
});
photoGrid.addEventListener('click', event => {
  const button = event.target.closest?.('[data-move]');
  if (!button) return;
  const item = button.closest('.cms-photo');
  const other = Number(button.dataset.move) < 0 ? item.previousElementSibling : item.nextElementSibling;
  if (!other) return;
  if (Number(button.dataset.move) < 0) photoGrid.insertBefore(item, other);
  else photoGrid.insertBefore(other, item);
  refreshPhotoNumbers();
  status.textContent = '순서가 바뀌었습니다. 순서 저장을 눌러 적용하세요.';
  button.focus();
});
document.querySelectorAll('[data-cms-tab]').forEach(button => button.addEventListener('click', () => {
  location.hash = button.dataset.cmsTab;
  setTab(button.dataset.cmsTab);
}));
window.addEventListener('hashchange', () => setTab(location.hash.slice(1)));
search.addEventListener('input', refreshCount);
lieuGrid.addEventListener('change', refreshLieuCount);
if (location.protocol === 'file:') {
  document.getElementById('cms-file-notice').hidden = false;
  loadError = '파일로 연 CMS에서는 사진을 불러오거나 저장할 수 없습니다. 위의 작동하는 CMS 링크를 여세요.';
  setTab(location.hash.slice(1));
} else loadContent();
