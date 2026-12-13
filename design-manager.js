(function () {
  const design = window.TemplateDesign;
  const fields = design.fields;
  const projectGroups = [
    ['제목과 요약', ['titleTopGap', 'titleSize', 'titleTracking', 'summarySize', 'summaryTracking', 'summaryLeading']],
    ['본문과 소제목', ['headingSize', 'headingTracking', 'headingGap', 'bodySize', 'bodyTracking', 'bodyAlign', 'bodyLeading', 'paragraphGap', 'sectionGap']],
    ['공통 정보', ['relatedGap', 'detailsGap']]
  ];
  const groupsByTemplate = {
    reading: projectGroups, feature: projectGroups,
    about: [
      ['이름과 소개', ['aboutTitleSize', 'aboutTitleTracking', 'aboutTitleBioGap', 'aboutBioSize', 'aboutBioTracking', 'aboutBioAlign', 'aboutBioLeading', 'aboutParagraphGap']],
      ['연락처', ['aboutLinksSize', 'aboutLinksGap']]
    ],
    works: [
      ['프로젝트 목록', ['worksRowSize', 'worksRowTracking', 'worksRowLeading', 'worksRowGap']],
      ['펼친 프로젝트', ['worksDetailSize', 'worksDetailTracking', 'worksDetailLeading', 'worksDetailGap']]
    ],
    cv: [
      ['제목과 분야', ['cvTitleTopGap', 'cvTitleSize', 'cvIntroSize', 'cvIntroGap', 'cvTagSize']],
      ['경력과 프로젝트', ['cvGroupSize', 'cvEntryTitleSize', 'cvBodySize', 'cvBodyTracking', 'cvBodyLeading', 'cvEntryGap', 'cvGroupGap']]
    ]
  };
  const routes = { reading: 'project-echo', feature: 'savy', about: 'about', works: 'works', cv: 'cv' };
  const names = { reading: 'PROJECT ECHO', feature: 'SAVY', about: 'ABOUT', works: 'WORKS', cv: 'CV' };
  const scope = {
    reading: '적용: Project ECHO · The Embodied ECHO · Physical AI LIEU · LIEU Tools',
    feature: '적용: SAVY · On ECHO · LIEU Website. 본문 설정은 본문이 있는 SAVY에 표시됩니다.',
    about: '적용: About 페이지의 소개, 연락처 간격과 글자.',
    works: '적용: Works 메인페이지의 프로젝트 목록과 펼친 항목.',
    cv: '적용: CV 페이지의 제목, 분야, 경력 및 프로젝트 항목.'
  };
  const saveScope = () => ['reading', 'feature'].includes(template) ? '같은 템플릿의 모든 프로젝트' : `${names[template]} 페이지`;
  const frame = document.getElementById('preview-frame');
  const stage = document.getElementById('preview-stage');
  const wrap = document.getElementById('preview-wrap');
  const controls = document.getElementById('manager-controls');
  const status = document.getElementById('manager-status');
  const selectionTitle = document.getElementById('manager-selection-title');
  const selectionDetail = document.getElementById('manager-selection-detail');
  const showAll = document.getElementById('manager-show-all');
  let draft = design.normalize(window.TEMPLATE_DESIGN_SETTINGS);
  let template = 'reading';
  let device = 'desktop';
  let position = 'body';
  let selected = null;

  const inspectRules = {
    reading: [
      ['.reading-title-overlay h1, .echo-content h1', '프로젝트 제목', ['titleTopGap', 'titleSize', 'titleTracking']],
      ['.echo-summary', '프로젝트 요약', ['summarySize', 'summaryTracking', 'summaryLeading']],
      ['.echo-story h2', '본문 소제목', ['headingSize', 'headingTracking', 'headingGap']],
      ['.echo-story p:not(.story-action)', '본문 문단', ['bodySize', 'bodyTracking', 'bodyAlign', 'bodyLeading', 'paragraphGap']],
      ['.echo-related', 'RELATED WORKS', ['relatedGap']],
      ['.echo-project-details', 'PROJECT DETAILS', ['detailsGap']],
      ['.echo-media', '프로젝트 이미지·영상', []]
    ],
    feature: [
      ['.echo-content h1', '프로젝트 제목', ['titleTopGap', 'titleSize', 'titleTracking']],
      ['.echo-summary', '프로젝트 요약', ['summarySize', 'summaryTracking', 'summaryLeading']],
      ['.savy-intro h2, .savy-story h2', '본문 소제목', ['headingSize', 'headingTracking', 'headingGap']],
      ['.savy-intro p, .savy-story p', '본문 문단', ['bodySize', 'bodyTracking', 'bodyAlign', 'bodyLeading', 'paragraphGap']],
      ['.echo-related', 'RELATED WORKS', ['relatedGap']],
      ['.echo-project-details', 'PROJECT DETAILS', ['detailsGap']],
      ['.echo-media, .savy-view picture, .savy-view video', '프로젝트 이미지·영상', []]
    ],
    about: [
      ['.about-title', 'About 제목', ['aboutTitleSize', 'aboutTitleTracking', 'aboutTitleBioGap']],
      ['.about-links', '연락처', ['aboutLinksSize', 'aboutLinksGap']],
      ['.about-bio', '소개 본문', ['aboutTitleBioGap', 'aboutBioSize', 'aboutBioTracking', 'aboutBioAlign', 'aboutBioLeading', 'aboutParagraphGap']],
      ['.about-gallery, .about-photo', 'About 사진', []]
    ],
    works: [
      ['.detail-row', '펼친 프로젝트', ['worksDetailSize', 'worksDetailTracking', 'worksDetailLeading', 'worksDetailGap']],
      ['.project-item, .project-trigger', '프로젝트 목록', ['worksRowSize', 'worksRowTracking', 'worksRowLeading', 'worksRowGap']],
      ['.works-view img, .works-view video', '프로젝트 미디어', []]
    ],
    cv: [
      ['.cv-title', 'CV 제목', ['cvTitleTopGap', 'cvTitleSize']],
      ['.cv-intro', '소개 문구', ['cvIntroSize', 'cvIntroGap']],
      ['.cv-disciplines', '분야 태그', ['cvTagSize']],
      ['.cv-group > h2', 'CV 섹션 제목', ['cvGroupSize', 'cvGroupGap']],
      ['.cv-entry h3, .cv-project h3', '경력·프로젝트 이름', ['cvEntryTitleSize', 'cvEntryGap']],
      ['.cv-date, .cv-entry p, .cv-project__meta, .cv-project p', 'CV 본문', ['cvBodySize', 'cvBodyTracking', 'cvBodyLeading', 'cvEntryGap']]
    ]
  };

  function clearSelection() {
    frame.contentDocument?.querySelector('[data-design-inspected]')?.removeAttribute('data-design-inspected');
    selected = null;
    selectionTitle.textContent = '미리보기 요소를 클릭하세요';
    selectionDetail.textContent = '클릭한 요소의 설정이 여기에 표시됩니다.';
    showAll.hidden = true;
  }

  function inspectClick(event) {
    const target = event.target.nodeType === 1 ? event.target : event.target.parentElement;
    if (!target) return;
    if (target.closest('a')) {
      event.preventDefault();
      event.stopPropagation();
    }
    const doc = frame.contentDocument;
    const activeRoot = doc.querySelector(template === 'reading' || template === 'feature'
      ? `.echo-view[data-view="${routes[template]}"]` : `.${template}-view`);
    const overlay = template === 'reading' && target.closest('.reading-title-overlay');
    if (!activeRoot?.contains(target) && !overlay) return;
    const match = inspectRules[template].map(([selector, label, keys]) => {
      const node = target.closest(selector);
      return node && (activeRoot.contains(node) || overlay) ? { node, label, keys } : null;
    }).find(Boolean);
    const node = match?.node || target;
    const label = match?.label || '선택한 요소';
    const keys = match?.keys || [];
    doc.querySelector('[data-design-inspected]')?.removeAttribute('data-design-inspected');
    node.setAttribute('data-design-inspected', '');
    selected = { label, keys };
    selectionTitle.textContent = label;
    const text = node.textContent?.trim().replace(/\s+/g, ' ').slice(0, 70);
    const box = node.getBoundingClientRect();
    selectionDetail.textContent = `${text || node.tagName.toLowerCase()} · ${Math.round(box.width)} × ${Math.round(box.height)}px${keys.length ? ' · 아래에서 조절' : ' · 조절 항목 없음'}`;
    showAll.hidden = false;
    renderControls();
    document.querySelector('.manager-panel').scrollTo({ top: 0, behavior: 'smooth' });
  }

  function enableInspector() {
    const doc = frame.contentDocument;
    if (!doc) return;
    const style = doc.createElement('style');
    style.textContent = '[data-design-inspected] { outline: 2px solid #d42b21 !important; outline-offset: 3px !important; } .reading-title-overlay { pointer-events: auto !important; }';
    doc.head.append(style);
    doc.addEventListener('click', inspectClick, true);
  }

  function current() { return draft[template][device]; }
  function baseline(key) {
    try {
      const doc = frame.contentDocument;
      const field = fields[key];
      const matches = [...doc.querySelectorAll(design.selector(template, field.target))];
      const node = matches.find(item => item.closest('.echo-view')?.dataset.view === routes[template]) || matches[0];
      if (!node) return null;
      const style = frame.contentWindow.getComputedStyle(node);
      if (field.options) return style.getPropertyValue(field.property).trim();
      if (field.property === 'line-height') return +(parseFloat(style.lineHeight) / parseFloat(style.fontSize)).toFixed(2);
      const value = parseFloat(style.getPropertyValue(field.property));
      return Number.isFinite(value) ? +value.toFixed(1) : 0;
    } catch { return null; }
  }
  function syncControls() {
    for (const row of controls.querySelectorAll('.control')) {
      const key = row.dataset.key;
      const value = current()[key];
      const base = baseline(key);
      if (fields[key].options) {
        row.querySelector('select').value = value ?? '';
        row.querySelector('.control-default').textContent = base === 'justify' ? '현재: 양쪽' : '현재: 왼쪽';
        continue;
      }
      const fallback = (fields[key].min + fields[key].max) / 2;
      const input = row.querySelector('input[type="number"]');
      const slider = row.querySelector('input[type="range"]');
      input.value = value ?? base ?? '';
      input.placeholder = base === null ? '기본' : String(base);
      slider.value = value ?? base ?? fallback;
      row.querySelector('.clear-control').title = `${fields[key].label} 기본값 사용`;
    }
  }
  function renderControls() {
    controls.replaceChildren();
    for (const [heading, keys] of groupsByTemplate[template]) {
      const visibleKeys = selected ? keys.filter(key => selected.keys.includes(key)) : keys;
      if (!visibleKeys.length) continue;
      const section = document.createElement('section');
      section.className = 'control-group';
      const title = document.createElement('h2');
      title.textContent = heading;
      section.append(title);
      for (const key of visibleKeys) {
        const field = fields[key];
        const row = document.createElement('div');
        row.className = 'control';
        row.dataset.key = key;
        if (field.options) {
          const label = document.createElement('label');
          label.htmlFor = `control-${key}`;
          label.textContent = field.label;
          const select = document.createElement('select');
          select.id = label.htmlFor;
          for (const [value, name] of [['', '기본값'], ['left', '왼쪽 정렬'], ['justify', '양쪽 정렬']]) {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = name;
            select.append(option);
          }
          const note = document.createElement('small');
          note.className = 'control-default';
          row.append(label, select, note);
          section.append(row);
          continue;
        }
        const top = document.createElement('div');
        top.className = 'control-top';
        const label = document.createElement('label');
        label.htmlFor = `control-${key}`;
        label.textContent = field.label;
        const edit = document.createElement('div');
        edit.className = 'control-edit';
        const number = document.createElement('input');
        number.id = label.htmlFor;
        number.type = 'number';
        number.min = field.min;
        number.max = field.max;
        number.step = field.step;
        number.setAttribute('aria-label', field.label);
        const unit = document.createElement('small');
        unit.textContent = field.unit || '×';
        const clear = document.createElement('button');
        clear.type = 'button';
        clear.className = 'clear-control';
        clear.textContent = '↺';
        clear.setAttribute('aria-label', `${field.label} 기본값으로 되돌리기`);
        edit.append(number, unit, clear);
        top.append(label, edit);
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = field.min;
        slider.max = field.max;
        slider.step = field.step;
        slider.setAttribute('aria-label', `${field.label} 슬라이더`);
        row.append(top, slider);
        section.append(row);
      }
      controls.append(section);
    }
    syncControls();
  }
  function setStatus(message) { status.textContent = message; }
  function applyPreview() {
    try { frame.contentWindow.TemplateDesign?.apply(draft); } catch { /* Preview is still loading. */ }
  }
  function scalePreview() {
    const width = device === 'desktop' ? 1440 : 402;
    const height = device === 'desktop' ? 900 : 874;
    const widthScale = Math.max(.25, (stage.clientWidth - 40) / width);
    const heightScale = Math.max(.25, (window.innerHeight - stage.getBoundingClientRect().top - 40) / height);
    const scale = Math.min(1, widthScale, device === 'mobile' ? heightScale : 1);
    frame.style.width = `${width}px`;
    frame.style.height = `${height}px`;
    frame.style.transform = `scale(${scale})`;
    wrap.style.width = `${width * scale}px`;
    wrap.style.height = `${height * scale}px`;
  }
  function scrollPreview() {
    if (position !== 'body') { frame.contentWindow.scrollTo({ top: 0, behavior: 'instant' }); return; }
    const targetSelector = {
      reading: `.echo-view[data-view="${routes.reading}"] .echo-story__section`,
      feature: '.savy-view .savy-intro', about: '.about-bio',
      works: '.projects-shell', cv: '.cv-columns'
    }[template];
    const target = frame.contentDocument?.querySelector(targetSelector);
    target?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  function loadPreview() {
    clearSelection();
    document.getElementById('preview-title').textContent = `${names[template]} / ${device === 'desktop' ? 'PC' : 'iPhone 16 Pro · 402 × 874'}`;
    document.getElementById('manager-scope').textContent = scope[template];
    document.getElementById('manager-save').textContent = ['reading', 'feature'].includes(template) ? '템플릿 전체에 저장' : '현재 페이지에 저장';
    const link = `index.html#${routes[template]}`;
    document.getElementById('preview-open').href = link;
    scalePreview();
    frame.src = `index.html?design-preview=${Date.now()}#${routes[template]}`;
    renderControls();
  }
  controls.addEventListener('input', event => {
    const row = event.target.closest('.control');
    if (!row) return;
    const key = row.dataset.key;
    const field = fields[key];
    if (field.options) {
      if (event.target.value) current()[key] = event.target.value;
      else delete current()[key];
      applyPreview();
      syncControls();
      setStatus(`미리보기에 반영됨 · 저장하면 ${saveScope()}에 적용됩니다.`);
      return;
    }
    if (event.target.matches('input[type="number"]') && event.target.value === '') {
      delete current()[key];
    } else {
      const number = Number(event.target.value);
      if (!Number.isFinite(number) || number < field.min || number > field.max) return;
      current()[key] = number;
    }
    applyPreview();
    syncControls();
    setStatus(`미리보기에 반영됨 · 저장하면 ${saveScope()}에 적용됩니다.`);
  });
  controls.addEventListener('click', event => {
    if (!event.target.matches('.clear-control')) return;
    delete current()[event.target.closest('.control').dataset.key];
    applyPreview();
    syncControls();
    setStatus('기본값으로 되돌림 · 저장 전입니다.');
  });
  document.querySelectorAll('[data-template]').forEach(button => button.addEventListener('click', () => {
    template = button.dataset.template;
    document.querySelectorAll('[data-template]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    loadPreview();
  }));
  document.querySelectorAll('[data-device]').forEach(button => button.addEventListener('click', () => {
    device = button.dataset.device;
    document.querySelectorAll('[data-device]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    loadPreview();
  }));
  document.querySelectorAll('[data-position]').forEach(button => button.addEventListener('click', () => {
    position = button.dataset.position;
    document.querySelectorAll('[data-position]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    scrollPreview();
  }));
  frame.addEventListener('load', () => {
    applyPreview();
    enableInspector();
    setTimeout(() => { syncControls(); scrollPreview(); }, 180);
  });
  showAll.addEventListener('click', () => {
    frame.contentDocument?.querySelector('[data-design-inspected]')?.removeAttribute('data-design-inspected');
    selected = null;
    selectionTitle.textContent = '전체 설정';
    selectionDetail.textContent = '현재 페이지의 모든 조절 항목을 표시합니다.';
    showAll.hidden = true;
    renderControls();
  });
  new ResizeObserver(scalePreview).observe(stage);
  window.addEventListener('resize', scalePreview);
  document.getElementById('manager-reset').addEventListener('click', () => {
    draft[template][device] = {};
    applyPreview();
    syncControls();
    setStatus('현재 PC 또는 모바일 설정을 기본값으로 되돌렸습니다. 저장 전입니다.');
  });
  document.getElementById('manager-save').addEventListener('click', async () => {
    const button = document.getElementById('manager-save');
    button.disabled = true;
    setStatus('저장 중…');
    try {
      const response = await fetch('/api/design-settings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(design.normalize(draft))
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || '저장 실패');
      setStatus(`저장 완료 · ${saveScope()}에 적용됐습니다.`);
    } catch (error) {
      setStatus(`저장하지 못했습니다. python3 cms_server.py로 로컬 편집 서버를 열어 주세요. (${error.message})`);
    } finally { button.disabled = false; }
  });
  loadPreview();
}());
