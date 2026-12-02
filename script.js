const gridToggle = document.querySelector('.grid-toggle');

gridToggle.addEventListener('click', () => {
  const visible = document.body.classList.toggle('show-grid');
  gridToggle.setAttribute('aria-pressed', String(visible));
  gridToggle.lastChild.textContent = visible ? '그리드 켜짐' : '그리드 꺼짐';
});
