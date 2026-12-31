// Cache on the live document. Detached preview frames have no computed style.
const siteMetrics = (() => {
  const root = getComputedStyle(document.documentElement);
  const cache = new Map();
  const refresh = name => {
    const value = parseFloat(root.getPropertyValue('--' + name));
    if (Number.isFinite(value)) cache.set(name, value);
    else if (!cache.has(name)) throw new Error('Missing design token --' + name);
  };
  window.addEventListener('resize', () => {
    for (const name of cache.keys()) refresh(name);
  }, { passive: true });
  return name => {
    if (!cache.has(name)) refresh(name);
    return cache.get(name);
  };
})();
