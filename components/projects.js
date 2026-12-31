(() => {
  const { groups, projects } = PORTFOLIO;
  function element(tag, classes, text) {
    const node = document.createElement(tag);
    if (classes) node.className = classes;
    if (text != null) node.textContent = text;
    return node;
  }

  function projectLink(id, label, cursor) {
    const link = element('a');
    link.href = '#' + id;
    if (cursor) link.dataset.cursorLabel = cursor;
    link.append(element('span', '', projects[id]?.title ?? 'All projects'),
      element('span', '', '.' + (label || projects[id]?.discipline || 'Selected Works')));
    return link;
  }

  function workGroup(title, index) {
    const item = element('li', 'project-item');
    item.dataset.project = index;
    const button = element('button', 'project-trigger');
    button.type = 'button';
    button.append(element('span', '', title), element('span', 'project-ext', '.ZIP'));
    item.append(button);
    const ids = Object.keys(projects).filter(id => projects[id].group === index);
    if (!ids.length) {
      button.setAttribute('aria-pressed', 'false');
      return item;
    }
    const details = element('div', 'project-details');
    details.id = 'work-group-' + index;
    details.setAttribute('aria-hidden', 'true');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', details.id);
    const inner = element('div', 'project-details__inner');
    for (const id of ids) {
      const link = projectLink(id);
      link.className = 'detail-row';
      inner.append(link);
    }
    details.append(inner);
    item.append(details);
    return item;
  }

  function heading(project, id) {
    const title = element('div', 'echo-title');
    const h1 = element('h1', '', project.title.toUpperCase());
    h1.id = id + '-title';
    title.append(h1);
    const related = element('nav', 'echo-related');
    const label = project.relatedHeading || 'Related works';
    related.setAttribute('aria-label', label);
    related.append(element('h2', '', label.toUpperCase()));
    for (const entry of project.related) related.append(projectLink(...entry));
    return [title, element('p', 'echo-summary', project.summary), related];
  }

  function projectDetails(section, rows) {
    const list = element('dl');
    for (const [key, value, url] of rows) {
      const row = element('div');
      const description = element('dd', '', value);
      if (url) {
        const link = element('a', '', value);
        Object.assign(link, { href: url, target: '_blank', rel: 'noopener noreferrer' });
        description.replaceChildren(link);
      }
      row.append(element('dt', '', key), description);
      list.append(row);
    }
    section.prepend(element('h2', '', 'PROJECT DETAILS'), list);
  }

  function progress(project) {
    const bar = element('div', 'echo-progress');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', project.title + ' reading progress');
    for (const [key, value] of Object.entries({ min: 0, max: 100, now: 0 })) bar.setAttribute('aria-value' + key, value);
    bar.append(element('span', 'echo-progress__fill'));
    return bar;
  }

  // A chapter owns the copy up to the next media marker. Reuse its panel on stacked screens.
  function inlinePanels(view, media) {
    const panels = new Map([...media.querySelectorAll('[data-media-panel]')]
      .map(panel => [panel.dataset.mediaPanel, panel]));
    for (const marker of view.querySelectorAll('.echo-story [data-chapter-media]')) {
      const panel = panels.get(marker.dataset.chapterMedia);
      if (!panel?.firstElementChild) continue; // Embeds move between the story and an empty panel.
      const figure = element('figure', 'evidence-grid evidence-grid--mobile');
      const artwork = panel.firstElementChild.cloneNode(true);
      if (artwork.matches('video')) artwork.classList.add('chapter-video');
      figure.append(artwork);
      if (marker.dataset.caption) figure.append(element('figcaption', '', marker.dataset.caption));
      const section = marker.closest('.echo-story__section');
      const next = marker === section ? section.querySelector('[data-chapter-media]') : marker.nextElementSibling;
      if (next) next.before(figure);
      else section.append(figure);
    }
  }

  function standardView(project, id) {
    const view = element('section');
    view.dataset.view = id;
    view.hidden = true;
    const media = element('div', 'echo-media');
    if (project.image) {
      const figure = element('figure', 'echo-media__rectangle');
      const image = element('img');
      Object.assign(image, { src: project.image, alt: project.alt || project.title, loading: 'lazy', decoding: 'async' });
      figure.append(image);
      if (project.caption) figure.append(element('figcaption', 'echo-media__caption', project.caption));
      media.append(figure);
    }
    const content = element('div', 'echo-content');
    const story = element('div', 'echo-story l-stack');
    for (const { heading, body } of project.sections) {
      const section = element('section', 'echo-story__section');
      if (heading) section.append(element('h2', '', heading));
      for (const paragraph of body.split(/\n\s*\n/)) section.append(element('p', '', paragraph));
      story.append(section);
    }
    content.append(story);
    view.append(media, content);
    document.querySelector('.about-view').before(view);
    return view;
  }

  document.querySelector('#projects-list').replaceChildren(...groups.map(workGroup));
  for (const [id, project] of Object.entries(projects)) {
    const view = project.custom ? document.querySelector(`[data-view="${id}"]`) : standardView(project, id);
    view.classList.add('echo-view', 'l-grid');
    view.dataset.template = project.template;
    const media = view.querySelector('.echo-media');
    if (media.hasAttribute('data-inline-panels')) inlinePanels(view, media);
    if (media.querySelector('.echo-media__rectangle > img:first-child:only-of-type')) media.classList.add('image-cover');
    view.setAttribute('aria-labelledby', id + '-title');
    const content = view.querySelector('.echo-content');
    content.prepend(...heading(project, id));
    const details = content.querySelector('.echo-project-details') || element('section', 'echo-project-details');
    details.setAttribute('aria-label', 'Project details');
    projectDetails(details, project.details);
    if (media.hasAttribute('data-image-slot')) details.dataset.chapterMedia = 'end';
    content.append(details);
    if (project.template === 'reading') content.before(progress(project));
  }
})();
