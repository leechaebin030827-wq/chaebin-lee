document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'g' && !event.altKey && !event.ctrlKey && !event.metaKey) {
    document.body.classList.toggle('show-grid');
  }
});
