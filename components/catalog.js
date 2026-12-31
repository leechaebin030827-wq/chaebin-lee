// The editor exposes its in-memory draft only to its own same-origin preview.
(() => {
  if (parent !== window && new URLSearchParams(location.search).has('project-preview')) {
    try {
      if (parent.projectPreview) window.PORTFOLIO = structuredClone(parent.projectPreview);
    } catch { /* A cross-origin frame cannot supply a draft. */ }
  }
  const { projects, templates } = PORTFOLIO;
  // Catalog order selects the default and the owner of shared mobile settings.
  window.projectTemplates = Object.keys(templates);
  window.renderTemplateButtons = (container, attribute) => {
    const buttons = Object.entries(templates).map(([key, template]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset[attribute] = key;
      const title = document.createElement('strong');
      title.textContent = template.name;
      const description = document.createElement('span');
      description.textContent = template.description;
      button.append(title, description);
      return button;
    });
    container.prepend(...buttons);
  };
  window.projectRoutes = template => Object.keys(projects).filter(id => projects[id].template === template);
})();
