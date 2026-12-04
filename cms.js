const TAGS = [
  ['ux-design', 'UX Design'],
  ['creative-technology', 'Creative Technology'],
  ['physical-ai', 'Physical AI'],
  ['web-development', 'Web Development'],
  ['research', 'Research']
];
const GROUPS = [
  ['exhibitions', 'Exhibitions'],
  ['projects', 'Projects'],
  ['research', 'Research'],
  ['activities', 'Activities & Workshops']
];
const groupRoot = document.getElementById('cms-groups');
const status = document.getElementById('cms-status');
const search = document.getElementById('cms-search');
const count = document.getElementById('cms-count');
let savedTags = structuredClone(window.CV_TAGS || {});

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
    section.className = 'cms-section';
    const heading = document.createElement('h2');
    heading.textContent = label;
    section.append(heading);
    for (const item of sourceGroup.querySelectorAll('.cv-entry, .cv-project')) {
      const title = item.querySelector('h3').textContent.trim();
      const key = `${slug}:${title}`;
      const row = document.createElement('div');
      row.className = 'cms-item';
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

async function loadContent() {
  try {
    const response = await fetch('index.html', { cache: 'no-store' });
    if (!response.ok) throw new Error('CV 파일을 열 수 없습니다.');
    renderItems(new DOMParser().parseFromString(await response.text(), 'text/html'));
    status.textContent = '태그를 선택한 뒤 저장하세요.';
  } catch (error) {
    status.textContent = `${error.message} 터미널에서 python3 cms_server.py를 실행해 주세요.`;
  }
}

function collectTags() {
  const result = {};
  for (const row of groupRoot.querySelectorAll('.cms-item')) {
    result[row.dataset.key] = [...row.querySelectorAll('input:checked')].map(input => input.value);
  }
  return result;
}

document.getElementById('cms-save').addEventListener('click', async () => {
  const next = collectTags();
  status.textContent = '저장 중...';
  try {
    const response = await fetch('/api/tags', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next)
    });
    if (!response.ok) throw new Error('저장 서버에 연결할 수 없습니다.');
    savedTags = structuredClone(next);
    window.CV_TAGS = next;
    status.textContent = '저장했습니다. CV 미리보기를 새로고침하면 필터와 PDF에 적용됩니다.';
  } catch (error) {
    status.textContent = `${error.message} 터미널에서 python3 cms_server.py를 실행해 주세요.`;
  }
});
document.getElementById('cms-reset').addEventListener('click', () => {
  for (const row of groupRoot.querySelectorAll('.cms-item')) {
    for (const input of row.querySelectorAll('input')) input.checked = (savedTags[row.dataset.key] || []).includes(input.value);
  }
  status.textContent = '저장되지 않은 변경을 취소했습니다.';
});
search.addEventListener('input', refreshCount);
loadContent();
