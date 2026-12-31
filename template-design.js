(function () {
  const fields = window.DESIGN_FIELDS;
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
  const scopes = [...projectTemplates, ...Object.keys(pageSelectors)];
  const routes = {
    ...Object.fromEntries(projectTemplates.map(key => [key, projectRoutes(key)])),
    ...Object.fromEntries(Object.keys(pageSelectors).map(key => [key, [key]]))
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
    if (target === 'storyBlock') return `${base} .echo-story`;
    if (target === 'detailsBlock') return `${base} .echo-project-details`;
    if (target === 'storyFigure') return `${base} .echo-story :is(figure, iframe)`;
    if (target === 'figureCaption') return `${base} figcaption`;
    if (target === 'related') return `${base} .echo-related h2`;
    if (target === 'relatedItem') return `${base} .echo-related a`;
    if (target === 'relatedNextItem') return `${base} .echo-related a + a`;
    if (target === 'details') return `${base} .echo-project-details h2`;
    if (target === 'detailsNextItem') return `${base} .echo-project-details dl > div + div`;
    if (target === 'detailsLabel') return `${base} .echo-project-details dt`;
    if (target === 'detailsValue') return `${base} .echo-project-details dd`;
    const story = `${base} .echo-story`;
    return {
      heading: `${story} h2`,
      body: `${story} p:not(.story-action)`,
      paragraph: `${story} p + p`,
      section: `${story} .echo-story__section + .echo-story__section`
    }[target];
  };
  // The first catalog template stores shared settings once for each device.
  function owner(template, device, key) {
    return projectTemplates.includes(template) && (device === 'mobile' || fields[key].shared)
      ? projectTemplates[0] : template;
  }
  function normalize(source) {
    const result = Object.fromEntries(scopes.map(scope => [scope, { desktop: {}, mobile: {} }]));
    for (const template of scopes) for (const device of ['desktop', 'mobile']) {
      const values = source?.[template]?.[device] || {};
      for (const [key, field] of Object.entries(fields)) {
        const target = result[owner(template, device, key)][device];
        const value = values[key];
        if (value === '' || value === null || value === undefined) continue;
        if (field.options) {
          if (field.options.includes(value)) target[key] ??= value;
          continue;
        }
        const number = Number(value);
        if (Number.isFinite(number) && number >= field.min && number <= field.max) target[key] ??= number;
      }
    }
    return result;
  }
  function css(source) {
    const settings = normalize(source);
    const chunks = [];
    for (const template of scopes) {
      const cutoff = SITE_DESIGN.breakpoints.phone;
      for (const device of ['desktop', 'mobile']) {
        const media = device === 'desktop' ? `(min-width: ${cutoff + 1}px)` : `(max-width: ${cutoff}px)`;
        const rules = [];
        for (const [key, field] of Object.entries(fields)) {
          const value = settings[owner(template, device, key)][device][key];
          if (value === undefined) continue;
          const target = selector(template, field.target);
          if (target) rules.push(`${target} { ${field.property}: ${value}${field.cssUnit ?? field.unit ?? ''} !important; }`);
          if (key === 'aboutBioWidth') {
            rules.push('.about-view .about-bio { display: flex !important; flex-direction: column !important; align-items: center !important; }');
            rules.push(`${target} { max-width: calc(100vw - 2 * var(--layout-gutter-phone)) !important; }`);
          }
          if (key === 'relatedItemGap') rules.push(`${selector(template, 'relatedItem')} { min-height: 0 !important; padding-block: 0 !important; }`);
          if (key === 'titleTopGap' && template === 'reading' && device === 'desktop') {
            rules.push(`.echo-view[data-template="reading"] .echo-title, body:has(.echo-view[data-template="reading"]:not([hidden])) .reading-title-overlay.echo-content { top: ${value}px !important; }`);
          }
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
  window.TemplateDesign = { fields, selector, owner, normalize, css, apply, routes };
  apply(window.TEMPLATE_DESIGN_SETTINGS);
}());
