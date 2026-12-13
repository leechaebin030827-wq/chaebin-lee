(function () {
  const design = window.TemplateDesign;
  const fields = design.fields;
  const projectGroups = [
    ['상단 간격', ['titleTopGap', 'titleSummaryGap', 'mediaTopGap']],
    ['RELATED WORKS', ['relatedTopGap', 'relatedHeadingSize', 'relatedGap', 'relatedItemSize', 'relatedItemGap']],
    ['제목과 요약', ['titleSize', 'titleTracking', 'summarySize', 'summaryTracking', 'summaryLeading']],
    ['본문과 소제목', ['headingSize', 'headingTracking', 'headingGap', 'bodySize', 'bodyTracking', 'bodyAlign', 'bodyLeading', 'paragraphGap', 'sectionGap']],
    ['사진·영상', ['figureCaptionGap', 'storyTopGap', 'figureTopGap']],
    ['PROJECT DETAILS', ['detailsTopGap', 'detailsHeadingSize', 'detailsGap', 'detailsItemGap', 'detailsLabelSize', 'detailsValueSize', 'detailsLabelValueGap', 'detailsValueLeading']]
  ];
  const groupsByTemplate = {
    reading: projectGroups, feature: projectGroups,
    about: [
      ['이름과 소개', ['aboutTitleSize', 'aboutTitleTracking', 'aboutTitleBioGap', 'aboutBioWidth', 'aboutBioSize', 'aboutBioTracking', 'aboutBioAlign', 'aboutBioLeading', 'aboutParagraphGap']],
      ['연락처', ['aboutLinksSize', 'aboutLinksGap']]
    ],
    works: [
      ['프로젝트 목록', ['worksRowSize', 'worksRowTracking', 'worksRowLeading', 'worksRowGap', 'worksBottomGap']],
      ['펼친 프로젝트', ['worksDetailSize', 'worksDetailTracking', 'worksDetailLeading', 'worksDetailGap']]
    ],
    cv: [
      ['제목과 분야', ['cvTitleTopGap', 'cvTitleSize', 'cvIntroSize', 'cvIntroGap', 'cvTagSize']],
      ['경력과 프로젝트', ['cvGroupSize', 'cvEntryTitleSize', 'cvBodySize', 'cvBodyTracking', 'cvBodyLeading', 'cvEntryGap', 'cvGroupGap']]
    ]
  };
  const routes = { reading: 'project-echo', feature: 'savy', about: 'about', works: 'works', cv: 'cv' };
  const pageNames = {
    'project-echo': 'Project ECHO', 'embodied-echo': 'Physical ECHO',
    'physical-ai-lieu': 'Physical AI LIEU', 'lieu-tools': 'Tools for LIEU',
    savy: 'SAVY', 'on-echo': 'ECHO Story', 'lieu-website': 'LIEU Website'
  };
  const names = { reading: 'PROJECT ECHO', feature: 'SAVY', about: 'ABOUT', works: 'WORKS', cv: 'CV' };
  const scope = {
    reading: '적용: Project ECHO · Physical ECHO · Physical AI LIEU · Tools for LIEU',
    feature: '적용: SAVY · ECHO Story · LIEU Website. 본문 설정은 본문이 있는 SAVY에 표시됩니다.',
    about: '적용: About 페이지의 소개, 연락처 간격과 글자.',
    works: '적용: Works 메인페이지의 프로젝트 목록과 펼친 항목.',
    cv: '적용: CV 페이지의 제목, 분야, 경력 및 프로젝트 항목.'
  };
  const saveScope = () => ['reading', 'feature'].includes(template) ? (device === 'mobile' ? '두 프로젝트 템플릿의 모바일 화면' : '같은 템플릿의 모든 프로젝트') : `${names[template]} 페이지`;
  const frame = document.getElementById('preview-frame');
  const stage = document.getElementById('preview-stage');
  const wrap = document.getElementById('preview-wrap');
  const controls = document.getElementById('manager-controls');
  const status = document.getElementById('manager-status');
  const selectionTitle = document.getElementById('manager-selection-title');
  const selectionDetail = document.getElementById('manager-selection-detail');
  const showAll = document.getElementById('manager-show-all');
  const pagePicker = document.getElementById('manager-pages');
  const pageSelect = document.getElementById('manager-page');
  let draft = design.normalize(window.TEMPLATE_DESIGN_SETTINGS);
  let template = 'reading';
  let route = routes.reading;
  let device = 'desktop';
  let position = 'top';
  let selected = null;

  const inspectRules = {
    reading: [
      ['.reading-title-overlay h1, .echo-content h1', '프로젝트 제목', ['titleTopGap', 'titleSize', 'titleTracking']],
      ['.echo-summary', '프로젝트 요약', ['titleSummaryGap', 'summarySize', 'summaryTracking', 'summaryLeading']],
      ['.echo-story__section:first-child h2', '첫 소제목', ['storyTopGap', 'headingSize', 'headingTracking', 'headingGap']],
      ['.echo-story h2', '본문 소제목', ['headingSize', 'headingTracking', 'headingGap']],
      ['.echo-story p:not(.story-action)', '본문 문단', ['bodySize', 'bodyTracking', 'bodyAlign', 'bodyLeading', 'paragraphGap']],
      ['.echo-related', 'RELATED WORKS', ['relatedTopGap', 'relatedHeadingSize', 'relatedGap', 'relatedItemSize', 'relatedItemGap']],
      ['.echo-project-details h2', 'PROJECT DETAILS 제목', ['detailsHeadingSize', 'detailsGap']],
      ['.echo-project-details dd', '상세 정보 값', ['detailsValueSize', 'detailsValueLeading', 'detailsLabelValueGap', 'detailsItemGap']],
      ['.echo-project-details dt', '상세 정보 항목 이름', ['detailsLabelSize', 'detailsLabelValueGap', 'detailsItemGap']],
      ['.echo-project-details dl > div', '상세 정보 항목', ['detailsItemGap', 'detailsLabelSize', 'detailsValueSize', 'detailsLabelValueGap']],
      ['.echo-project-details', 'PROJECT DETAILS', ['detailsTopGap', 'detailsHeadingSize', 'detailsGap', 'detailsItemGap', 'detailsLabelSize', 'detailsValueSize', 'detailsLabelValueGap', 'detailsValueLeading']],
      ['.echo-story__inline-figure', '본문 사진·영상', ['figureTopGap', 'figureCaptionGap']],
      ['.echo-media', '대표 이미지·영상', ['mediaTopGap', 'figureCaptionGap', 'storyTopGap']]
    ],
    feature: [
      ['.echo-content h1', '프로젝트 제목', ['titleTopGap', 'titleSize', 'titleTracking']],
      ['.echo-summary', '프로젝트 요약', ['titleSummaryGap', 'summarySize', 'summaryTracking', 'summaryLeading']],
      ['.savy-intro h2', '첫 소제목', ['storyTopGap', 'headingSize', 'headingTracking', 'headingGap']],
      ['.savy-story h2', '본문 소제목', ['headingSize', 'headingTracking', 'headingGap']],
      ['.savy-intro p, .savy-story p', '본문 문단', ['bodySize', 'bodyTracking', 'bodyAlign', 'bodyLeading', 'paragraphGap']],
      ['.echo-related', 'RELATED WORKS', ['relatedTopGap', 'relatedHeadingSize', 'relatedGap', 'relatedItemSize', 'relatedItemGap']],
      ['.echo-project-details h2', 'PROJECT DETAILS 제목', ['detailsHeadingSize', 'detailsGap']],
      ['.echo-project-details dd', '상세 정보 값', ['detailsValueSize', 'detailsValueLeading', 'detailsLabelValueGap', 'detailsItemGap']],
      ['.echo-project-details dt', '상세 정보 항목 이름', ['detailsLabelSize', 'detailsLabelValueGap', 'detailsItemGap']],
      ['.echo-project-details dl > div', '상세 정보 항목', ['detailsItemGap', 'detailsLabelSize', 'detailsValueSize', 'detailsLabelValueGap']],
      ['.echo-project-details', 'PROJECT DETAILS', ['detailsTopGap', 'detailsHeadingSize', 'detailsGap', 'detailsItemGap', 'detailsLabelSize', 'detailsValueSize', 'detailsLabelValueGap', 'detailsValueLeading']],
      ['.savy-intro figure, .savy-story figure, .savy-story iframe', '본문 사진·영상', ['figureTopGap', 'figureCaptionGap']],
      ['.echo-media, .savy-view picture, .savy-view video', '대표 이미지·영상', ['mediaTopGap', 'figureCaptionGap', 'storyTopGap']]
    ],
    about: [
      ['.about-title', 'About 제목', ['aboutTitleSize', 'aboutTitleTracking', 'aboutTitleBioGap']],
      ['.about-links', '연락처', ['aboutLinksSize', 'aboutLinksGap']],
      ['.about-bio', '소개 본문', ['aboutTitleBioGap', 'aboutBioWidth', 'aboutBioSize', 'aboutBioTracking', 'aboutBioAlign', 'aboutBioLeading', 'aboutParagraphGap']],
      ['.about-gallery, .about-photo', 'About 사진', []]
    ],
    works: [
      ['.detail-row', '펼친 프로젝트', ['worksDetailSize', 'worksDetailTracking', 'worksDetailLeading', 'worksDetailGap']],
      ['.project-item, .project-trigger', '프로젝트 목록', ['worksRowSize', 'worksRowTracking', 'worksRowLeading', 'worksRowGap', 'worksBottomGap']],
      ['.projects, .projects-shell, .works-view', '프로젝트 목록 위치', ['worksBottomGap']],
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

  function elementPath(root, node) {
    const path = [];
    for (let item = node; item && item !== root; item = item.parentElement) {
      const parent = item.parentElement;
      if (!parent) return null;
      path.unshift([...parent.children].indexOf(item) + 1);
    }
    return root.contains(node) && path.length ? path : null;
  }
  function spacingEntry(create = false) {
    if (!selected?.path) return null;
    const entries = current().elementSpacing || (create ? (current().elementSpacing = []) : []);
    let entry = entries.find(item => item.route === selected.route && item.path.join('.') === selected.path.join('.'));
    if (!entry && create) {
      entry = { route: selected.route, path: selected.path };
      entries.push(entry);
    }
    return entry;
  }
  function syncSpacingControls() {
    if (!selected?.node) return;
    const entry = spacingEntry();
    const style = frame.contentWindow.getComputedStyle(selected.node);
    for (const row of controls.querySelectorAll('.spacing-control')) {
      const side = row.dataset.side;
      const actual = Math.max(0, +(parseFloat(style.getPropertyValue(`margin-${side}`)) || 0).toFixed(1));
      const value = entry?.[side];
      row.querySelector('input[type="number"]').value = value ?? actual;
      row.querySelector('input[type="range"]').value = value ?? actual;
      row.querySelector('.control-default').textContent = value === undefined ? `현재 간격 ${actual}px · 이 페이지에만 적용` : `설정값 ${value}px · 이 페이지에만 적용`;
    }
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
      ? `.echo-view[data-view="${route}"]` : `.${template}-view`);
    const overlay = template === 'reading' && target.closest('.reading-title-overlay');
    if (!activeRoot?.contains(target) && !overlay) return;
    const match = inspectRules[template].map(([selector, label, keys]) => {
      const node = target.closest(selector);
      return node && (activeRoot.contains(node) || overlay) ? { node, label, keys } : null;
    }).find(Boolean);
    const node = match?.node || target;
    const spacingNode = overlay ? activeRoot.querySelector('.echo-title h1') : node;
    const path = elementPath(activeRoot, spacingNode);
    const label = match?.label || '선택한 요소';
    const keys = match?.keys || [];
    doc.querySelector('[data-design-inspected]')?.removeAttribute('data-design-inspected');
    node.setAttribute('data-design-inspected', '');
    selected = { label, keys, node: spacingNode, path, route };
    selectionTitle.textContent = label;
    const text = node.textContent?.trim().replace(/\s+/g, ' ').slice(0, 70);
    const box = node.getBoundingClientRect();
    selectionDetail.textContent = `${text || node.tagName.toLowerCase()} · ${Math.round(box.width)} × ${Math.round(box.height)}px · 아래에서 간격 조절`;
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
  function setSharedField(key, value) {
    const templates = device === 'mobile' && ['reading', 'feature'].includes(template) ? ['reading', 'feature'] : [template];
    for (const name of templates) {
      if (value === undefined) delete draft[name][device][key];
      else draft[name][device][key] = value;
    }
  }
  function baseline(key) {
    try {
      const doc = frame.contentDocument;
      const field = fields[key];
      const matches = [...doc.querySelectorAll(design.selector(template, field.target))];
      const node = matches.find(item => item.closest('.echo-view')?.dataset.view === route) || matches[0];
      if (!node) return null;
      const style = frame.contentWindow.getComputedStyle(node);
      if (key === 'aboutBioWidth') return +(node.getBoundingClientRect().width / frame.contentWindow.innerWidth * 100).toFixed(1);
      if (field.options) return style.getPropertyValue(field.property).trim();
      if (field.property === 'line-height') return +(parseFloat(style.lineHeight) / parseFloat(style.fontSize)).toFixed(2);
      const value = parseFloat(style.getPropertyValue(field.property));
      return Number.isFinite(value) ? +value.toFixed(1) : 0;
    } catch { return null; }
  }
  function syncControls() {
    for (const row of controls.querySelectorAll('.control')) {
      const key = row.dataset.key;
      if (!key) continue;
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
    syncSpacingControls();
  }

  function renderSpacingControls() {
    if (!selected?.path) return;
    const section = document.createElement('section');
    section.className = 'control-group';
    const heading = document.createElement('h2');
    heading.textContent = '선택한 요소의 간격';
    const help = document.createElement('p');
    help.className = 'spacing-help';
    help.textContent = '이 페이지의 선택한 요소에만 적용됩니다. PC·모바일 값은 따로 저장됩니다.';
    section.append(heading, help);
    for (const [side, labelText] of [['top', '위 요소와 간격'], ['bottom', '아래 요소와 간격']]) {
      const row = document.createElement('div');
      row.className = 'control spacing-control';
      row.dataset.side = side;
      const top = document.createElement('div');
      top.className = 'control-top';
      const label = document.createElement('label');
      label.htmlFor = `spacing-${side}`;
      label.textContent = labelText;
      const edit = document.createElement('div');
      edit.className = 'control-edit';
      const number = document.createElement('input');
      number.id = label.htmlFor;
      number.type = 'number';
      number.min = 0;
      number.max = 240;
      number.step = 1;
      number.setAttribute('aria-label', labelText);
      const unit = document.createElement('small');
      unit.textContent = 'px';
      const clear = document.createElement('button');
      clear.type = 'button';
      clear.className = 'clear-control';
      clear.textContent = '↺';
      clear.setAttribute('aria-label', `${labelText} 기본값으로 되돌리기`);
      edit.append(number, unit, clear);
      top.append(label, edit);
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = 0;
      slider.max = 240;
      slider.step = 1;
      slider.setAttribute('aria-label', `${labelText} 슬라이더`);
      const note = document.createElement('small');
      note.className = 'control-default';
      row.append(top, slider, note);
      section.append(row);
    }
    controls.prepend(section);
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
    renderSpacingControls();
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
      reading: `.echo-view[data-view="${route}"] .echo-story__section`,
      feature: route === 'savy' ? '.savy-view .savy-intro' : `.echo-view[data-view="${route}"] .echo-project-details`, about: '.about-bio',
      works: '.projects-shell', cv: '.cv-columns'
    }[template];
    const target = frame.contentDocument?.querySelector(targetSelector);
    target?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  function loadPreview() {
    clearSelection();
    position = 'top';
    document.querySelectorAll('[data-position]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.position === 'top')));
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.querySelector('.manager-panel').scrollTo({ top: 0, left: 0, behavior: 'instant' });
    stage.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    pagePicker.hidden = !['reading', 'feature'].includes(template);
    pageSelect.replaceChildren();
    if (!pagePicker.hidden) for (const item of design.routes[template]) {
      const option = document.createElement('option');
      option.value = item;
      option.textContent = pageNames[item];
      pageSelect.append(option);
    }
    pageSelect.value = route;
    document.getElementById('preview-title').textContent = `${pageNames[route] || names[template]} / ${device === 'desktop' ? 'PC' : 'iPhone 16 Pro · 402 × 874'}`;
    document.getElementById('manager-scope').textContent = `${scope[template]}${device === 'mobile' && ['reading', 'feature'].includes(template) ? ' 모바일 공통값은 Reading·Feature에 함께 적용됩니다.' : ''}`;
    document.getElementById('manager-save').textContent = ['reading', 'feature'].includes(template) ? (device === 'mobile' ? '두 템플릿 모바일에 저장' : '템플릿 전체에 저장') : '현재 페이지에 저장';
    const link = `index.html#${route}`;
    document.getElementById('preview-open').href = link;
    scalePreview();
    frame.src = `index.html?design-preview=${Date.now()}#${route}`;
    renderControls();
  }
  controls.addEventListener('input', event => {
    const row = event.target.closest('.control');
    if (!row) return;
    if (row.classList.contains('spacing-control')) {
      const side = row.dataset.side;
      if (event.target.matches('input[type="number"]') && event.target.value === '') return;
      const value = Number(event.target.value);
      if (!Number.isFinite(value) || value < 0 || value > 240) return;
      spacingEntry(true)[side] = value;
      applyPreview();
      syncSpacingControls();
      setStatus('선택한 요소 간격을 미리보기에 반영했습니다. 저장 전입니다.');
      return;
    }
    const key = row.dataset.key;
    const field = fields[key];
    if (field.options) {
      setSharedField(key, event.target.value || undefined);
      applyPreview();
      syncControls();
      setStatus(`미리보기에 반영됨 · 저장하면 ${saveScope()}에 적용됩니다.`);
      return;
    }
    if (event.target.matches('input[type="number"]') && event.target.value === '') {
      setSharedField(key, undefined);
    } else {
      const number = Number(event.target.value);
      if (!Number.isFinite(number) || number < field.min || number > field.max) return;
      setSharedField(key, number);
    }
    applyPreview();
    syncControls();
    setStatus(`미리보기에 반영됨 · 저장하면 ${saveScope()}에 적용됩니다.`);
  });
  controls.addEventListener('click', event => {
    if (!event.target.matches('.clear-control')) return;
    const row = event.target.closest('.control');
    if (row.classList.contains('spacing-control')) {
      const entry = spacingEntry();
      if (entry) {
        delete entry[row.dataset.side];
        if (!('top' in entry) && !('bottom' in entry)) {
          current().elementSpacing = current().elementSpacing.filter(item => item !== entry);
          if (!current().elementSpacing.length) delete current().elementSpacing;
        }
      }
      applyPreview();
      syncSpacingControls();
      setStatus('선택한 요소 간격을 기본값으로 되돌렸습니다. 저장 전입니다.');
      return;
    }
    setSharedField(row.dataset.key, undefined);
    applyPreview();
    syncControls();
    setStatus('기본값으로 되돌림 · 저장 전입니다.');
  });
  document.querySelectorAll('[data-template]').forEach(button => button.addEventListener('click', () => {
    template = button.dataset.template;
    route = routes[template];
    document.querySelectorAll('[data-template]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    loadPreview();
  }));
  pageSelect.addEventListener('change', () => {
    if (!design.routes[template]?.includes(pageSelect.value)) return;
    route = pageSelect.value;
    loadPreview();
  });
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
    scrollPreview();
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
    if (device === 'mobile' && ['reading', 'feature'].includes(template)) {
      for (const name of ['reading', 'feature']) {
        const elementSpacing = name === template ? null : draft[name].mobile.elementSpacing;
        draft[name].mobile = elementSpacing ? { elementSpacing } : {};
      }
    } else draft[template][device] = {};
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
