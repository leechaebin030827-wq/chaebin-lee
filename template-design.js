(function () {
  const fields = {
    titleTopGap: { label: '상단 ↔ 제목', min: 0, max: 180, step: 1, unit: 'px', property: 'padding-top', target: 'pageTop' },
    titleSize: { label: '제목 크기', min: 18, max: 90, step: 1, unit: 'px', property: 'font-size', target: 'title' },
    titleTracking: { label: '제목 자간', min: -4, max: 8, step: 0.1, unit: 'px', property: 'letter-spacing', target: 'title' },
    summarySize: { label: '요약 크기', min: 10, max: 32, step: 1, unit: 'px', property: 'font-size', target: 'summary' },
    summaryTracking: { label: '요약 자간', min: -2, max: 5, step: 0.1, unit: 'px', property: 'letter-spacing', target: 'summary' },
    summaryLeading: { label: '요약 행간', min: 1, max: 2.5, step: 0.05, unit: '', property: 'line-height', target: 'summary' },
    titleSummaryGap: { label: '제목 ↔ 요약', min: 0, max: 240, step: 1, unit: 'px', property: 'margin-top', target: 'summary' },
    relatedTopGap: { label: '앞 요소 ↔ RELATED WORKS', min: 0, max: 240, step: 1, unit: 'px', property: 'margin-top', target: 'relatedBlock' },
    mediaTopGap: { label: '앞 요소 ↔ 대표 이미지', min: 0, max: 240, step: 1, unit: 'px', property: 'margin-top', target: 'mediaBlock' },
    storyTopGap: { label: '대표 사진·캡션 ↔ 첫 소제목', min: 0, max: 240, step: 1, unit: 'px', property: 'margin-top', target: 'storyBlock' },
    detailsTopGap: { label: '본문 ↔ PROJECT DETAILS', min: 0, max: 240, step: 1, unit: 'px', property: 'margin-top', target: 'detailsBlock' },
    headingSize: { label: '소제목 크기', min: 12, max: 48, step: 1, unit: 'px', property: 'font-size', target: 'heading' },
    headingTracking: { label: '소제목 자간', min: -2, max: 5, step: 0.1, unit: 'px', property: 'letter-spacing', target: 'heading' },
    headingGap: { label: '소제목 ↔ 본문', min: 0, max: 64, step: 1, unit: 'px', property: 'margin-bottom', target: 'heading' },
    bodySize: { label: '본문 크기', min: 10, max: 32, step: 1, unit: 'px', property: 'font-size', target: 'body' },
    bodyTracking: { label: '본문 자간', min: -2, max: 5, step: 0.1, unit: 'px', property: 'letter-spacing', target: 'body' },
    bodyAlign: { label: '본문 정렬', options: ['left', 'justify'], property: 'text-align', target: 'body' },
    bodyLeading: { label: '본문 행간', min: 1, max: 2.5, step: 0.05, unit: '', property: 'line-height', target: 'body' },
    paragraphGap: { label: '문단 사이', min: 0, max: 80, step: 1, unit: 'px', property: 'margin-top', target: 'paragraph' },
    sectionGap: { label: '섹션 사이', min: 0, max: 180, step: 1, unit: 'px', property: 'margin-top', target: 'section' },
    relatedHeadingSize: { label: 'RELATED WORKS 제목 크기', min: 8, max: 32, step: 1, unit: 'px', property: 'font-size', target: 'related' },
    relatedGap: { label: 'RELATED WORKS 제목 ↔ 목록', min: 0, max: 120, step: 1, unit: 'px', property: 'margin-bottom', target: 'related' },
    relatedItemSize: { label: 'RELATED WORKS 목록 크기', min: 8, max: 32, step: 1, unit: 'px', property: 'font-size', target: 'relatedItem' },
    relatedItemGap: { label: 'RELATED WORKS 목록 항목 사이', min: 0, max: 80, step: 1, unit: 'px', property: 'margin-top', target: 'relatedNextItem' },
    detailsGap: { label: 'PROJECT DETAILS ↔ 내용', min: 0, max: 60, step: 1, unit: 'px', property: 'margin-bottom', target: 'details' },
    detailsHeadingSize: { label: 'PROJECT DETAILS 제목 크기', min: 8, max: 36, step: 1, unit: 'px', property: 'font-size', target: 'details' },
    detailsItemGap: { label: '상세 정보 항목 사이', min: 0, max: 100, step: 1, unit: 'px', property: 'margin-top', target: 'detailsNextItem' },
    detailsLabelSize: { label: '항목 이름 크기', min: 8, max: 32, step: 1, unit: 'px', property: 'font-size', target: 'detailsLabel' },
    detailsValueSize: { label: '항목 값 크기', min: 8, max: 32, step: 1, unit: 'px', property: 'font-size', target: 'detailsValue' },
    detailsLabelValueGap: { label: '항목 이름 ↔ 값', min: 0, max: 60, step: 1, unit: 'px', property: 'margin-top', target: 'detailsValue' },
    detailsValueLeading: { label: '항목 값 행간', min: 1, max: 2.5, step: 0.05, unit: '', property: 'line-height', target: 'detailsValue' },
    figureTopGap: { label: '본문 ↔ 사진·영상', min: 0, max: 160, step: 1, unit: 'px', property: 'margin-top', target: 'storyFigure' },
    figureCaptionGap: { label: '사진·영상 ↔ 캡션', min: 0, max: 80, step: 1, unit: 'px', property: 'margin-top', target: 'figureCaption' },
    aboutTitleSize: { label: '로고 제목 크기', min: 14, max: 72, step: 1, unit: 'px', property: 'font-size', target: 'aboutTitle' },
    aboutTitleTracking: { label: '로고 제목 자간', min: -4, max: 8, step: .1, unit: 'px', property: 'letter-spacing', target: 'aboutTitle' },
    aboutBioSize: { label: '소개 본문 크기', min: 11, max: 32, step: 1, unit: 'px', property: 'font-size', target: 'aboutBio' },
    aboutBioWidth: { label: '소개 본문 폭 (화면 가로 비율)', min: 20, max: 100, step: 1, unit: '%', cssUnit: 'vw', property: 'width', target: 'aboutBioCopy' },
    aboutBioTracking: { label: '소개 본문 자간', min: -2, max: 5, step: .1, unit: 'px', property: 'letter-spacing', target: 'aboutBio' },
    aboutBioLeading: { label: '소개 본문 행간', min: 1, max: 2.5, step: .05, unit: '', property: 'line-height', target: 'aboutBio' },
    aboutBioAlign: { label: '소개 본문 정렬', options: ['left', 'justify'], property: 'text-align', target: 'aboutBio' },
    aboutTitleBioGap: { label: '제목 ↔ 소개', min: 0, max: 100, step: 1, unit: 'px', property: 'margin-top', target: 'aboutBio' },
    aboutParagraphGap: { label: '소개 문단 사이', min: 0, max: 80, step: 1, unit: 'px', property: 'margin-top', target: 'aboutParagraph' },
    aboutLinksSize: { label: '연락처 크기', min: 8, max: 24, step: 1, unit: 'px', property: 'font-size', target: 'aboutLinks' },
    aboutLinksGap: { label: '소개 ↔ 연락처', min: 0, max: 100, step: 1, unit: 'px', property: 'margin-top', target: 'aboutLinks' },
    worksRowSize: { label: '프로젝트 이름 크기', min: 12, max: 48, step: 1, unit: 'px', property: 'font-size', target: 'worksRow' },
    worksRowTracking: { label: '프로젝트 이름 자간', min: -2, max: 5, step: .1, unit: 'px', property: 'letter-spacing', target: 'worksRow' },
    worksRowLeading: { label: '프로젝트 행간', min: 1, max: 2.5, step: .05, unit: '', property: 'line-height', target: 'worksRow' },
    worksRowGap: { label: '프로젝트 항목 사이', min: 0, max: 60, step: 1, unit: 'px', property: 'margin-top', target: 'worksNextRow' },
    worksBottomGap: { label: '마지막 프로젝트 ↔ 화면 하단', min: 0, max: 200, step: 1, unit: 'px', property: '--works-bottom', target: 'worksBlock' },
    worksDetailSize: { label: '펼친 프로젝트 크기', min: 10, max: 32, step: 1, unit: 'px', property: 'font-size', target: 'worksDetail' },
    worksDetailTracking: { label: '펼친 프로젝트 자간', min: -2, max: 5, step: .1, unit: 'px', property: 'letter-spacing', target: 'worksDetail' },
    worksDetailLeading: { label: '펼친 프로젝트 행간', min: 1, max: 2.5, step: .05, unit: '', property: 'line-height', target: 'worksDetail' },
    worksDetailGap: { label: '펼친 프로젝트 사이', min: 0, max: 60, step: 1, unit: 'px', property: 'margin-top', target: 'worksNextDetail' },
    cvTitleTopGap: { label: '상단 ↔ CV 제목', min: 0, max: 180, step: 1, unit: 'px', property: 'padding-top', target: 'cvPageTop' },
    cvTitleSize: { label: 'CV 제목 크기', min: 14, max: 70, step: 1, unit: 'px', property: 'font-size', target: 'cvTitle' },
    cvIntroSize: { label: '소개 문구 크기', min: 11, max: 36, step: 1, unit: 'px', property: 'font-size', target: 'cvIntro' },
    cvIntroGap: { label: 'CV 제목 ↔ 소개', min: 0, max: 100, step: 1, unit: 'px', property: 'margin-top', target: 'cvIntroBlock' },
    cvTagSize: { label: '분야 태그 크기', min: 8, max: 28, step: 1, unit: 'px', property: 'font-size', target: 'cvTags' },
    cvGroupSize: { label: '섹션 제목 크기', min: 10, max: 36, step: 1, unit: 'px', property: 'font-size', target: 'cvGroup' },
    cvEntryTitleSize: { label: '경력·프로젝트 이름 크기', min: 10, max: 32, step: 1, unit: 'px', property: 'font-size', target: 'cvEntryTitle' },
    cvBodySize: { label: '날짜·본문 크기', min: 9, max: 28, step: 1, unit: 'px', property: 'font-size', target: 'cvBody' },
    cvBodyTracking: { label: '날짜·본문 자간', min: -2, max: 5, step: .1, unit: 'px', property: 'letter-spacing', target: 'cvBody' },
    cvBodyLeading: { label: '날짜·본문 행간', min: 1, max: 2.5, step: .05, unit: '', property: 'line-height', target: 'cvBody' },
    cvEntryGap: { label: '경력·프로젝트 항목 사이', min: 0, max: 100, step: 1, unit: 'px', property: 'margin-top', target: 'cvNextEntry' },
    cvGroupGap: { label: 'CV 섹션 사이', min: 0, max: 180, step: 1, unit: 'px', property: 'margin-top', target: 'cvNextGroup' }
  };
  const pageSelectors = {
    about: {
      aboutTitle: '.about-view .about-title', aboutBio: '.about-view .about-bio', aboutBioCopy: '.about-view .about-bio__intro',
      aboutParagraph: '.about-view .about-bio__intro p + p', aboutLinks: '.about-view .about-links'
    },
    works: {
      worksBlock: '.works-view', worksRow: '.works-view .project-trigger', worksNextRow: '.works-view .project-item + .project-item',
      worksDetail: '.works-view .detail-row', worksNextDetail: '.works-view .detail-row + .detail-row'
    },
    cv: {
      cvPageTop: '.cv-view', cvTitle: '.cv-view .cv-title', cvIntro: '.cv-view .cv-intro h2', cvIntroBlock: '.cv-view .cv-intro',
      cvTags: '.cv-view .cv-disciplines li', cvGroup: '.cv-view .cv-group > h2',
      cvEntryTitle: '.cv-view .cv-entry h3, .cv-view .cv-project h3',
      cvBody: '.cv-view .cv-date, .cv-view .cv-entry p, .cv-view .cv-project__meta, .cv-view .cv-project p',
      cvNextEntry: '.cv-view .cv-entry + .cv-entry, .cv-view .cv-project + .cv-project',
      cvNextGroup: '.cv-view .cv-experience, .cv-view .cv-exhibitions, .cv-view .cv-right-column .cv-group + .cv-group'
    }
  };
  const scopes = ['reading', 'feature', 'about', 'works', 'cv'];
  const routes = {
    reading: ['project-echo', 'embodied-echo', 'physical-ai-lieu', 'lieu-tools'],
    feature: ['savy', 'on-echo', 'lieu-website'],
    about: ['about'], works: ['works'], cv: ['cv']
  };
  const selector = (template, target) => {
    if (pageSelectors[template]) return pageSelectors[template][target];
    const base = `.echo-view[data-template="${template}"]`;
    if (target === 'pageTop') return base;
    if (target === 'title') return template === 'reading'
      ? `${base} .echo-content h1, body:has(${base}:not([hidden])) .reading-title-overlay h1`
      : `${base} .echo-content h1`;
    if (target === 'summary') return `${base} .echo-summary`;
    if (target === 'relatedBlock') return `${base} .echo-related`;
    if (target === 'mediaBlock') return `${base} .echo-media`;
    if (target === 'storyBlock') return template === 'reading' ? `${base} .echo-story` : `${base} .savy-intro`;
    if (target === 'detailsBlock') return `${base} .echo-project-details`;
    if (target === 'storyFigure') return template === 'reading' ? `${base} .echo-story__inline-figure` : `${base} .savy-intro figure, ${base} .savy-story figure, ${base} .savy-story iframe`;
    if (target === 'figureCaption') return template === 'reading' ? `${base} .echo-media__caption, ${base} .echo-story__inline-figure figcaption` : `${base} .echo-media__caption, ${base} .savy-intro figcaption, ${base} .savy-story figcaption`;
    if (target === 'related') return `${base} .echo-related h2`;
    if (target === 'relatedItem') return `${base} .echo-related a`;
    if (target === 'relatedNextItem') return `${base} .echo-related a + a`;
    if (target === 'details') return `${base} .echo-project-details h2`;
    if (target === 'detailsNextItem') return `${base} .echo-project-details dl > div + div`;
    if (target === 'detailsLabel') return `${base} .echo-project-details dt`;
    if (target === 'detailsValue') return `${base} .echo-project-details dd`;
    if (template === 'reading') {
      return {
        heading: `${base} .echo-story h2`,
        body: `${base} .echo-story p:not(.story-action)`,
        paragraph: `${base} .echo-story p + p`,
        section: `${base} .echo-story__section + .echo-story__section`
      }[target];
    }
    return {
      heading: `${base} .savy-intro h2, ${base} .savy-story h2`,
      body: `${base} .savy-intro p, ${base} .savy-story p`,
      paragraph: `${base} .savy-intro p + p`,
      section: `${base} .savy-story__chapter + .savy-story__chapter`
    }[target];
  };
  function normalize(source) {
    const result = Object.fromEntries(scopes.map(scope => [scope, { desktop: {}, mobile: {} }]));
    for (const template of scopes) for (const device of ['desktop', 'mobile']) {
      const values = source?.[template]?.[device] || {};
      for (const [key, field] of Object.entries(fields)) {
        const value = values[key];
        if (value === '' || value === null || value === undefined) continue;
        if (field.options) {
          if (field.options.includes(value)) result[template][device][key] = value;
          continue;
        }
        const number = Number(value);
        if (Number.isFinite(number) && number >= field.min && number <= field.max) result[template][device][key] = number;
      }
      if (Array.isArray(values.elementSpacing)) {
        const items = values.elementSpacing.slice(0, 200).flatMap(item => {
          if (!item || !routes[template].includes(item.route) || !Array.isArray(item.path) || !item.path.length || item.path.length > 16 || !item.path.every(index => Number.isInteger(index) && index >= 1 && index <= 500)) return [];
          const entry = { route: item.route, path: item.path };
          for (const side of ['top', 'bottom']) {
            if (typeof item[side] === 'number' && Number.isFinite(item[side]) && item[side] >= 0 && item[side] <= 240) entry[side] = item[side];
          }
          return 'top' in entry || 'bottom' in entry ? [entry] : [];
        });
        if (items.length) result[template][device].elementSpacing = items;
      }
    }
    // Both project layouts use one mobile design scale. Keep per-page spacing targets separate.
    const sharedMobile = { ...result.feature.mobile, ...result.reading.mobile };
    delete sharedMobile.elementSpacing;
    for (const template of ['reading', 'feature']) {
      const elementSpacing = result[template].mobile.elementSpacing;
      result[template].mobile = { ...sharedMobile, ...(elementSpacing ? { elementSpacing } : {}) };
    }
    return result;
  }
  function css(source) {
    const settings = normalize(source);
    const chunks = [];
    for (const template of scopes) {
      const cutoff = template === 'cv' ? 960 : 900;
      for (const device of ['desktop', 'mobile']) {
        const media = device === 'desktop' ? `(min-width: ${cutoff + 1}px)` : `(max-width: ${cutoff}px)`;
        const rules = [];
        for (const [key, value] of Object.entries(settings[template][device])) {
          if (key === 'elementSpacing') continue;
          const field = fields[key];
          const target = selector(template, field.target);
          if (target) rules.push(`${target} { ${field.property}: ${value}${field.cssUnit ?? field.unit ?? ''} !important; }`);
          if (key === 'aboutBioWidth') {
            rules.push('.about-view .about-bio { display: flex !important; flex-direction: column !important; align-items: center !important; }');
            rules.push(`${target} { max-width: calc(100vw - 40px) !important; }`);
          }
          if (key === 'relatedItemGap') rules.push(`${selector(template, 'relatedItem')} { min-height: 0 !important; padding-block: 0 !important; }`);
          if (key === 'titleTopGap' && template === 'reading' && device === 'desktop') {
            rules.push(`.echo-view[data-template="reading"] .echo-title, body:has(.echo-view[data-template="reading"]:not([hidden])) .reading-title-overlay.echo-content { top: ${value}px !important; }`);
          }
        }
        for (const item of settings[template][device].elementSpacing || []) {
          const root = ['reading', 'feature'].includes(template) ? `.echo-view[data-view="${item.route}"]` : `.${template}-view`;
          const path = item.path.map(index => ` > :nth-child(${index})`).join('');
          const declarations = ['top', 'bottom'].filter(side => side in item).map(side => `margin-${side}: ${item[side]}px !important;`);
          if (declarations.length) rules.push(`${root}${path} { ${declarations.join(' ')} }`);
        }
        if (rules.length) chunks.push(`@media ${media} {\n${rules.join('\n')}\n}`);
      }
    }
    return chunks.join('\n');
  }
  function apply(source) {
    let style = document.getElementById('template-design-overrides');
    if (!style) {
      style = document.createElement('style');
      style.id = 'template-design-overrides';
      document.head.append(style);
    }
    style.textContent = css(source);
  }
  window.TemplateDesign = { fields, selector, normalize, css, apply, routes };
  apply(window.TEMPLATE_DESIGN_SETTINGS);
}());
