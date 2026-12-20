const isSafari = navigator.vendor === 'Apple Computer, Inc.' && /Safari/.test(navigator.userAgent);
document.documentElement.classList.toggle('is-safari', isSafari);

function resetInitialScroll() {
  window.scrollTo(0, 0);
  document.querySelectorAll('.projects, .cv-left-column, .cv-right-column').forEach(container => {
    container.scrollTop = 0;
    container.scrollLeft = 0;
  });
}

const legacyNavigationTypes = ['navigate', 'reload', 'back_forward'];
const navigationType = performance.getEntriesByType?.('navigation')?.[0]?.type
  ?? legacyNavigationTypes[performance.navigation?.type]
  ?? 'navigate';
if (navigationType === 'reload' && 'scrollRestoration' in history) history.scrollRestoration = 'manual';
if (navigationType !== 'back_forward') resetInitialScroll();
window.addEventListener('pageshow', event => {
  if (event.persisted || navigationType === 'back_forward') return;
  resetInitialScroll();
  requestAnimationFrame(resetInitialScroll);
});

const workDetailRoutes = new Set(['embodied-echo', 'on-echo', 'savy', 'project-echo', 'physical-ai-lieu', 'lieu-tools', 'lieu-website']);
const routes = new Set(['about', 'works', 'cv', ...workDetailRoutes]);
const projectLanguage = document.querySelector('.project-language');
const projectCopy = [...document.querySelectorAll('.echo-view p[data-ko]')].map(
  paragraph => ({ paragraph, english: paragraph.textContent })
);

function setProjectLanguage(language) {
  const korean = language === 'ko';
  for (const { paragraph, english } of projectCopy) {
    paragraph.lang = language;
    paragraph.textContent = korean ? paragraph.dataset.ko : english;
  }
  projectLanguage.value = language;
  projectLanguage.textContent = korean ? 'KOR' : 'EN';
  projectLanguage.setAttribute('aria-label', korean ? 'KOR — Switch to English' : 'EN — Switch to Korean');
}

try {
  if (localStorage.getItem('projectLanguage') === 'ko') setProjectLanguage('ko');
} catch { /* Storage is optional. */ }

projectLanguage.addEventListener('click', () => {
  const language = projectLanguage.value === 'en' ? 'ko' : 'en';
  cancelEchoSnap();
  const anchor = [...document.querySelectorAll('.echo-view:not([hidden]) p[data-ko]')]
    .find(p => p.getBoundingClientRect().bottom > innerHeight * .25);
  const top = anchor?.getBoundingClientRect().top;
  setProjectLanguage(language);
  if (anchor && top < innerHeight && scrollY > 0) {
    window.scrollBy(0, anchor.getBoundingClientRect().top - top);
  }
  queueEchoBlockOpacity();
  queueProjectEchoMedia();
  queueLieuCaseMedia();
  queueReadingProgress();
  try {
    localStorage.setItem('projectLanguage', language);
  } catch { /* Keep the choice for the current page. */ }
});
function projectTitleReadingLine(view) {
  const top = parseFloat(getComputedStyle(view).paddingTop) || 0;
  return top + view.querySelector('.echo-title').offsetHeight;
}
const mobileLieuWebsiteQuery = window.matchMedia('(max-width: 1200px)');
const lieuWebsiteLinks = [...document.querySelectorAll('[data-lieu-website-link]')];
const lieuWebsiteOpen = document.querySelector('.lieu-website-preview__open');
const lieuWebsiteUrl = lieuWebsiteOpen.href;
function syncLieuWebsiteLinks() {
  for (const link of lieuWebsiteLinks) {
    link.href = '#lieu-website';
    link.removeAttribute('target');
    link.removeAttribute('rel');
    if (link.dataset.mobileLabel) link.textContent = mobileLieuWebsiteQuery.matches ? link.dataset.mobileLabel : 'Open LIEU Website Project ↗︎';
  }
  lieuWebsiteOpen.href = mobileLieuWebsiteQuery.matches ? '#lieu-website' : lieuWebsiteUrl;
  lieuWebsiteOpen.setAttribute('aria-label', mobileLieuWebsiteQuery.matches ? 'Play LIEU website video' : 'Open the full LIEU website in a new tab');
  if (mobileLieuWebsiteQuery.matches) lieuWebsiteOpen.removeAttribute('target');
  else lieuWebsiteOpen.target = '_blank';
}
mobileLieuWebsiteQuery.addEventListener('change', syncLieuWebsiteLinks);
syncLieuWebsiteLinks();
const navLinks = [...document.querySelectorAll('[data-nav]')];
const views = [...document.querySelectorAll('[data-view]')];
const readingTitleOverlay = document.querySelector('.reading-title-overlay');
const readingTitleOverlayHeading = readingTitleOverlay.querySelector('h1');
const projectEchoPoster = document.querySelector('.project-echo-opening__poster');
const projectEchoIframe = document.querySelector('.project-echo-opening iframe');
const projectEchoLocalVideo = document.querySelector('.project-echo-opening video');
const projectEchoInlineVideo = document.querySelector('.project-echo-inline--video video');
function resetProjectEchoVideo() {
  projectEchoPoster.hidden = false;
  projectEchoIframe.hidden = true;
  projectEchoIframe.removeAttribute('src');
  projectEchoLocalVideo.pause();
  projectEchoLocalVideo.hidden = true;
  projectEchoLocalVideo.removeAttribute('src');
  projectEchoLocalVideo.load();
}
projectEchoPoster?.addEventListener('click', () => {
  const player = location.protocol === 'file:' ? projectEchoLocalVideo : projectEchoIframe;
  if (!player) return;
  player.src = player.dataset.src + (player === projectEchoIframe ? '&autoplay=1' : '');
  player.hidden = false;
  projectEchoPoster.hidden = true;
  if (player === projectEchoLocalVideo) player.play().catch(() => {});
});
const lieuWebsiteViewport = document.querySelector('.lieu-website-preview__viewport');
const lieuWebsiteFrame = document.querySelector('.lieu-website-preview__frame');
const lieuWebsiteMobileVideo = document.querySelector('.lieu-website-preview__video');
function syncLieuWebsitePreview(route = document.body.dataset.route) {
  if (!lieuWebsiteFrame) return;
  if (route === 'lieu-website' && innerWidth > 1200) {
    if (!lieuWebsiteFrame.hasAttribute('src')) lieuWebsiteFrame.src = lieuWebsiteFrame.dataset.src;
  } else if (lieuWebsiteFrame.hasAttribute('src')) {
    lieuWebsiteFrame.removeAttribute('src');
  }
  if (route === 'lieu-website' && mobileLieuWebsiteQuery.matches) {
    if (!lieuWebsiteMobileVideo.hasAttribute('src')) lieuWebsiteMobileVideo.src = lieuWebsiteMobileVideo.dataset.src;
    lieuWebsiteMobileVideo.play().catch(() => {});
  } else if (lieuWebsiteMobileVideo.hasAttribute('src')) {
    lieuWebsiteMobileVideo.pause();
    lieuWebsiteMobileVideo.removeAttribute('src');
    lieuWebsiteMobileVideo.load();
  }
}
if (lieuWebsiteViewport) {
  const resizeLieuWebsitePreview = () => {
    const width = lieuWebsiteViewport.clientWidth;
    if (width) lieuWebsiteViewport.style.setProperty('--lieu-website-scale', String(width / 1920));
  };
  new ResizeObserver(resizeLieuWebsitePreview).observe(lieuWebsiteViewport);
  resizeLieuWebsitePreview();
}
const projectItems = [...document.querySelectorAll('[data-project]')];
const projectsList = document.querySelector('.projects');
const projectsShell = document.querySelector('.projects-shell');
const previousButton = document.querySelector('[data-step="-1"]');
const nextButton = document.querySelector('[data-step="1"]');
const customCursor = document.querySelector('.custom-cursor');
const customCursorLabel = customCursor.querySelector('.custom-cursor__label');
const dragTrail = document.querySelector('.drag-trail');
const worksEmblem = document.querySelector('.works-emblem');
const aboutCuriosities = document.querySelector('.about-curiosities');
const cvDownloadFloat = document.querySelector('.cv-download-float');
const cvDownloadTrigger = cvDownloadFloat.querySelector('.cv-download-float__trigger');
const cvDownloadOptions = cvDownloadFloat.querySelector('.cv-download-float__options');
const cvDownloadChoices = [...cvDownloadOptions.querySelectorAll('[data-cv-pdf]')];
const aboutGallery = document.querySelector('[data-view="about"] .about-gallery');
const aboutLightbox = document.querySelector('.about-lightbox');
const aboutLightboxImage = aboutLightbox.querySelector('.about-lightbox__image');
const aboutLightboxCount = aboutLightbox.querySelector('.about-lightbox__count');
const aboutLightboxComment = aboutLightbox.querySelector('.about-lightbox__comment');
const aboutLightboxClose = aboutLightbox.querySelector('.about-lightbox__close');
const aboutBio = document.querySelector('.about-bio');
const aboutCenter = document.querySelector('.about-center');
const aboutBioIntro = aboutBio.querySelector('.about-bio__intro');
const aboutBioPhoto = aboutBio.querySelector('.about-bio__photo');
const aboutLinks = aboutBio.querySelector('.about-links');
const curiosityTrigger = aboutCuriosities.querySelector('.about-curiosities__trigger');
const curiosityWords = aboutCuriosities.querySelector('.about-curiosities__words');
const curiosityTerms = [...curiosityWords.children];
const curiosityMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const gridGuides = document.getElementById('grid-guides');
const gridGuideRows = gridGuides.querySelector('.grid-guides__rows');
const cvScrollPanels = [...document.querySelectorAll('.cv-left-column, .cv-right-column')];
const mobileCvQuery = window.matchMedia('(max-width: 1200px)');
const cvRevealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('is-visible');
    cvRevealObserver.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0 }) : null;
const echoMedia = document.querySelector('.echo-media');
const echoMediaCaption = echoMedia.querySelector('.echo-media__caption');
const echoMediaCaptions = [
  '',
  'PHYSICAL INFRASTRUCTURE / IMAGE SEQUENCE',
  'DIGITAL ECHO / NEVADA WORLD',
  'FOUR-BAR LINKAGE / MOTION STUDY',
  'AI-GENERATED STEP MODEL / SERVO HOLDER PROTOTYPE',
  'WEB SIMULATOR / FOUR LEGS →︎ SINGLE LEG →︎ LINK DIMENSIONS · FUSION 360 / MODELING',
  'FUSION 360 / JOINT MOTION · FULL ASSEMBLY',
  'FABRICATION / PRINTING · ELECTRONICS · SURFACE FINISHING',
  'PHYSICAL ECHO / EXHIBITION'
];
const echoOpeningVideo = echoMedia.querySelector('.echo-media__opening-video');
const echoVideo = echoMedia.querySelector('.echo-media__video');
const echoFusionVideo = echoMedia.querySelector('.echo-media__fusion-video');
const echoSimulatorVideo = echoMedia.querySelector('.echo-media__simulator-video');
const echoToolModelingVideo = echoMedia.querySelector('.echo-media__tool-modeling-video');
const echoInlineVideo = document.querySelector('.echo-story__inline-video');
const echoSimulatorInlineVideo = document.querySelector('.echo-story__simulator-video');
const echoSimulatorClips = [echoSimulatorVideo, echoSimulatorInlineVideo];
echoSimulatorClips.forEach(video => video.addEventListener('timeupdate', () => {
  const stage = video.currentTime < 2.3 ? '2' : video.currentTime < 4.5 ? '0' : video.currentTime < 7 ? '1' : '2';
  video.closest('.echo-tool-window').dataset.stage = stage;
}));
const echoToolModelingInlineVideo = document.querySelector('.echo-story__tool-modeling-video');
const echoToolInlineFigure = document.querySelector('.echo-story__tool-figure');
const echoFusionInlineVideos = [...document.querySelectorAll('.echo-story__fusion-clip-video')];
const echoFusionInlineFigure = document.querySelector('.echo-story__fusion-pair');
const echoStorySections = [...document.querySelectorAll('[data-view="embodied-echo"] .echo-story__section')];
const embodiedEchoStory = document.querySelector('[data-view="embodied-echo"] .echo-story');
const echoProjectDetails = document.querySelector('[data-view="embodied-echo"] .echo-project-details');
const echoFadeBlocks = [...document.querySelectorAll('[data-view="embodied-echo"] .echo-media, [data-view="embodied-echo"] .echo-summary, [data-view="embodied-echo"] .echo-related, [data-view="embodied-echo"] .echo-story__section')];
const projectEchoPage = document.querySelector('[data-view="project-echo"]');
const projectEchoMedia = projectEchoPage.querySelector('.project-echo-media');
const projectEchoMediaCaption = projectEchoMedia.querySelector('.echo-media__caption');
const projectEchoDetails = projectEchoPage.querySelector('.project-echo-details');
const projectEchoGallerySection = projectEchoPage.querySelector('.project-echo-gallery-section');
const projectEchoGalleryMobileHost = projectEchoPage.querySelector('[data-echo-gallery-mobile]');
const lieuGalleryPage = document.querySelector('[data-view="physical-ai-lieu"]');
const lieuGallerySection = lieuGalleryPage.querySelector('.lieu-gallery-section');
const lieuGalleryMobileHost = lieuGalleryPage.querySelector('[data-lieu-gallery-mobile]');
const lieuProjectDetails = lieuGalleryPage.querySelector('.echo-project-details');
const lieuGalleryMedia = lieuGalleryPage.querySelector('.lieu-case-media');
const hiddenLieuGalleryFiles = new Set(window.LIEU_GALLERY_DATA?.hidden || []);
for (const item of lieuGallerySection.querySelectorAll('.project-echo-photo-item')) {
  const filename = item.querySelector('img, video')?.getAttribute('src').split('/').pop();
  if (hiddenLieuGalleryFiles.has(filename)) item.remove();
}
const lieuGalleryItems = [...lieuGallerySection.querySelectorAll('.project-echo-photo-item')];
const lieuGalleryGrid = lieuGallerySection.querySelector('.project-echo-photo-grid');
let lieuGalleryColumnCount = 0;
function layoutLieuGalleryColumns() {
  const count = innerWidth <= 1200 ? 2 : 3;
  if (count === lieuGalleryColumnCount) return;
  const columns = Array.from({ length: count }, () => {
    const column = document.createElement('div');
    column.className = 'project-echo-photo-row';
    return column;
  });
  const heights = Array(count).fill(0);
  for (const item of lieuGalleryItems) {
    const media = item.querySelector('img, video');
    const width = Number(media?.getAttribute('width')) || 1;
    const height = Number(media?.getAttribute('height')) || width;
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].append(item);
    heights[shortest] += height / width + .02;
  }
  lieuGalleryGrid.replaceChildren(...columns);
  lieuGalleryColumnCount = count;
}
const lieuGalleryVideos = [...lieuGallerySection.querySelectorAll('video')];
const lieuGalleryVideosInView = new Set();
function readingDetailsNaturalOffset(page, story, details) {
  const pageTop = page.getBoundingClientRect().top;
  const storyBottom = story.getBoundingClientRect().bottom;
  const detailsGap = parseFloat(getComputedStyle(details).marginTop) || 0;
  return storyBottom - pageTop + detailsGap;
}
function syncLieuGalleryVideos() {
  const galleryActive = innerWidth <= 1200 || lieuGalleryMedia.dataset.lieuCurrent === 'gallery';
  for (const video of lieuGalleryVideos) {
    const shouldPlay = document.body.dataset.route === 'physical-ai-lieu' && galleryActive && !document.hidden && lieuGalleryVideosInView.has(video);
    if (shouldPlay && video.paused) video.play().catch(() => {});
    else if (!shouldPlay && !video.paused) video.pause();
  }
}
function preloadLieuGalleryFirstItems() {
  if (lieuGalleryPage.hidden) return;
  const galleryTop = lieuGallerySection.getBoundingClientRect().top;
  for (const item of lieuGallerySection.querySelectorAll('.project-echo-photo-item')) {
    if (Math.abs(item.getBoundingClientRect().top - galleryTop) > 2) continue;
    const image = item.querySelector('img');
    if (image) image.loading = 'eager';
  }
}
function alignReadingGallery(page, media, gallery, details, story) {
  if (innerWidth <= 1200 || page.hidden) return;
  const pageRect = page.getBoundingClientRect();
  const mediaRect = media.getBoundingClientRect();
  const screen = page.closest('.screen');
  screen.style.setProperty('--gallery-mask-left', `${mediaRect.left}px`);
  screen.style.setProperty('--gallery-mask-width', `${mediaRect.width}px`);
  screen.style.setProperty('--gallery-mask-height', getComputedStyle(media).top);
  const galleryTop = readingDetailsNaturalOffset(page, story, details);
  gallery.style.top = `${galleryTop}px`;
  gallery.style.left = `${mediaRect.left - pageRect.left}px`;
  gallery.style.width = `${mediaRect.width}px`;
  const content = page.querySelector('.echo-content');
  const contentTop = content.getBoundingClientRect().top - pageRect.top;
  content.style.minHeight = `${Math.max(0, galleryTop + gallery.offsetHeight - contentTop)}px`;
  page.style.paddingBottom = '100svh';
}
function placeProjectEchoGallery() {
  const host = innerWidth <= 1200 ? projectEchoGalleryMobileHost : projectEchoPage;
  if (projectEchoGallerySection.parentElement !== host) host.append(projectEchoGallerySection);
  if (innerWidth <= 1200) {
    projectEchoGallerySection.style.top = '';
    projectEchoGallerySection.style.left = '';
    projectEchoGallerySection.style.width = '';
    projectEchoPage.querySelector('.echo-content').style.minHeight = '';
    projectEchoPage.style.paddingBottom = '';
  } else if (!projectEchoPage.hidden) {
    alignProjectEchoGallery();
  }
}
function alignProjectEchoGallery() {
  alignReadingGallery(projectEchoPage, projectEchoMedia, projectEchoGallerySection,
    projectEchoDetails, projectEchoPage.querySelector('.project-echo-story'));
}
function placeLieuGallery() {
  layoutLieuGalleryColumns();
  const host = innerWidth <= 1200 ? lieuGalleryMobileHost : lieuGalleryPage;
  if (lieuGallerySection.parentElement !== host) host.append(lieuGallerySection);
  if (innerWidth <= 1200) {
    lieuGallerySection.style.top = '';
    lieuGallerySection.style.left = '';
    lieuGallerySection.style.width = '';
    lieuGalleryPage.querySelector('.echo-content').style.minHeight = '';
    lieuGalleryPage.style.paddingBottom = '';
    preloadLieuGalleryFirstItems();
  } else if (!lieuGalleryPage.hidden) {
    alignLieuGallery();
  }
}
function alignLieuGallery() {
  if (innerWidth <= 1200 || lieuGalleryPage.hidden) return;
  alignReadingGallery(lieuGalleryPage, lieuGalleryMedia, lieuGallerySection,
    lieuProjectDetails, lieuGalleryPage.querySelector('.echo-story'));
  preloadLieuGalleryFirstItems();
}
const projectEchoSystemDesktop = projectEchoMedia.querySelector('[data-echo-system]');
const projectEchoSystemMobile = projectEchoSystemDesktop.cloneNode(true);
projectEchoSystemMobile.classList.remove('project-echo-media__still');
projectEchoSystemMobile.classList.add('project-echo-system--mobile');
projectEchoSystemMobile.removeAttribute('data-visual-image');
projectEchoPage.querySelector('[data-echo-system-mobile]').append(projectEchoSystemMobile);
const projectEchoImages = [...projectEchoMedia.querySelectorAll('[data-visual-image]')];
const projectEchoSequenceVideos = [...projectEchoMedia.querySelectorAll('[data-visual-image="character"] video')];
const projectEchoInlineSequenceVideos = [...projectEchoPage.querySelectorAll('.project-echo-inline--portrait-video video')];
const activeProjectEchoSequences = new WeakSet();
let projectEchoPanelManuallyControlled = false;
[projectEchoSequenceVideos, projectEchoInlineSequenceVideos].forEach(videos => {
  const [entryVideo, worldVideo] = videos;
  if (videos === projectEchoSequenceVideos) {
    videos.forEach(video => video.addEventListener('seeking', () => {
      projectEchoPanelManuallyControlled = true;
      activeProjectEchoSequences.delete(entryVideo);
      videos.forEach(item => item.pause());
    }));
    worldVideo.addEventListener('play', () => {
      if (!entryVideo.ended && activeProjectEchoSequences.has(entryVideo)) {
        projectEchoPanelManuallyControlled = true;
        activeProjectEchoSequences.delete(entryVideo);
        entryVideo.pause();
      }
    });
  }
  entryVideo.addEventListener('ended', () => {
    if (!activeProjectEchoSequences.has(entryVideo)) return;
    if (videos !== projectEchoSequenceVideos) worldVideo.currentTime = 0;
    worldVideo.play().catch(() => {});
  });
});
let projectEchoInlineSequenceInView = false;
function pauseProjectEchoSequence(videos) {
  activeProjectEchoSequences.delete(videos[0]);
  videos.forEach(video => video.pause());
}
function startProjectEchoSequence(videos) {
  const [entryVideo, worldVideo] = videos;
  if (videos === projectEchoSequenceVideos) {
    if (projectEchoPanelManuallyControlled) return;
    activeProjectEchoSequences.add(entryVideo);
    if (entryVideo.ended) worldVideo.play().catch(() => {});
    else entryVideo.play().catch(() => {});
    return;
  }
  activeProjectEchoSequences.add(entryVideo);
  videos.forEach(video => {
    video.pause();
    video.currentTime = 0;
  });
  entryVideo.play().catch(() => {});
}
function syncProjectEchoSystemFlow() {
  const activeRoute = document.body.dataset.route === 'project-echo';
  const mobile = innerWidth <= 1200;
  const rect = projectEchoSystemMobile.getBoundingClientRect();
  projectEchoSystemDesktop.classList.toggle('is-running', activeRoute && !mobile && projectEchoMedia.dataset.visual === 'system');
  projectEchoSystemMobile.classList.toggle('is-running', activeRoute && mobile && rect.top < innerHeight * .9 && rect.bottom > innerHeight * .1);
}
const projectEchoStorySections = [...projectEchoPage.querySelectorAll('.echo-story__section')];
const projectEchoContextHeading = projectEchoPage.querySelector('#project-echo-overview');
const projectEchoTechnicalHeading = projectEchoPage.querySelector('#project-echo-realization');
const projectEchoChapterStops = projectEchoStorySections.map(section => section.querySelector('h2'));
const projectEchoInfrastructureMarker = projectEchoPage.querySelector('.project-echo-problem-stage');
const projectEchoTechnicalMarker = projectEchoPage.querySelector('.project-echo-visual-stage');
let projectEchoContextRevealed = false;
let projectEchoTechnicalRevealed = false;
let projectEchoTechnicalWheelProgress = 0;
let projectEchoChapterWheelLocked = false;
let projectEchoChapterWheelTimer = 0;
function holdProjectEchoChapterWheel(duration = 180) {
  projectEchoChapterWheelLocked = true;
  clearTimeout(projectEchoChapterWheelTimer);
  projectEchoChapterWheelTimer = setTimeout(() => { projectEchoChapterWheelLocked = false; }, duration);
}
const projectEchoVisualMarkers = [...projectEchoPage.querySelectorAll('.project-echo-story [data-echo-visual]')];
const projectEchoWorldSection = projectEchoPage.querySelector('[data-echo-visual="worlds"]');
const projectEchoWorldPreviewButtons = [...projectEchoMedia.querySelectorAll('[data-world-preview]')];
const projectEchoWorldPreviewVideos = projectEchoWorldPreviewButtons.map(button => button.querySelector('video'));
const projectEchoWorldDialog = projectEchoPage.querySelector('.project-echo-world-dialog');
const projectEchoWorldDialogVideo = projectEchoWorldDialog.querySelector('video');
const projectEchoMobileWorldVideos = [...projectEchoWorldSection.querySelectorAll('[data-world-video]')];
const projectEchoWorldCarousel = projectEchoPage.querySelector('.project-echo-route__worlds');
const projectEchoWorldSlides = [...projectEchoWorldCarousel.querySelectorAll('[data-world-visual]')];
const projectEchoWorldPrev = projectEchoPage.querySelector('[data-world-prev]');
const projectEchoWorldNext = projectEchoPage.querySelector('[data-world-next]');
let projectEchoWorldIndex = 0;
let projectEchoMobileWorldInView = false;
let projectEchoMobileWorldVisual = 'nevada';
function pauseProjectEchoWorldVideos(videos) {
  videos.forEach(video => video.pause());
}
function syncProjectEchoWorldPreviews() {
  const play = document.body.dataset.route === 'project-echo' && innerWidth > 1200
    && projectEchoMedia.dataset.visual === 'worlds' && !projectEchoWorldDialog.open
    && document.visibilityState === 'visible';
  projectEchoWorldPreviewVideos.forEach(video => {
    if (play) {
      if (video.paused) video.play().catch(() => {});
    } else video.pause();
  });
}
projectEchoWorldPreviewButtons.forEach(button => button.addEventListener('click', () => {
  const preview = button.querySelector('video');
  projectEchoWorldDialogVideo.src = preview.getAttribute('src');
  projectEchoWorldDialogVideo.poster = preview.poster;
  projectEchoWorldDialog.setAttribute('aria-label', `${button.querySelector('span').textContent} world video`);
  projectEchoWorldDialog.showModal();
  syncProjectEchoWorldPreviews();
  projectEchoWorldDialogVideo.play().catch(() => {});
}));
projectEchoWorldDialog.querySelector('.project-echo-world-dialog__close').addEventListener('click', () => projectEchoWorldDialog.close());
projectEchoWorldDialog.addEventListener('click', event => {
  if (event.target === projectEchoWorldDialog) projectEchoWorldDialog.close();
});
projectEchoWorldDialog.addEventListener('close', () => {
  projectEchoWorldDialogVideo.pause();
  projectEchoWorldDialogVideo.removeAttribute('src');
  projectEchoWorldDialogVideo.load();
  syncProjectEchoWorldPreviews();
});
document.addEventListener('visibilitychange', syncProjectEchoWorldPreviews);
function syncProjectEchoMobileWorldVideo() {
  const rect = projectEchoWorldSection.getBoundingClientRect();
  const inView = document.body.dataset.route === 'project-echo' && innerWidth <= 1200 &&
    rect.top < innerHeight * .85 && rect.bottom > innerHeight * .15;
  if (!inView) {
    if (projectEchoMobileWorldInView) pauseProjectEchoWorldVideos(projectEchoMobileWorldVideos);
    projectEchoMobileWorldInView = false;
    return;
  }
  const visual = projectEchoWorldSlides[projectEchoWorldIndex].dataset.worldVisual;
  if (projectEchoMobileWorldInView && projectEchoMobileWorldVisual === visual) return;
  projectEchoMobileWorldVideos.forEach(video => {
    const active = video.dataset.worldVideo === visual;
    video.classList.toggle('is-active', active);
    if (!active) video.pause();
  });
  const activeVideo = projectEchoMobileWorldVideos.find(video => video.dataset.worldVideo === visual);
  activeVideo.currentTime = 0;
  activeVideo.play().catch(() => {});
  projectEchoMobileWorldVisual = visual;
  projectEchoMobileWorldInView = true;
}
function showProjectEchoWorld(index, scrollToSlide = true) {
  projectEchoWorldIndex = Math.max(0, Math.min(projectEchoWorldSlides.length - 1, index));
  projectEchoWorldSlides.forEach((slide, i) => {
    if (i === projectEchoWorldIndex) slide.setAttribute('aria-current', 'true');
    else slide.removeAttribute('aria-current');
  });
  projectEchoWorldPrev.disabled = projectEchoWorldIndex === 0;
  projectEchoWorldNext.disabled = projectEchoWorldIndex === projectEchoWorldSlides.length - 1;
  if (scrollToSlide) projectEchoWorldCarousel.scrollTo({
    left: projectEchoWorldSlides[projectEchoWorldIndex].offsetLeft,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  });
  updateProjectEchoMedia();
}
projectEchoWorldPrev.addEventListener('click', () => showProjectEchoWorld(projectEchoWorldIndex - 1));
projectEchoWorldNext.addEventListener('click', () => showProjectEchoWorld(projectEchoWorldIndex + 1));
projectEchoWorldSlides.forEach((slide, i) => slide.addEventListener('click', () => showProjectEchoWorld(i)));
let projectEchoWorldScrollTimer;
projectEchoWorldCarousel.addEventListener('scroll', () => {
  clearTimeout(projectEchoWorldScrollTimer);
  projectEchoWorldScrollTimer = setTimeout(() => {
    const closest = projectEchoWorldSlides.reduce((best, slide, index) =>
      Math.abs(slide.offsetLeft - projectEchoWorldCarousel.scrollLeft) <
      Math.abs(projectEchoWorldSlides[best].offsetLeft - projectEchoWorldCarousel.scrollLeft) ? index : best, 0);
    showProjectEchoWorld(closest, false);
  }, 100);
}, { passive: true });
const projectEchoStory = projectEchoPage.querySelector('.echo-story');
const lieuCaseViews = new Map(['physical-ai-lieu', 'lieu-tools'].map(route => [route, document.querySelector(`[data-view="${route}"]`)]));
const lieuCaseSections = new Map([...lieuCaseViews].map(([route, view]) => [route, [...view.querySelectorAll('[data-lieu-visual]')]]));
const lieuCasePanels = new Map([...lieuCaseViews].map(([route, view]) => [route, [...view.querySelectorAll('[data-lieu-panel]')]]));
const lieuDesktopVideoQuery = matchMedia('(min-width: 561px)');
const readingProgressViews = new Map(['embodied-echo', 'project-echo', 'physical-ai-lieu', 'lieu-tools'].map(route => {
  const view = document.querySelector(`[data-view="${route}"]`);
  const details = view.querySelector('.echo-project-details');
  const references = details?.querySelector('.project-echo-references');
  const referenceItems = [...(references?.querySelectorAll(':scope > p, :scope > ol > li') || [])];
  const markers = [
    ...view.querySelectorAll('.echo-story__section'),
    details?.querySelector('h2'),
    details?.querySelector('dl'),
    references?.querySelector('h3'),
    ...referenceItems
  ].filter(Boolean);
  return [route, { view, markers, references, referenceItems, bar: view.querySelector('.echo-progress') }];
}));
let readingProgressFrame = 0;
function updateReadingProgress() {
  const data = readingProgressViews.get(document.body.dataset.route);
  if (!data) return;
  const pinTop = parseFloat(getComputedStyle(data.view.querySelector('.echo-project-details')).top) || 90;
  const entryLine = Math.max(pinTop + 80, innerHeight * .82);
  const total = data.markers.reduce((sum, marker) => {
    const top = marker.getBoundingClientRect().top;
    return sum + Math.max(0, Math.min(1, (entryLine - top) / (entryLine - pinTop)));
  }, 0);
  const lastMarker = data.markers.at(-1)?.getBoundingClientRect();
  const isPhysicalLieu = document.body.dataset.route === 'physical-ai-lieu';
  const galleryDone = !isPhysicalLieu || innerWidth <= 1200 || data.view.querySelector('.lieu-case-media').dataset.lieuCurrent === 'references';
  const referenceEnd = data.referenceItems.at(-1)?.getBoundingClientRect().bottom;
  const bodyEndReached = innerWidth <= 1200 || document.body.dataset.route === 'embodied-echo'
    ? lastMarker?.bottom <= innerHeight - 24
    : data.references ? referenceEnd <= pinTop + 3 : lastMarker?.top <= pinTop + 3;
  const bodyComplete = galleryDone && bodyEndReached;
  const progress = scrollY <= 0 ? 0 : bodyComplete ? 1 : Math.min(.99, total / Math.max(1, data.markers.length));
  data.bar.querySelector('.echo-progress__fill').style.transform = `scaleX(${progress})`;
  data.bar.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
}
function queueReadingProgress() {
  if (readingProgressFrame || !readingProgressViews.has(document.body.dataset.route)) return;
  readingProgressFrame = requestAnimationFrame(() => {
    readingProgressFrame = 0;
    updateReadingProgress();
  });
}
const cvFilterButtons = [...document.querySelectorAll('[data-cv-filter]')];
const cvFilterGroups = [...document.querySelectorAll('.cv-projects, .cv-research')];
const allCvTags = cvFilterButtons.map(button => button.dataset.cvFilter);
const selectedCvTags = new Set(allCvTags);

const projectsPerPage = 4;
let activeProject = 0;
let activeProjectPage = 0;
let projectExpanded = false;
let projectHoverAnchor = null;
let filterTimer;
let entranceTimer;
let gridGuideFrame = 0;
let gridGuideUntil = 0;
let echoFadeFrame = 0;
let echoSnapTimer = 0;
let echoSnapFrame = 0;
let echoSnapActive = false;
let echoLastScrollY = window.scrollY;
let echoScrollDirection = 0;
let echoLastSnapIndex = -1;
let echoLastSnapY = 0;
let echoImageSwitchTimer = 0;
let pendingEchoImage = 0;
let echoInlineVisible = false;
let echoSimulatorInlineVisible = false;
let echoFusionInlineVisible = false;
let curiosityFrame = 0;
let curiosityLastTime = 0;
let curiosityPopTimer = 0;
let curiosityMode = 'label';
let curiosityParticles = [];
let cvDownloadFrame = 0;
let cvDownloadLastTime = 0;
let cvDownloadPopTimer = 0;
let cvDownloadExpanded = false;
let galleryPhotoButtons = [];
let projectEchoPhotoButtons = [];
let lieuPhotoButtons = [];
let activeGalleryButtons = [];
let activePhoto = 0;
let photoReturnFocus = null;
const curiosityLabel = { element: curiosityTrigger, x: 0, y: 0, vx: 34, vy: -23, width: 0, height: 0 };
const cvDownloadLabel = { element: cvDownloadTrigger, x: 0, y: 0, vx: -28, vy: 21, width: 0, height: 0 };

function drawGridGuides() {
  const selectors = {
    about: '.identity, .site-nav, .about-mark, .about-title, .about-bio__intro p, .about-bio__photo',
    works: '.identity, .site-nav, .project-trigger, .project-details.is-open, .detail-row',
    cv: '.identity, .site-nav, .cv-title, .cv-intro h2, .cv-disciplines, .cv-group > h2, .cv-entry, .cv-project',
    'embodied-echo': '.identity, .site-nav, .echo-content h1, .echo-summary, .echo-media, .echo-related, .echo-story__section',
    'on-echo': '.identity, .site-nav, .on-echo-view h1, .on-echo-view .echo-summary, .on-echo-media, .on-echo-view .echo-related'
  };
  const positions = new Set();
  const detailSelector = '.identity, .site-nav, .echo-view h1, .echo-view .echo-summary, .echo-view .echo-media, .echo-view .echo-related';
  for (const element of document.querySelectorAll(selectors[document.body.dataset.route] || (workDetailRoutes.has(document.body.dataset.route) ? detailSelector : selectors.works))) {
    if (element.closest('[hidden], .project-details:not(.is-open)')) continue;
    const bounds = element.getBoundingClientRect();
    if (!bounds.width) continue;
    const panel = element.closest('.cv-left-column, .cv-right-column');
    const panelBounds = panel?.getBoundingClientRect();
    const top = panelBounds ? Math.max(0, panelBounds.top) : 0;
    const bottom = panelBounds ? Math.min(innerHeight, panelBounds.bottom) : innerHeight;
    for (const y of [bounds.top, bounds.bottom]) {
      if (y >= top && y <= bottom) positions.add(Math.round(y * 2) / 2);
    }
  }
  const lines = document.createDocumentFragment();
  for (const y of [...positions].sort((a, b) => a - b)) {
    const line = document.createElement('span');
    line.style.top = `${y}px`;
    lines.append(line);
  }
  gridGuideRows.replaceChildren(lines);
}

function queueGridGuides(duration = 0) {
  if (gridGuides.hidden) return;
  gridGuideUntil = Math.max(gridGuideUntil, performance.now() + duration);
  if (gridGuideFrame) return;
  const tick = () => {
    drawGridGuides();
    gridGuideFrame = performance.now() < gridGuideUntil ? requestAnimationFrame(tick) : 0;
  };
  gridGuideFrame = requestAnimationFrame(tick);
}

function placeCuriosity(entity) {
  entity.element.style.transform = `translate3d(${entity.x}px, ${entity.y}px, 0)`;
}

function cvDownloadLaneBounds(width) {
  const left = document.querySelector('.cv-left-column').getBoundingClientRect().right + 12;
  const right = document.querySelector('.cv-projects > h2').getBoundingClientRect().left - 12;
  return { minX: left, maxX: Math.max(left, right - width) };
}

function curiosityBounds(entity) {
  const inset = innerWidth <= 560 ? 20 : 24;
  const tabletLabelTop = entity === curiosityLabel && innerWidth > 560 && innerWidth <= 1200
    ? aboutCenter.getBoundingClientRect().top - entity.height - 24
    : Infinity;
  const cvLane = entity === cvDownloadLabel && innerWidth > 1200 && document.body.dataset.route === 'cv'
    ? cvDownloadLaneBounds(entity.width)
    : null;
  return {
    minX: cvLane?.minX ?? inset,
    maxX: cvLane?.maxX ?? Math.max(inset, innerWidth - entity.width - inset),
    minY: 72,
    maxY: Math.max(72, Math.min(innerHeight - entity.height - inset, tabletLabelTop))
  };
}

function clampCuriosity(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function moveCuriosity(entity, elapsed) {
  const bounds = curiosityBounds(entity);
  const previousX = entity.x;
  const previousY = entity.y;
  entity.x += entity.vx * elapsed;
  entity.y += entity.vy * elapsed;
  if (entity.x <= bounds.minX || entity.x >= bounds.maxX) {
    entity.x = clampCuriosity(entity.x, bounds.minX, bounds.maxX);
    entity.vx *= -1;
  }
  if (entity.y <= bounds.minY || entity.y >= bounds.maxY) {
    entity.y = clampCuriosity(entity.y, bounds.minY, bounds.maxY);
    entity.vy *= -1;
  }
  if (entity === curiosityLabel && innerWidth >= 900) {
    const center = aboutCenter.getBoundingClientRect();
    const gap = 16;
    const left = center.left - gap;
    const right = center.right + gap;
    const top = center.top - gap;
    const bottom = center.bottom + gap;
    const overlaps = entity.x < right && entity.x + entity.width > left
      && entity.y < bottom && entity.y + entity.height > top;
    if (overlaps) {
      if (previousX + entity.width <= left || previousX >= right) {
        entity.x = previousX < left ? left - entity.width : right;
        entity.vx *= -1;
      } else if (previousY + entity.height <= top || previousY >= bottom) {
        entity.y = previousY < top ? top - entity.height : bottom;
        entity.vy *= -1;
      } else {
        const leaveLeft = Math.abs(entity.x - (left - entity.width)) < Math.abs(entity.x - right);
        entity.x = leaveLeft ? left - entity.width : right;
        entity.vx = Math.abs(entity.vx) * (leaveLeft ? -1 : 1);
      }
    }
  }
  placeCuriosity(entity);
}

function curiosityDestination(entity, index) {
  const desktop = [[.12, .18], [.65, .15], [.35, .33], [.72, .43], [.08, .58], [.48, .68], [.21, .84], [.68, .82]];
  const mobile = [[.04, .12], [.62, .21], [.14, .32], [.59, .43], [.05, .55], [.45, .66], [.13, .78], [.54, .89]];
  const [horizontal, vertical] = (innerWidth <= 640 ? mobile : desktop)[index];
  const bounds = curiosityBounds(entity);
  return {
    x: bounds.minX + horizontal * (bounds.maxX - bounds.minX),
    y: bounds.minY + vertical * (bounds.maxY - bounds.minY)
  };
}

function animateCuriosities(now) {
  if (document.body.dataset.route !== 'about' || curiosityMotionPreference.matches) {
    curiosityFrame = 0;
    return;
  }
  const elapsed = Math.min((now - curiosityLastTime) / 1000, .05);
  curiosityLastTime = now;
  if (curiosityMode === 'label') moveCuriosity(curiosityLabel, elapsed);
  else for (const particle of curiosityParticles) {
    if (!particle.arrived) {
      const progress = clampCuriosity((now - particle.start) / 1150, 0, 1);
      particle.x = particle.originX + (particle.targetX - particle.originX) * progress;
      particle.y = particle.originY + (particle.targetY - particle.originY) * progress;
      if (progress === 1) particle.arrived = true;
      placeCuriosity(particle);
    } else moveCuriosity(particle, elapsed);
  }
  curiosityFrame = requestAnimationFrame(animateCuriosities);
}

function startCuriosityMotion() {
  if (curiosityFrame || (innerWidth <= 560 && curiosityMode === 'label') || curiosityMotionPreference.matches || document.body.dataset.route !== 'about') return;
  curiosityLastTime = performance.now();
  curiosityFrame = requestAnimationFrame(animateCuriosities);
}

function stopCuriosityMotion() {
  cancelAnimationFrame(curiosityFrame);
  curiosityFrame = 0;
}

function resetCuriosities() {
  clearTimeout(curiosityPopTimer);
  curiosityMode = 'label';
  curiosityParticles = [];
  curiosityTrigger.hidden = false;
  curiosityTrigger.classList.remove('is-popping');
  curiosityTrigger.setAttribute('aria-expanded', 'false');
  curiosityWords.hidden = true;
  for (const term of curiosityTerms) term.style.opacity = '';
}

function enterCuriosities() {
  resetCuriosities();
  curiosityLabel.width = curiosityTrigger.offsetWidth;
  curiosityLabel.height = curiosityTrigger.offsetHeight;
  const bounds = curiosityBounds(curiosityLabel);
  curiosityLabel.x = innerWidth <= 560 ? bounds.minX : clampCuriosity(innerWidth * .1578, bounds.minX, bounds.maxX);
  curiosityLabel.y = innerWidth <= 560 ? bounds.minY : clampCuriosity(innerHeight * .4639, bounds.minY, bounds.maxY);
  placeCuriosity(curiosityLabel);
  startCuriosityMotion();
}

function burstCuriosities() {
  if (curiosityMode !== 'label') return;
  const label = curiosityTrigger.getBoundingClientRect();
  const centerX = label.left + label.width / 2;
  const centerY = label.top + label.height / 2;
  curiosityMode = 'words';
  curiosityTrigger.setAttribute('aria-expanded', 'true');
  curiosityTrigger.classList.add('is-popping');
  curiosityWords.hidden = false;
  const now = performance.now();
  curiosityParticles = curiosityTerms.map((element, index) => {
    const particle = {
      element,
      width: element.offsetWidth,
      height: element.offsetHeight,
      x: 0, y: 0,
      vx: (index % 2 ? -1 : 1) * (18 + index * 3),
      vy: (index % 3 ? 1 : -1) * (16 + index * 2),
      start: now,
      arrived: false
    };
    particle.originX = centerX - particle.width / 2;
    particle.originY = centerY - particle.height / 2;
    const target = curiosityDestination(particle, index);
    particle.targetX = target.x;
    particle.targetY = target.y;
    particle.x = particle.originX;
    particle.y = particle.originY;
    element.style.opacity = '1';
    placeCuriosity(particle);
    return particle;
  });
  if (curiosityMotionPreference.matches) {
    for (const particle of curiosityParticles) {
      particle.x = particle.targetX;
      particle.y = particle.targetY;
      particle.arrived = true;
      particle.settledAt = now;
      particle.element.style.opacity = '1';
      placeCuriosity(particle);
    }
  } else startCuriosityMotion();
  curiosityPopTimer = setTimeout(() => {
    curiosityTrigger.hidden = true;
    curiosityWords.focus();
  }, curiosityMotionPreference.matches ? 0 : 420);
}

function animateCvDownload(now) {
  if (document.body.dataset.route !== 'cv' || curiosityMotionPreference.matches || cvDownloadExpanded) {
    cvDownloadFrame = 0;
    return;
  }
  moveCuriosity(cvDownloadLabel, Math.min((now - cvDownloadLastTime) / 1000, .05));
  cvDownloadLastTime = now;
  cvDownloadFrame = requestAnimationFrame(animateCvDownload);
}

function startCvDownloadMotion() {
  if (cvDownloadFrame || innerWidth <= 1200 || curiosityMotionPreference.matches || document.body.dataset.route !== 'cv' || cvDownloadExpanded) return;
  cvDownloadLastTime = performance.now();
  cvDownloadFrame = requestAnimationFrame(animateCvDownload);
}

function stopCvDownloadMotion() {
  cancelAnimationFrame(cvDownloadFrame);
  cvDownloadFrame = 0;
}

function resetCvDownload() {
  clearTimeout(cvDownloadPopTimer);
  cvDownloadExpanded = false;
  cvDownloadTrigger.hidden = false;
  cvDownloadTrigger.classList.remove('is-bursting');
  cvDownloadTrigger.setAttribute('aria-expanded', 'false');
  cvDownloadOptions.classList.remove('is-open');
  cvDownloadOptions.hidden = true;
}

function enterCvDownload() {
  resetCvDownload();
  if (innerWidth <= 1200) {
    stopCvDownloadMotion();
    return;
  }
  cvDownloadLabel.width = cvDownloadTrigger.offsetWidth;
  cvDownloadLabel.height = cvDownloadTrigger.offsetHeight;
  const bounds = curiosityBounds(cvDownloadLabel);
  cvDownloadLabel.x = innerWidth <= 560 ? bounds.minX : clampCuriosity(innerWidth * .68, bounds.minX, bounds.maxX);
  cvDownloadLabel.y = innerWidth <= 560 ? bounds.maxY : clampCuriosity(innerHeight * .36, bounds.minY, bounds.maxY);
  placeCuriosity(cvDownloadLabel);
  startCvDownloadMotion();
}

function openCvDownload() {
  if (cvDownloadExpanded) return;
  stopCvDownloadMotion();
  cvDownloadExpanded = true;
  cvDownloadTrigger.setAttribute('aria-expanded', 'true');
  cvDownloadTrigger.classList.add('is-bursting');
  cvDownloadOptions.hidden = false;
  const origin = cvDownloadTrigger.getBoundingClientRect();
  const centerX = origin.left + origin.width / 2;
  const centerY = origin.top + origin.height / 2;
  const spread = innerWidth <= 560 ? 72 : 112;
  cvDownloadChoices.forEach((choice, index) => {
    const entity = { width: choice.offsetWidth, height: choice.offsetHeight };
    const bounds = curiosityBounds(entity);
    const lane = innerWidth > 1200 ? cvDownloadLaneBounds(entity.width) : bounds;
    const originX = centerX - entity.width / 2;
    const originY = centerY - entity.height / 2;
    choice.style.setProperty('--origin-x', `${originX}px`);
    choice.style.setProperty('--origin-y', `${originY}px`);
    choice.style.setProperty('--target-x', `${clampCuriosity(innerWidth > 1200 ? originX : originX + (index === 0 ? -spread : spread), lane.minX, lane.maxX)}px`);
    choice.style.setProperty('--target-y', `${clampCuriosity(originY + (index === 0 ? -30 : 30), bounds.minY, bounds.maxY)}px`);
  });
  void cvDownloadOptions.offsetWidth;
  requestAnimationFrame(() => cvDownloadOptions.classList.add('is-open'));
  cvDownloadPopTimer = setTimeout(() => {
    cvDownloadTrigger.hidden = true;
    cvDownloadChoices[0].focus();
  }, curiosityMotionPreference.matches ? 0 : 340);
}

function cvItemKey(item) {
  const section = item.closest('.cv-group').className.match(/\bcv-(projects|research)\b/)[1];
  return `${section}:${item.querySelector('h3').textContent.trim()}`;
}

function applyCvFilters() {
  for (const group of cvFilterGroups) {
    let visible = 0;
    for (const item of group.querySelectorAll('.cv-entry, .cv-project')) {
      const tags = window.CV_TAGS?.[cvItemKey(item)] || [];
      item.hidden = selectedCvTags.size !== allCvTags.length && !tags.some(tag => selectedCvTags.has(tag));
      if (!item.hidden) visible++;
    }
    group.hidden = visible === 0;
  }
  for (const button of cvFilterButtons) {
    const selected = selectedCvTags.has(button.dataset.cvFilter);
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = `[${selected ? '-' : '+'}] ${button.dataset.cvLabel}`;
  }
  cvScrollPanels.forEach(panel => {
    panel.scrollTop = 0;
    updateCvBlockOpacity(panel);
  });
  queueGridGuides();
}

function animateRoute(view) {
  clearTimeout(entranceTimer);
  document.querySelectorAll('.route-enter').forEach(item => item.classList.remove('route-enter'));
  if (innerWidth <= 560 || workDetailRoutes.has(view.dataset.view) || view.dataset.view === 'works'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const isVisible = item => {
    if (item.hidden || item.closest('[hidden]')) return false;
    const rect = item.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return false;
    const panel = item.closest('.cv-left-column, .cv-right-column');
    if (!panel) return true;
    const bounds = panel.getBoundingClientRect();
    return rect.bottom > bounds.top && rect.top < bounds.bottom;
  };
  const shown = [];
  const addLane = (items, start, step) => [...items].filter(isVisible).forEach((item, index) => {
    item.style.setProperty('--enter-delay', `${start + Math.min(index, 12) * step}ms`);
    item.classList.add('route-enter');
    shown.push(item);
  });
  if (view.dataset.view === 'cv') {
    addLane(view.querySelectorAll('.cv-title, .cv-intro h2, .cv-disciplines li'), 0, 48);
    addLane(view.querySelectorAll('.cv-left-column .cv-group > h2, .cv-left-column .cv-entry'), 390, 75);
    addLane(view.querySelectorAll('.cv-right-column .cv-group > h2, .cv-right-column .cv-project, .cv-right-column .cv-entry'), 390, 75);
  } else if (view.dataset.view === 'works') {
    addLane(view.querySelectorAll('.project-trigger'), 0, 85);
    addLane(view.querySelectorAll('.project-navigation'), 0, 85);
  } else {
    addLane(view.querySelectorAll('.about-mark, .about-title, .about-bio__intro p'), 0, 75);
  }
  entranceTimer = setTimeout(() => shown.forEach(item => item.classList.remove('route-enter')), 1850);
}

let projectEntryVersion = 0;
let projectEntryRemaining = 0;

function resetProjectEntry() {
  projectEntryVersion++;
  projectEntryRemaining = 0;
  document.querySelectorAll('.echo-view.is-project-pending, .echo-view.is-project-entering')
    .forEach(view => view.classList.remove('is-project-pending', 'is-project-entering'));
  document.querySelectorAll('.is-project-entry-piece')
    .forEach(piece => {
      piece.classList.remove('is-project-entry-piece');
      piece.style.removeProperty('--project-entry-delay');
    });
}

async function startProjectEntry(view) {
  const version = projectEntryVersion;
  const pieces = [...view.querySelectorAll('.echo-media, .echo-title, .echo-summary, .echo-related, .echo-story__section, .echo-project-details')]
    .filter(element => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.top < innerHeight && rect.bottom > 0
        && getComputedStyle(element).visibility !== 'hidden';
    });
  pieces.forEach(piece => {
    const delay = piece.matches('.echo-media') ? 0
      : piece.matches('.echo-title') ? 90
      : piece.matches('.echo-summary') ? 170
      : piece.matches('.echo-related') ? 250
      : 340;
    piece.style.setProperty('--project-entry-delay', `${delay}ms`);
    piece.classList.add('is-project-entry-piece');
  });
  const images = [...view.querySelectorAll('img')].filter(image => {
    const rect = image.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.top < innerHeight && rect.bottom > 0
      && getComputedStyle(image).visibility !== 'hidden';
  }).slice(0, 4);
  images.forEach(image => { image.loading = 'eager'; });
  let timeoutId;
  await Promise.race([
    Promise.allSettled(images.map(image => image.decode())),
    new Promise(resolve => { timeoutId = setTimeout(resolve, 2500); }),
  ]);
  clearTimeout(timeoutId);
  if (version !== projectEntryVersion || view.hidden) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (version !== projectEntryVersion || view.hidden) return;
    view.classList.remove('is-project-pending');
    if (curiosityMotionPreference.matches || !pieces.length) {
      pieces.forEach(piece => {
        piece.classList.remove('is-project-entry-piece');
        piece.style.removeProperty('--project-entry-delay');
      });
      return;
    }
    projectEntryRemaining = pieces.length;
    view.classList.add('is-project-entering');
  }));
}

document.querySelector('.screen').addEventListener('animationend', event => {
  if (event.animationName !== 'project-route-rise' || !event.target.classList?.contains('is-project-entry-piece')) return;
  projectEntryRemaining--;
  if (projectEntryRemaining <= 0) resetProjectEntry();
});

function prepareCvScrollReveal() {
  if (!cvRevealObserver) return;
  cvRevealObserver.disconnect();
  const items = document.querySelectorAll('.cv-group > h2, .cv-entry, .cv-project');
  items.forEach(item => item.classList.remove('cv-scroll-reveal', 'is-visible'));
  if (document.body.dataset.route !== 'cv' || !mobileCvQuery.matches || innerWidth <= 560 || curiosityMotionPreference.matches) return;
  items.forEach(item => {
    if (item.closest('[hidden]') || item.getBoundingClientRect().top < innerHeight * .9) return;
    item.classList.add('cv-scroll-reveal');
    cvRevealObserver.observe(item);
  });
}

function syncEchoVideo() {
  const onEcho = document.body.dataset.route === 'embodied-echo'
    && !curiosityMotionPreference.matches;
  const mediaBounds = echoMedia.getBoundingClientRect();
  const mediaVisible = getComputedStyle(echoMedia).display !== 'none'
    && mediaBounds.bottom > 0 && mediaBounds.top < innerHeight;
  const openingActive = onEcho
    && pendingEchoImage === 0
    && echoMedia.dataset.imageSlot === '0'
    && mediaVisible;
  const active = onEcho
    && pendingEchoImage === 3
    && echoMedia.dataset.imageSlot === '3'
    && mediaVisible;
  const fusionActive = onEcho
    && pendingEchoImage === 6
    && echoMedia.dataset.imageSlot === '6'
    && mediaVisible;
  const simulatorActive = onEcho
    && pendingEchoImage === 5
    && echoMedia.dataset.imageSlot === '5'
    && mediaVisible;
  const inlineActive = onEcho && echoInlineVisible
    && echoInlineVideo.getClientRects().length > 0;
  const simulatorInlineActive = onEcho && echoSimulatorInlineVisible
    && echoToolInlineFigure.getClientRects().length > 0;
  const fusionInlineActive = onEcho && echoFusionInlineVisible
    && echoFusionInlineFigure.getClientRects().length > 0;
  [[echoOpeningVideo, openingActive], [echoVideo, active], [echoFusionVideo, fusionActive], [echoSimulatorVideo, simulatorActive], [echoToolModelingVideo, simulatorActive], [echoInlineVideo, inlineActive], [echoSimulatorInlineVideo, simulatorInlineActive], [echoToolModelingInlineVideo, simulatorInlineActive], ...echoFusionInlineVideos.map(video => [video, fusionInlineActive])].forEach(([video, shouldPlay]) => {
    if (shouldPlay) {
      if (video.paused) video.play().catch(() => {
        if (video === echoInlineVideo || video === echoSimulatorInlineVideo || video === echoToolModelingInlineVideo || echoFusionInlineVideos.includes(video)) video.controls = true;
      });
    } else if (!video.paused) {
      video.pause();
      video.currentTime = 0;
    }
  });
}

function setEchoMediaSlot(slot) {
  echoMedia.dataset.imageSlot = String(slot);
  echoMediaCaption.textContent = echoMediaCaptions[slot] || '';
}

function updateEchoImage() {
  if (innerWidth <= 560) {
    clearTimeout(echoImageSwitchTimer);
    pendingEchoImage = 0;
    if (echoMedia.dataset.imageSlot !== '0') setEchoMediaSlot(0);
    echoMedia.classList.remove('is-switching');
    syncEchoVideo();
    return;
  }
  const focusLine = projectTitleReadingLine(document.querySelector('[data-view="embodied-echo"]')) + 120;
  let nextImage = 0;
  echoStorySections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= focusLine) nextImage = index + 1;
  });
  if (echoProjectDetails?.getBoundingClientRect().top <= focusLine) nextImage = 9;
  if (nextImage === pendingEchoImage) {
    syncEchoVideo();
    return;
  }
  pendingEchoImage = nextImage;
  clearTimeout(echoImageSwitchTimer);
  if (echoMedia.dataset.imageSlot === String(nextImage) || innerWidth <= 560 || curiosityMotionPreference.matches) {
    setEchoMediaSlot(nextImage);
    echoMedia.classList.remove('is-switching');
    syncEchoVideo();
    return;
  }
  echoMedia.classList.add('is-switching');
  syncEchoVideo();
  echoImageSwitchTimer = setTimeout(() => {
    setEchoMediaSlot(pendingEchoImage);
    echoMedia.classList.remove('is-switching');
    syncEchoVideo();
  }, 210);
}

function updateProjectEchoMedia() {
  if (document.body.dataset.route !== 'project-echo') {
    projectEchoContextRevealed = false;
    projectEchoTechnicalRevealed = false;
    projectEchoTechnicalWheelProgress = 0;
    projectEchoChapterWheelLocked = false;
    clearTimeout(projectEchoChapterWheelTimer);
    if (projectEchoWorldDialog.open) projectEchoWorldDialog.close();
    syncProjectEchoWorldPreviews();
    syncProjectEchoSystemFlow();
    pauseProjectEchoSequence(projectEchoSequenceVideos);
    pauseProjectEchoSequence(projectEchoInlineSequenceVideos);
    pauseProjectEchoWorldVideos(projectEchoMobileWorldVideos);
    projectEchoMobileWorldInView = false;
    projectEchoInlineSequenceInView = false;
    return;
  }
  const storySnapTop = parseFloat(getComputedStyle(projectEchoStorySections[0]).scrollMarginTop) || projectTitleReadingLine(projectEchoPage);
  const focusLine = innerWidth > 1200 ? storySnapTop + 12 : projectTitleReadingLine(projectEchoPage) + 24;
  const detailsSnapTop = parseFloat(getComputedStyle(projectEchoDetails).scrollMarginTop) || 0;
  const detailsNaturalTop = projectEchoPage.getBoundingClientRect().top
    + readingDetailsNaturalOffset(projectEchoPage, projectEchoPage.querySelector('.project-echo-story'), projectEchoDetails);
  const detailsSnapped = detailsNaturalTop <= detailsSnapTop + 12;
  let visual = 'opening';
  if (innerWidth > 1200) {
    for (const marker of projectEchoVisualMarkers) {
      if (marker.getBoundingClientRect().top <= focusLine) visual = marker.dataset.echoVisual;
    }
    if (projectEchoInfrastructureMarker.getBoundingClientRect().top <= focusLine) projectEchoContextRevealed = false;
    else if (projectEchoContextRevealed && visual === 'witnessing') visual = 'infrastructure';
    if (projectEchoTechnicalMarker.getBoundingClientRect().top <= focusLine) projectEchoTechnicalRevealed = false;
    else if (projectEchoTechnicalRevealed && visual === 'technical-process') visual = 'system';
    if (detailsSnapped) visual = 'gallery';
  }
  if (visual === 'gallery' && projectEchoMedia.dataset.visual !== 'gallery') alignProjectEchoGallery();
  if (projectEchoMedia.dataset.visual !== visual) {
    projectEchoMedia.classList.remove('is-visual-rising');
    if (projectEchoMedia.dataset.visual === 'exhibition') resetProjectEchoVideo();
    if (projectEchoMedia.dataset.visual === 'character') pauseProjectEchoSequence(projectEchoSequenceVideos);
    projectEchoMedia.dataset.visual = visual;
    projectEchoImages.forEach(image => image.classList.toggle('is-active', image.dataset.visualImage === visual));
    if (innerWidth > 1200 && !curiosityMotionPreference.matches && !['opening', 'blank', 'gallery'].includes(visual)) {
      void projectEchoMedia.querySelector('.project-echo-opening').offsetWidth;
      projectEchoMedia.classList.add('is-visual-rising');
    }
    if (visual === 'character') startProjectEchoSequence(projectEchoSequenceVideos);
    const captions = {
      opening: 'PROJECT ECHO',
      witnessing: 'ICLOUD ACCESS ERROR',
      infrastructure: 'CLOUD INFRASTRUCTURE',
      idea: '',
      worlds: '',
      character: '',
      'technical-process': 'FACE MAPPING / TECHNICAL PROCESS',
      physical: 'PHYSICAL ECHO / EXHIBITION',
      system: 'SYSTEM FLOW',
      exhibition: 'EXHIBITION VIDEO',
      gallery: ''
    };
    projectEchoMediaCaption.textContent = captions[visual] || '';
  }
  syncProjectEchoWorldPreviews();
  syncProjectEchoSystemFlow();
  const inlineRect = projectEchoInlineSequenceVideos[0].getBoundingClientRect();
  const inlineInView = innerWidth <= 1200 && inlineRect.top < innerHeight * .85 && inlineRect.bottom > innerHeight * .15;
  if (inlineInView !== projectEchoInlineSequenceInView) {
    projectEchoInlineSequenceInView = inlineInView;
    if (inlineInView) startProjectEchoSequence(projectEchoInlineSequenceVideos);
    else pauseProjectEchoSequence(projectEchoInlineSequenceVideos);
  }
  syncProjectEchoMobileWorldVideo();
}

let projectEchoMediaFrame = 0;
function queueProjectEchoMedia() {
  if (projectEchoMediaFrame || document.body.dataset.route !== 'project-echo') return;
  projectEchoMediaFrame = requestAnimationFrame(() => {
    projectEchoMediaFrame = 0;
    updateProjectEchoMedia();
  });
}

function updateLieuCaseMedia() {
  const route = document.body.dataset.route;
  const view = lieuCaseViews.get(route);
  if (!view) return;
  const media = view.querySelector('.lieu-case-media');
  const focusLine = projectTitleReadingLine(view) + 120;
  let visual = 'opening';
  for (const section of lieuCaseSections.get(route)) {
    if (section.getBoundingClientRect().top <= focusLine) visual = section.dataset.lieuVisual;
  }
  if (view === lieuGalleryPage && innerWidth > 1200) {
    const detailsPinTop = parseFloat(getComputedStyle(lieuProjectDetails).top) || 0;
    const galleryStart = view.getBoundingClientRect().top
      + readingDetailsNaturalOffset(view, view.querySelector('.echo-story'), lieuProjectDetails);
    if (galleryStart <= detailsPinTop + 1) {
      visual = galleryStart + lieuGallerySection.offsetHeight <= 1 ? 'references' : 'gallery';
    }
  }
  if (innerWidth <= 560) visual = 'opening';
  if (media.dataset.lieuCurrent !== visual) {
    media.dataset.lieuCurrent = visual;
    lieuCasePanels.get(route).forEach(panel => {
      const active = panel.dataset.lieuPanel === visual;
      panel.classList.toggle('is-active', active);
      const video = panel.querySelector('video');
      if (video) {
        if (active && lieuDesktopVideoQuery.matches) video.play().catch(() => {});
        else video.pause();
      }
    });
    const captions = {
      opening: document.body.dataset.route === 'lieu-tools' ? 'LIEU / DESIGN TOOLS' : 'LIEU / ROBOTAXI PHYSICAL AI COMPANION',
      mockup: 'EARLY PHYSICAL PROTOTYPE / FORM STUDY',
      research: 'REFERENCE STUDY / CABIN INTERFACE AND VEHICLE',
      interaction: '',
      scenarios: 'LIEU / SERVICE SCENARIOS',
      prototype: 'LIEU PROTOTYPE / ENGINEERING BY SEONGHYEOK SHIN',
      tools: 'LIEU / DESIGN TOOLS',
      exhibition: 'LIEU / ROBOWORLD 2026',
      gallery: '',
      references: '',
      eyes: 'ROBOT EYE MOTION EDITOR / EXPORTED ANIMATION',
      controller: 'PROTOTYPE INSTALLATION / LIEU SEQUENCE EDITOR',
      refining: 'LIEU SEQUENCE EDITOR / MOTION, LIGHT AND EYES'
    };
    media.querySelector('[data-lieu-caption]').textContent = captions[visual] || '';
  }
  if (view === lieuGalleryPage) syncLieuGalleryVideos();
}
let lieuCaseMediaFrame = 0;
function queueLieuCaseMedia() {
  if (lieuCaseMediaFrame || !lieuCaseViews.has(document.body.dataset.route)) return;
  lieuCaseMediaFrame = requestAnimationFrame(() => {
    lieuCaseMediaFrame = 0;
    updateLieuCaseMedia();
  });
}

function updateEchoBlockOpacity() {
  if (document.body.dataset.route === 'embodied-echo') updateEchoImage();
  echoFadeBlocks.forEach(block => block.style.removeProperty('--echo-block-opacity'));
}

function queueEchoBlockOpacity() {
  if (echoFadeFrame || document.body.dataset.route !== 'embodied-echo') return;
  echoFadeFrame = requestAnimationFrame(() => {
    echoFadeFrame = 0;
    updateEchoBlockOpacity();
  });
}

function cancelEchoSnap() {
  clearTimeout(echoSnapTimer);
  cancelAnimationFrame(echoSnapFrame);
  echoSnapActive = false;
  echoSnapFrame = 0;
}

function scheduleEchoSnap() {
  if (innerWidth <= 560 || document.body.dataset.route !== 'embodied-echo' || curiosityMotionPreference.matches || echoSnapActive) return;
  clearTimeout(echoSnapTimer);
  echoSnapTimer = setTimeout(() => {
    if (scrollY < 40) return;
    const offset = innerWidth > 1200
      ? echoMedia.querySelector('.echo-media__rectangle').getBoundingClientRect().top
      : projectTitleReadingLine(document.querySelector('[data-view="embodied-echo"]'))
        + Math.min(48, Math.max(24, innerWidth * .025));
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const start = scrollY;
    const nearEnd = start >= maxScroll - Math.min(240, innerHeight * .2);
    const captureDistance = Math.min(360, Math.max(180, innerHeight * .34));
    if (echoLastSnapIndex >= 0 && Math.abs(start - echoLastSnapY) < 12) return;
    if (Math.abs(start - echoLastSnapY) > captureDistance) echoLastSnapIndex = -1;
    const targets = [
      ...echoStorySections.map(section =>
        Math.min(maxScroll, Math.max(0, start + section.getBoundingClientRect().top - offset))
      ),
      Math.min(maxScroll, Math.max(0, start + echoProjectDetails.getBoundingClientRect().top - projectTitleReadingLine(document.querySelector('[data-view="embodied-echo"]'))))
    ];
    const candidates = targets.map((target, index) => ({ target, index, distance: target - start }))
      .filter(({ index, distance }) => (!nearEnd || index === echoStorySections.length)
        && index !== echoLastSnapIndex
        && Math.abs(distance) >= 2
        && Math.abs(distance) <= captureDistance
        && (echoScrollDirection > 0 ? distance >= -80
          : echoScrollDirection < 0 ? distance <= 80 : true));
    if (!candidates.length) return;
    const nearest = candidates.reduce((best, item) =>
      Math.abs(item.distance) < Math.abs(best.distance) ? item : best
    );
    const { distance, index } = nearest;
    echoSnapActive = true;
    const began = performance.now();
    const duration = Math.min(850, Math.max(480, 420 + Math.abs(distance) * 1.25));
    const step = now => {
      if (!echoSnapActive) return;
      const progress = Math.min(1, (now - began) / duration);
      const eased = progress * progress * progress * (progress * (progress * 6 - 15) + 10);
      window.scrollTo(0, start + distance * eased);
      if (progress < 1) echoSnapFrame = requestAnimationFrame(step);
      else {
        echoSnapActive = false;
        echoSnapFrame = 0;
        echoLastSnapIndex = index;
        echoLastSnapY = nearest.target;
      }
    };
    echoSnapFrame = requestAnimationFrame(step);
  }, 170);
}

function updateAboutBio() {
  if (document.body.dataset.route !== 'about' && !aboutBio.classList.contains('is-photo-mode')) return;
  const galleryTop = aboutGallery.getBoundingClientRect().top;
  const photoMode = document.body.dataset.route === 'about'
    && galleryTop <= (aboutBio.classList.contains('is-photo-mode') ? 40 : 0);
  if (photoMode === aboutBio.classList.contains('is-photo-mode')
    && aboutBioIntro.getAttribute('aria-hidden') === String(photoMode)) return;
  aboutBio.classList.toggle('is-photo-mode', photoMode);
  aboutBioIntro.setAttribute('aria-hidden', String(photoMode));
  aboutBioPhoto.setAttribute('aria-hidden', String(!photoMode));
  aboutLinks.inert = photoMode;
  aboutLinks.setAttribute('aria-hidden', String(photoMode));
}

function applyAboutPhotoOrder() {
  const items = [...aboutGallery.querySelectorAll('li')];
  const byId = new Map(items.map(item => {
    const filename = item.querySelector('img')?.getAttribute('src') || '';
    return [Number(filename.match(/photo-(\d{3})\.jpg$/)?.[1]), item];
  }));
  const savedOrder = Array.isArray(window.ABOUT_PHOTO_ORDER) ? window.ABOUT_PHOTO_ORDER : [];
  const order = [];
  const seen = new Set();
  for (const id of [...savedOrder, ...byId.keys()]) {
    if (byId.has(id) && !seen.has(id)) {
      order.push(id);
      seen.add(id);
    }
  }
  aboutGallery.replaceChildren(...order.map(id => byId.get(id)));
}

let aboutGalleryLayoutKey = '';
function layoutAboutGallery() {
  if (aboutGallery.closest('[hidden]')) return;
  const galleryWidth = aboutGallery.clientWidth;
  const columnCount = innerWidth <= 560 ? 2 : innerWidth <= 1200 ? 3 : 5;
  const layoutKey = `${galleryWidth}:${columnCount}`;
  if (!galleryWidth || layoutKey === aboutGalleryLayoutKey) return;
  const items = [...aboutGallery.children];
  const gap = parseFloat(getComputedStyle(aboutGallery).columnGap) || 6;
  let verticalGap = parseFloat(getComputedStyle(aboutGallery).getPropertyValue('--gallery-gap')) || gap;
  const columnWidth = (galleryWidth - gap * (columnCount - 1)) / columnCount;
  const photos = items.map(item => {
    const image = item.querySelector('img');
    return {
      item,
      id: Number(image?.getAttribute('src')?.match(/photo-(\d{3})\.jpg$/)?.[1]),
      width: Number(image?.getAttribute('width')) || image?.naturalWidth || 1,
      height: Number(image?.getAttribute('height')) || image?.naturalHeight || 1
    };
  });
  // Keep the removed photo as a layout-only slot when assigning original columns.
  const originalPhotos = [...photos];
  const removedIndex = originalPhotos.findIndex(photo => photo.id === 67);
  originalPhotos.splice(removedIndex < 0 ? originalPhotos.length : removedIndex + 1, 0,
    { id: 68, width: 750, height: 1000 });

  const columns = new Map();
  if (columnCount === 2) {
    const originalHeights = [0, 0];
    for (const photo of originalPhotos) {
      const column = originalHeights[0] <= originalHeights[1] ? 0 : 1;
      columns.set(photo.id, column);
      originalHeights[column] += columnWidth * photo.height / photo.width + verticalGap;
    }
  } else {
    const measure = document.createElement('ol');
    measure.className = 'about-gallery';
    Object.assign(measure.style, {
      position: 'fixed', left: '0', top: '0', width: `${galleryWidth}px`,
      margin: '0', visibility: 'hidden', pointerEvents: 'none',
      columnCount: String(columnCount), columnGap: `${gap}px`
    });
    for (const photo of originalPhotos) {
      const row = document.createElement('li');
      const box = document.createElement('div');
      box.style.aspectRatio = `${photo.width} / ${photo.height}`;
      row.append(box);
      measure.append(row);
    }
    document.body.append(measure);
    verticalGap = parseFloat(getComputedStyle(measure.firstElementChild).marginBottom) || verticalGap;
    const measureLeft = measure.getBoundingClientRect().left;
    [...measure.children].forEach((row, index) => {
      const column = Math.round((row.getBoundingClientRect().left - measureLeft) / (columnWidth + gap));
      columns.set(originalPhotos[index].id, Math.max(0, Math.min(columnCount - 1, column)));
    });
    measure.remove();
  }

  aboutGallery.classList.add('is-stable-masonry');
  const columnHeights = Array(columnCount).fill(0);
  for (const { item, id, width, height } of photos) {
    const column = columns.get(id) ?? 0;
    item.style.width = `${columnWidth}px`;
    item.style.left = `${column * (columnWidth + gap)}px`;
    item.style.top = `${columnHeights[column]}px`;
    columnHeights[column] += columnWidth * height / width + verticalGap;
  }
  aboutGallery.style.height = `${Math.max(...columnHeights) - verticalGap}px`;
  aboutGalleryLayoutKey = layoutKey;
}

function alignLightboxComment() {
  const imageWidth = aboutLightboxImage.getBoundingClientRect().width;
  if (imageWidth) aboutLightboxComment.style.width = `${imageWidth}px`;
}

aboutLightboxImage.addEventListener('load', alignLightboxComment);
window.addEventListener('resize', alignLightboxComment);

function showAboutPhoto(index) {
  activePhoto = (index + activeGalleryButtons.length) % activeGalleryButtons.length;
  const image = activeGalleryButtons[activePhoto].querySelector('img');
  aboutLightboxImage.src = image.getAttribute('src');
  aboutLightboxImage.alt = image.alt;
  aboutLightboxImage.classList.toggle('project-echo-gallery__blurred', image.classList.contains('project-echo-gallery__blurred'));
  aboutLightboxCount.textContent = `${String(activePhoto + 1).padStart(2, '0')} / ${String(activeGalleryButtons.length).padStart(2, '0')}`;
  const filename = image.getAttribute('src').split('/').pop();
  const captions = activeGalleryButtons === projectEchoPhotoButtons
    ? window.PROJECT_ECHO_CAPTIONS
    : activeGalleryButtons === lieuPhotoButtons ? window.LIEU_GALLERY_DATA?.captions : window.ABOUT_PHOTO_CAPTIONS;
  const comment = captions?.[filename]?.korean?.trim() || '';
  aboutLightboxComment.textContent = comment || '';
  aboutLightboxComment.hidden = !comment;
  requestAnimationFrame(alignLightboxComment);
}

function closeAboutPhoto(restoreFocus = true) {
  if (aboutLightbox.hidden) return;
  aboutLightbox.hidden = true;
  document.body.classList.remove('is-lightbox-open');
  aboutLightboxImage.removeAttribute('src');
  if (restoreFocus) photoReturnFocus?.focus();
}

function setupAboutGallery() {
  const images = [...aboutGallery.querySelectorAll('img')];
  galleryPhotoButtons = images.map((image, index) => {
    image.alt = `Archive photograph ${index + 1} of ${images.length}`;
    image.draggable = false;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'about-gallery__open';
    button.setAttribute('aria-label', `Open photograph ${index + 1} of ${images.length}`);
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => {
      activeGalleryButtons = galleryPhotoButtons;
      photoReturnFocus = button;
      showAboutPhoto(index);
      aboutLightbox.hidden = false;
      document.body.classList.add('is-lightbox-open');
      (innerWidth <= 560 ? aboutLightbox : aboutLightboxClose).focus();
    });
    return button;
  });
}

function setupProjectEchoGallery() {
  const images = [...projectEchoGallerySection.querySelectorAll('img')];
  images[0].addEventListener('load', alignProjectEchoGallery, { once: true });
  projectEchoPhotoButtons = images.map((image, index) => {
    image.draggable = false;
    if (image.parentElement.classList.contains('project-echo-photo-item')) {
      image.parentElement.style.setProperty('--photo-ratio', String(Number(image.getAttribute('width')) / Number(image.getAttribute('height'))));
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'about-gallery__open';
    button.setAttribute('aria-label', `Open Project ECHO image ${index + 1} of ${images.length}`);
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => {
      activeGalleryButtons = projectEchoPhotoButtons;
      photoReturnFocus = button;
      showAboutPhoto(index);
      aboutLightbox.hidden = false;
      document.body.classList.add('is-lightbox-open');
      (innerWidth <= 560 ? aboutLightbox : aboutLightboxClose).focus();
    });
    return button;
  });
}
function setupLieuGallery() {
  const images = lieuGalleryItems.map(item => item.querySelector('img')).filter(Boolean);
  for (const video of lieuGallerySection.querySelectorAll('video')) {
    video.parentElement.style.setProperty('--photo-ratio', String(Number(video.getAttribute('width')) / Number(video.getAttribute('height'))));
  }
  images[0]?.addEventListener('load', alignLieuGallery, { once: true });
  lieuPhotoButtons = images.map((image, index) => {
    image.draggable = false;
    image.parentElement.style.setProperty('--photo-ratio', String(Number(image.getAttribute('width')) / Number(image.getAttribute('height'))));
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'about-gallery__open';
    button.setAttribute('aria-label', `Open LIEU image ${index + 1} of ${images.length}`);
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => {
      activeGalleryButtons = lieuPhotoButtons;
      photoReturnFocus = button;
      showAboutPhoto(index);
      aboutLightbox.hidden = false;
      document.body.classList.add('is-lightbox-open');
      (innerWidth <= 560 ? aboutLightbox : aboutLightboxClose).focus();
    });
    return button;
  });
}

function revealAboutGallery() {
  if (innerWidth <= 560 || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    const galleryLeft = aboutGallery.getBoundingClientRect().left;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const column = Math.max(0, Math.min(4, Math.round((entry.boundingClientRect.left - galleryLeft) / (entry.boundingClientRect.width + 8))));
      entry.target.style.setProperty('--gallery-delay', `${column * 45}ms`);
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: .01 });
  aboutGallery.classList.add('is-ready');
  aboutGallery.querySelectorAll('li').forEach(item => observer.observe(item));
}

function alignWorkDetailTitle() {
  const route = document.body.dataset.route;
  if (!workDetailRoutes.has(route) || route === 'embodied-echo') return;

  const view = document.querySelector(`[data-view="${route}"]`);
  if (!view || view.classList.contains('detail-v2')) return;
  const title = view.querySelector('.echo-title');
  const referenceView = document.querySelector('[data-view="embodied-echo"]');
  const screen = document.querySelector('.screen');
  if (!title || !screen) return;

  title.style.translate = 'none';
  title.style.maxWidth = '';
  const referenceStyle = getComputedStyle(referenceView);
  let referenceX;
  if (innerWidth <= 1200) {
    referenceX = title.getBoundingClientRect().left;
  } else if (route === 'physical-ai-lieu' || route === 'lieu-tools') {
    // These pages place the title on the right edge of the opening media.
    referenceX = document.querySelector(`[data-view="${route}"] .echo-media`).getBoundingClientRect().right;
  } else {
    const leftPadding = parseFloat(referenceStyle.paddingLeft);
    const rightPadding = parseFloat(referenceStyle.paddingRight);
    const gap = parseFloat(referenceStyle.columnGap);
    referenceX = screen.getBoundingClientRect().left + leftPadding
      + (screen.clientWidth - leftPadding - rightPadding - gap) * 1045 / 1848;
  }
  if (innerWidth > 560 && innerWidth <= 1200) {
    const screenRight = screen.getBoundingClientRect().right;
    const rightPadding = parseFloat(getComputedStyle(view).paddingRight) || 0;
    title.style.maxWidth = `${Math.max(0, screenRight - referenceX - rightPadding)}px`;
  }
  title.style.translate = `${referenceX - title.getBoundingClientRect().left}px 0`;
}

function updateReadingTitleOverlayVisibility() {
  const view = views.find(item => item.dataset.view === document.body.dataset.route);
  if (innerWidth <= 560 || !view || view.dataset.template !== 'reading') {
    if (!readingTitleOverlay.hidden) readingTitleOverlay.hidden = true;
    if (document.body.classList.contains('has-reading-title-overlay')) document.body.classList.remove('has-reading-title-overlay');
    return;
  }
  const visible = scrollY > (innerWidth <= 1200 ? 12 : 0);
  if (readingTitleOverlay.hidden === visible) readingTitleOverlay.hidden = !visible;
  if (document.body.classList.contains('has-reading-title-overlay') !== visible) document.body.classList.toggle('has-reading-title-overlay', visible);
}

function syncReadingTitleOverlay() {
  const view = views.find(item => item.dataset.view === document.body.dataset.route);
  if (innerWidth <= 560 || !view || view.dataset.template !== 'reading') {
    updateReadingTitleOverlayVisibility();
    return;
  }
  const source = view.querySelector('.echo-title');
  const rect = source.getBoundingClientRect();
  const sourceHeading = source.querySelector('h1');
  const headingStyle = getComputedStyle(sourceHeading);
  readingTitleOverlayHeading.textContent = sourceHeading.textContent;
  readingTitleOverlayHeading.style.fontSize = headingStyle.fontSize;
  readingTitleOverlayHeading.style.lineHeight = headingStyle.lineHeight;
  readingTitleOverlayHeading.style.fontWeight = headingStyle.fontWeight;
  readingTitleOverlayHeading.style.letterSpacing = headingStyle.letterSpacing;
  const stickyTop = parseFloat(getComputedStyle(source).top);
  readingTitleOverlay.style.top = `${Number.isFinite(stickyTop) ? stickyTop : rect.top}px`;
  readingTitleOverlay.dataset.sourceRoute = view.dataset.view;
  readingTitleOverlay.style.left = `${rect.left}px`;
  readingTitleOverlay.style.width = `${rect.width}px`;
  updateReadingTitleOverlayVisibility();
}

function showRoute() {
  const route = location.hash.slice(1).toLowerCase();
  const selected = routes.has(route) ? route : 'about';
  const routeChanged = document.body.dataset.route !== selected;
  const selectedView = views.find(view => view.dataset.view === selected);
  if (routeChanged) resetProjectEntry();
  const projectEntering = routeChanged && workDetailRoutes.has(selected) && !curiosityMotionPreference.matches;
  if (routeChanged) {
    cancelEchoSnap();
    projectHoverAnchor = null;
  }
  if (routeChanged) closeAboutPhoto(false);
  const previousRoute = document.body.dataset.route;
  if (previousRoute !== selected && lieuCaseViews.has(previousRoute)) {
    lieuCaseViews.get(previousRoute).querySelectorAll('video').forEach(video => video.pause());
  }
  if (previousRoute === 'project-echo' && selected !== 'project-echo') {
    resetProjectEchoVideo();
    projectEchoInlineVideo?.pause();
  }
  const resetScroll = previousRoute && previousRoute !== selected;
  if (resetScroll && previousRoute !== 'cv') window.scrollTo(0, 0);
  document.body.dataset.route = selected;
  if (resetScroll && previousRoute === 'cv') window.scrollTo(0, 0);
  if (selected === 'embodied-echo' && routeChanged) {
    clearTimeout(echoImageSwitchTimer);
    pendingEchoImage = 0;
    setEchoMediaSlot(0);
    echoMedia.classList.remove('is-switching');
  }
  syncEchoVideo();
  if (selected === 'works' && innerWidth <= 560) worksEmblem.classList.toggle('is-wiped', projectExpanded);
  else if (selected !== 'works') worksEmblem.classList.remove('is-wiped');
  if (selected !== 'about') {
    stopCuriosityMotion();
    resetCuriosities();
  }
  customCursor.classList.remove('is-visible', 'is-about-note', 'is-about-action', 'is-coming-soon', 'is-default', 'is-square', 'is-pressed');
  for (const view of views) view.hidden = view.dataset.view !== selected;
  syncLieuToolsInlineVideos();
  syncLieuWebsitePreview(selected);
  if (selected === 'about') layoutAboutGallery();
  placeProjectEchoGallery();
  placeLieuGallery();
  alignWorkDetailTitle();
  syncReadingTitleOverlay();
  aboutCuriosities.hidden = selected !== 'about';
  if (selected === 'about') enterCuriosities();
  cvDownloadFloat.hidden = selected !== 'cv';
  if (selected === 'cv' && routeChanged) enterCvDownload();
  else if (selected !== 'cv') {
    stopCvDownloadMotion();
    resetCvDownload();
  }
  for (const link of navLinks) {
    if (link.dataset.nav === selected || (workDetailRoutes.has(selected) && link.dataset.nav === 'works')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (selected === 'works') {
    alignProjectPages();
    alignDetails();
  }
  const pageTitle = workDetailRoutes.has(selected) ? selectedView.querySelector('h1')?.textContent : selected.toUpperCase();
  document.title = `${pageTitle || selected.toUpperCase()} — Chaebin Lee`;
  updateAboutBio();
  animateRoute(selectedView);
  if (routeChanged) prepareCvScrollReveal();
  updateEchoBlockOpacity();
  updateProjectEchoMedia();
  updateLieuCaseMedia();
  queueReadingProgress();
  queueGridGuides(1850);
  if (projectEntering) {
    selectedView.classList.add('is-project-pending');
    void startProjectEntry(selectedView);
  }
}

function showProject(index, expanded = false) {
  activeProject = Math.max(0, Math.min(projectItems.length - 1, index));
  const nextPage = Math.floor(activeProject / projectsPerPage);
  const pageChanged = nextPage !== activeProjectPage;
  activeProjectPage = nextPage;
  projectExpanded = expanded;
  for (const [itemIndex, item] of projectItems.entries()) {
    item.hidden = Math.floor(itemIndex / projectsPerPage) !== activeProjectPage;
    const selected = itemIndex === activeProject;
    const open = selected && projectExpanded;
    item.classList.toggle('is-active', selected);
    item.classList.toggle('is-open', open);
    const trigger = item.querySelector('.project-trigger');
    const details = item.querySelector('.project-details');
    if (details) {
      trigger.setAttribute('aria-expanded', String(open));
      details.classList.toggle('is-open', open);
      details.setAttribute('aria-hidden', String(!open));
    } else {
      trigger.setAttribute('aria-pressed', String(open));
    }
  }
  previousButton.disabled = activeProjectPage === 0;
  nextButton.disabled = activeProjectPage === Math.ceil(projectItems.length / projectsPerPage) - 1;
  if (document.body.dataset.route === 'works') {
    const list = projectItems[activeProject].parentElement;
    if (pageChanged) list.scrollTop = 0;
    const itemBounds = projectItems[activeProject].getBoundingClientRect();
    const listBounds = list.getBoundingClientRect();
    if (itemBounds.bottom > listBounds.bottom) list.scrollTop += itemBounds.bottom - listBounds.bottom;
    else if (itemBounds.top < listBounds.top) list.scrollTop += itemBounds.top - listBounds.top;
  }
  if (innerWidth <= 560) worksEmblem.classList.toggle('is-wiped', projectExpanded);
  queueGridGuides(450);
}

function alignProjectPages() {
  if (document.body.dataset.route !== 'works') return;
  // Keep every page as tall as four collapsed rows so its first item and
  // navigation arrows stay at the same position on the screen.
  const hiddenItems = projectItems.map(item => item.hidden);
  projectItems.forEach((item, index) => { item.hidden = index >= projectsPerPage; });
  const firstPageHeight = projectItems.slice(0, projectsPerPage)
    .reduce((height, item) => height + item.querySelector('.project-trigger').offsetHeight, 0);
  projectItems.forEach((item, index) => { item.hidden = hiddenItems[index]; });
  projectsShell.style.minHeight = `${Math.min(firstPageHeight, projectsList.closest('.works-view').clientHeight)}px`;
  alignWorksEmblem();
}

function alignWorksEmblem() {
  if (document.body.dataset.route !== 'works') return;
  const header = document.querySelector('.site-header');
  const headerBottom = Math.max(
    header.getBoundingClientRect().bottom,
    header.querySelector('.identity').getBoundingClientRect().bottom,
    header.querySelector('.site-nav').getBoundingClientRect().bottom
  );
  const listTop = projectsList.getBoundingClientRect().top;
  const emblemHeight = worksEmblem.getBoundingClientRect().height;
  const top = headerBottom + (listTop - headerBottom - emblemHeight) / 2;
  worksEmblem.style.setProperty('--works-emblem-top', `${Math.max(headerBottom + 8, top)}px`);
}

if ('ResizeObserver' in window) {
  const worksLayoutObserver = new ResizeObserver(alignWorksEmblem);
  worksLayoutObserver.observe(projectsList);
  worksLayoutObserver.observe(projectsList.closest('.works-view'));
}

function alignDetails() {
  for (const project of projectItems) {
    const details = project.querySelector('.project-details');
    if (!details) continue;
    const item = project.getBoundingClientRect();
    const title = project.querySelector('.project-trigger > span:first-child').getBoundingClientRect();
    const zip = project.querySelector('.project-ext').getBoundingClientRect();
    if (!item.width || !title.width || !zip.width) continue;
    details.style.setProperty('--detail-left', `${title.right - item.left}px`);
    details.style.setProperty('--detail-right', `${item.right - zip.left}px`);
  }
}

function projectCursorLabel(trigger) {
  if (!trigger.closest('.project-item').querySelector('.project-details')) return 'COMING SOON';
  return trigger.getAttribute('aria-expanded') === 'true' || trigger.getAttribute('aria-pressed') === 'true' ? '[-]' : '[+]';
}

function isDesktopCv() {
  return document.body.dataset.route === 'cv' && window.innerWidth > 1200;
}

function isAtScrollEnd(panel) {
  return panel.scrollTop >= panel.scrollHeight - panel.clientHeight - 2;
}

function updateCvBlockOpacity(panel) {
  const desktop = isDesktopCv();
  const bounds = panel.getBoundingClientRect();
  for (const block of panel.querySelectorAll('.cv-entry, .cv-project')) {
    if (!desktop || isSafari) {
      block.style.removeProperty('--block-opacity');
      continue;
    }
    const top = block.getBoundingClientRect().top;
    const leaving = Math.min(1, Math.max(0, (top - bounds.top + 24) / 36));
    const entering = Math.min(1, Math.max(0, (bounds.bottom - top) / 48));
    block.style.setProperty('--block-opacity', Math.min(leaving, entering).toFixed(3));
  }
}

for (const panel of cvScrollPanels) {
  let wrapTimer;
  let wrapping = false;
  let opacityFrame;

  panel.addEventListener('scroll', () => {
    if (!opacityFrame) {
      opacityFrame = requestAnimationFrame(() => {
        opacityFrame = 0;
        updateCvBlockOpacity(panel);
      });
    }
    clearTimeout(wrapTimer);
    if (!wrapping && isDesktopCv() && panel.scrollTop > 0 && isAtScrollEnd(panel)) {
      wrapTimer = setTimeout(() => {
        if (!isDesktopCv() || !isAtScrollEnd(panel)) return;
        wrapping = true;
        panel.classList.add('is-wrapping');
        const fadeDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160;
        setTimeout(() => {
          panel.scrollTop = 0;
          updateCvBlockOpacity(panel);
          requestAnimationFrame(() => panel.classList.remove('is-wrapping'));
          setTimeout(() => { wrapping = false; }, 320);
        }, fadeDuration);
      }, 180);
    }
  }, { passive: true });

  panel.addEventListener('wheel', (event) => {
    if (wrapping) event.preventDefault();
  }, { passive: false });
}

for (const button of cvFilterButtons) {
  button.dataset.cvLabel = button.textContent.replace(/^\[[+-]\]\s*/, '');
  button.addEventListener('click', () => {
    const tag = button.dataset.cvFilter;
    if (selectedCvTags.size === allCvTags.length) {
      selectedCvTags.clear();
      selectedCvTags.add(tag);
    } else if (selectedCvTags.has(tag) && selectedCvTags.size === 1) {
      allCvTags.forEach(value => selectedCvTags.add(value));
    } else if (selectedCvTags.has(tag)) {
      selectedCvTags.delete(tag);
    } else {
      selectedCvTags.add(tag);
    }
    const columns = document.querySelector('.cv-columns');
    columns.classList.add('is-filtering');
    clearTimeout(filterTimer);
    filterTimer = setTimeout(() => {
      applyCvFilters();
      requestAnimationFrame(() => columns.classList.remove('is-filtering'));
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160);
  });
}

for (const [index, item] of projectItems.entries()) {
  const trigger = item.querySelector('.project-trigger');
  trigger.addEventListener('click', (event) => {
    if (innerWidth > 560 && window.matchMedia('(hover: hover) and (pointer: fine)').matches && event.detail > 0) return;
    showProject(index, index === activeProject ? !projectExpanded : true);
    customCursorLabel.textContent = projectCursorLabel(trigger);
    customCursor.classList.remove('is-default', 'is-square');
  });
}
for (const button of [previousButton, nextButton]) {
  button.addEventListener('click', () => showProject((activeProjectPage + Number(button.dataset.step)) * projectsPerPage));
}
curiosityTrigger.addEventListener('click', burstCuriosities);
cvDownloadTrigger.addEventListener('click', openCvDownload);
aboutLightbox.addEventListener('click', event => {
  const action = event.target.closest('[data-gallery-action]')?.dataset.galleryAction;
  if (action === 'close') closeAboutPhoto();
  else if (action === 'previous') showAboutPhoto(activePhoto - 1);
  else if (action === 'next') showAboutPhoto(activePhoto + 1);
  else if (!event.target.closest('.about-lightbox__image, .about-lightbox__comment')) closeAboutPhoto();
});
document.addEventListener('keydown', event => {
  if (aboutLightbox.hidden) return;
  if (event.key === 'Escape') closeAboutPhoto();
  else if (event.key === 'ArrowLeft') showAboutPhoto(activePhoto - 1);
  else if (event.key === 'ArrowRight') showAboutPhoto(activePhoto + 1);
  else if (event.key === 'Tab') {
    const controls = [...aboutLightbox.querySelectorAll('button')].filter(button => button.getClientRects().length);
    const current = controls.indexOf(document.activeElement);
    if (event.shiftKey && current <= 0) controls.at(-1).focus();
    else if (!event.shiftKey && current === controls.length - 1) controls[0].focus();
    else return;
  } else return;
  event.preventDefault();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || curiosityMode !== 'words' || document.body.dataset.route !== 'about') return;
  resetCuriosities();
  curiosityTrigger.focus();
  startCuriosityMotion();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !cvDownloadExpanded || document.body.dataset.route !== 'cv') return;
  enterCvDownload();
  cvDownloadTrigger.focus();
});
curiosityMotionPreference.addEventListener('change', () => {
  prepareCvScrollReveal();
  queueEchoBlockOpacity();
  if (curiosityMotionPreference.matches) {
    resetProjectEntry();
    stopCuriosityMotion();
    stopCvDownloadMotion();
    for (const particle of curiosityParticles) {
      particle.x = particle.targetX;
      particle.y = particle.targetY;
      particle.arrived = true;
      particle.settledAt = performance.now();
      particle.element.style.opacity = '1';
      placeCuriosity(particle);
    }
  } else {
    startCuriosityMotion();
    startCvDownloadMotion();
  }
});
window.addEventListener('hashchange', showRoute);
window.addEventListener('hashchange', () => cvScrollPanels.forEach(updateCvBlockOpacity));
window.addEventListener('resize', () => {
  syncLieuWebsitePreview();
  if (document.body.dataset.route === 'about' && innerWidth <= 560) {
    layoutAboutGallery();
    return;
  }
  layoutAboutGallery();
  alignWorkDetailTitle();
  syncReadingTitleOverlay();
  cancelEchoSnap();
  placeProjectEchoGallery();
  placeLieuGallery();
  if (document.body.dataset.route === 'works') worksEmblem.classList.toggle('is-wiped', innerWidth <= 560 && projectExpanded);
  alignProjectPages();
  alignDetails();
  updateAboutBio();
  cvScrollPanels.forEach(updateCvBlockOpacity);
  if (document.body.dataset.route === 'cv') {
    if (cvDownloadExpanded || innerWidth <= 1200) enterCvDownload();
    else {
      cvDownloadLabel.width = cvDownloadTrigger.offsetWidth;
      cvDownloadLabel.height = cvDownloadTrigger.offsetHeight;
      const bounds = curiosityBounds(cvDownloadLabel);
      cvDownloadLabel.x = clampCuriosity(cvDownloadLabel.x, bounds.minX, bounds.maxX);
      cvDownloadLabel.y = clampCuriosity(cvDownloadLabel.y, bounds.minY, bounds.maxY);
      placeCuriosity(cvDownloadLabel);
    }
  }
  prepareCvScrollReveal();
  curiosityLabel.width = curiosityTrigger.offsetWidth;
  curiosityLabel.height = curiosityTrigger.offsetHeight;
  if (curiosityMode === 'label') {
    const bounds = curiosityBounds(curiosityLabel);
    curiosityLabel.x = innerWidth <= 560 ? bounds.minX : clampCuriosity(curiosityLabel.x, bounds.minX, bounds.maxX);
    curiosityLabel.y = innerWidth <= 560 ? bounds.minY : clampCuriosity(curiosityLabel.y, bounds.minY, bounds.maxY);
    placeCuriosity(curiosityLabel);
  } else for (const [index, particle] of curiosityParticles.entries()) {
    particle.width = particle.element.offsetWidth;
    particle.height = particle.element.offsetHeight;
    const bounds = curiosityBounds(particle);
    const target = curiosityDestination(particle, index);
    particle.targetX = target.x;
    particle.targetY = target.y;
    particle.x = clampCuriosity(particle.x, bounds.minX, bounds.maxX);
    particle.y = clampCuriosity(particle.y, bounds.minY, bounds.maxY);
    placeCuriosity(particle);
  }
  queueGridGuides();
  queueEchoBlockOpacity();
  updateProjectEchoMedia();
  updateLieuCaseMedia();
  queueReadingProgress();
});
document.fonts?.ready.then(() => {
  alignWorkDetailTitle();
  syncReadingTitleOverlay();
  alignProjectPages();
  alignDetails();
  queueReadingProgress();
  queueGridGuides();
});
document.addEventListener('scroll', event => {
  updateReadingTitleOverlayVisibility();
  const route = document.body.dataset.route;
  if (!echoSnapActive && scrollY !== echoLastScrollY) {
    echoScrollDirection = Math.sign(scrollY - echoLastScrollY);
  }
  echoLastScrollY = scrollY;
  if (route === 'about') updateAboutBio();
  if (route === 'embodied-echo') {
    queueEchoBlockOpacity();
    scheduleEchoSnap();
  }
  if (route === 'project-echo') {
    queueProjectEchoMedia();
  }
  if (lieuCaseViews.has(route)) queueLieuCaseMedia();
  if (readingProgressViews.has(route)) queueReadingProgress();
  queueGridGuides();
}, { capture: true, passive: true });
const projectEchoWheelScale = 0.85;
document.addEventListener('wheel', event => {
  if (document.body.dataset.route !== 'project-echo' || innerWidth <= 1200 || projectEchoWorldDialog.open) return;
  if (projectEchoChapterWheelLocked) {
    event.preventDefault();
    return;
  }
  const line = parseFloat(getComputedStyle(projectEchoStorySections[0]).scrollMarginTop) || 0;
  const offset = projectEchoContextHeading.getBoundingClientRect().top - line;
  const technicalOffset = projectEchoTechnicalHeading.getBoundingClientRect().top - line;
  const wheelDistance = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1) * projectEchoWheelScale;
  if (wheelDistance > 0 && !projectEchoContextRevealed && projectEchoMedia.dataset.visual === 'witnessing' && Math.abs(offset) <= 32) {
    event.preventDefault();
    if (Math.abs(offset) > 1) window.scrollTo(0, scrollY + offset);
    projectEchoContextRevealed = true;
    holdProjectEchoChapterWheel(120);
    updateProjectEchoMedia();
    return;
  }
  const atTechnicalReveal = !projectEchoTechnicalRevealed
    && projectEchoMedia.dataset.visual === 'technical-process'
    && Math.abs(technicalOffset) <= 32;
  if (wheelDistance > 0 && atTechnicalReveal) {
    event.preventDefault();
    if (Math.abs(technicalOffset) > 1) window.scrollTo(0, scrollY + technicalOffset);
    projectEchoTechnicalWheelProgress += Math.min(wheelDistance, 140);
    if (projectEchoTechnicalWheelProgress >= Math.max(420, innerHeight * .6)) {
      projectEchoTechnicalWheelProgress = 0;
      projectEchoTechnicalRevealed = true;
      holdProjectEchoChapterWheel(260);
      updateProjectEchoMedia();
    }
    return;
  }
  projectEchoTechnicalWheelProgress = 0;
  const stopOffsets = projectEchoChapterStops.map(element => ({
    element,
    offset: element.getBoundingClientRect().top - line
  }));
  const crossed = wheelDistance > 0
    ? stopOffsets.find(item => item.offset > 1 && item.offset - wheelDistance <= 32)
    : stopOffsets.reverse().find(item => item.offset < -1 && item.offset - wheelDistance >= -32);
  if (!crossed) return;
  event.preventDefault();
  window.scrollTo({ top: scrollY + crossed.offset, behavior: curiosityMotionPreference.matches ? 'auto' : 'smooth' });
  if (crossed.element === projectEchoContextHeading) projectEchoContextRevealed = false;
  if (crossed.element === projectEchoTechnicalHeading) {
    projectEchoTechnicalRevealed = false;
    projectEchoTechnicalWheelProgress = 0;
  }
  holdProjectEchoChapterWheel(curiosityMotionPreference.matches ? 120 : 420);
  updateProjectEchoMedia();
}, { passive: false });
let aboutTouchY = null;
document.addEventListener('touchstart', event => {
  aboutTouchY = document.body.dataset.route === 'about' && innerWidth <= 560
    && aboutLightbox.hidden && event.touches.length === 1
    ? event.touches[0].clientY : null;
}, { passive: true });
document.addEventListener('touchmove', event => {
  if (aboutTouchY === null || document.body.dataset.route !== 'about'
    || innerWidth > 560 || !aboutLightbox.hidden || event.touches.length !== 1) return;
  const nextY = event.touches[0].clientY;
  if (nextY > aboutTouchY && event.cancelable) event.preventDefault();
  aboutTouchY = nextY;
}, { passive: false });
document.addEventListener('touchend', () => { aboutTouchY = null; }, { passive: true });
document.addEventListener('touchcancel', () => { aboutTouchY = null; }, { passive: true });
document.addEventListener('visibilitychange', syncLieuGalleryVideos);
document.addEventListener('visibilitychange', syncLieuToolsInlineVideos);
function interruptEchoMotion() {
  cancelEchoSnap();
}
window.addEventListener('wheel', interruptEchoMotion, { passive: true });
window.addEventListener('touchstart', interruptEchoMotion, { passive: true });
window.addEventListener('pointerdown', interruptEchoMotion, { passive: true });
window.addEventListener('keydown', event => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) interruptEchoMotion();
});
document.addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'g' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
  gridGuides.hidden = !gridGuides.hidden;
  if (gridGuides.hidden) {
    cancelAnimationFrame(gridGuideFrame);
    gridGuideFrame = 0;
    gridGuideUntil = 0;
  } else {
    queueGridGuides(1850);
  }
});

{
  const finePointerMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (finePointerMedia.matches) document.documentElement.classList.add('has-custom-cursor');
  finePointerMedia.addEventListener?.('change', event => {
    if (event.matches) document.documentElement.classList.add('has-custom-cursor');
    else {
      document.documentElement.classList.remove('has-custom-cursor');
      customCursor.classList.remove('is-visible');
    }
  });
  const trailText = 'HEY · REACH ME · LETS CREATE TOGETHER · ';
  const trailSpacing = 14;
  let trailPointerId = null;
  let trailX = 0;
  let trailY = 0;
  let trailOffset = 0;
  let trailCharacter = 0;
  let trailClearTimer = 0;
  let lastTouchTime = 0;

  function finishDragTrail() {
    if (trailPointerId === null) return;
    trailPointerId = null;
    document.body.classList.remove('is-drawing-trail');
    dragTrail.classList.add('is-fading');
    clearTimeout(trailClearTimer);
    trailClearTimer = setTimeout(() => {
      if (trailPointerId !== null) return;
      dragTrail.replaceChildren();
      dragTrail.classList.remove('is-fading');
    }, 220);
  }

  function extendDragTrail(x, y) {
    const dx = x - trailX;
    const dy = y - trailY;
    const distance = Math.hypot(dx, dy);
    if (!distance) return;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    for (let step = trailSpacing - trailOffset; step <= distance; step += trailSpacing) {
      const character = trailText[trailCharacter++ % trailText.length];
      if (character !== ' ') {
        const glyph = document.createElement('span');
        glyph.className = 'drag-trail__glyph';
        glyph.textContent = character;
        glyph.style.transform = `translate3d(${trailX + dx * step / distance}px, ${trailY + dy * step / distance}px, 0) translate(-50%, -50%) rotate(${angle}deg)`;
        dragTrail.append(glyph);
        if (dragTrail.childElementCount > 120) dragTrail.firstElementChild.remove();
      }
    }
    trailOffset = (trailOffset + distance) % trailSpacing;
    trailX = x;
    trailY = y;
  }

  function beginDragTrail(event, pointerId) {
    if (event.target.closest('input, textarea, select, video, audio, [contenteditable]')) return;
    clearTimeout(trailClearTimer);
    dragTrail.replaceChildren();
    dragTrail.classList.remove('is-fading');
    trailPointerId = pointerId;
    trailX = event.clientX;
    trailY = event.clientY;
    trailOffset = 0;
    trailCharacter = 0;
    document.body.classList.add('is-drawing-trail');
  }

  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') {
      document.documentElement.classList.remove('has-custom-cursor');
      customCursor.classList.remove('is-visible');
      return;
    }
    if (event.button !== 0) return;
    document.documentElement.classList.add('has-custom-cursor');
    customCursor.classList.add('is-pressed');
    beginDragTrail(event, event.pointerId);
  });
  document.addEventListener('touchstart', () => {
    lastTouchTime = performance.now();
    document.documentElement.classList.remove('has-custom-cursor');
    customCursor.classList.remove('is-visible');
  }, { passive: true });
  document.addEventListener('mousedown', event => {
    if (!window.PointerEvent && event.button === 0 && trailPointerId === null && performance.now() - lastTouchTime > 750) beginDragTrail(event, -1);
  });
  document.addEventListener('dragstart', event => {
    if (trailPointerId !== null) event.preventDefault();
  });
  window.addEventListener('pointerup', () => {
    customCursor.classList.remove('is-pressed');
    finishDragTrail();
  });
  window.addEventListener('mouseup', () => {
    customCursor.classList.remove('is-pressed');
    finishDragTrail();
  });
  window.addEventListener('pointercancel', () => {
    customCursor.classList.remove('is-pressed');
    finishDragTrail();
  });
  window.addEventListener('blur', () => {
    customCursor.classList.remove('is-pressed');
    customCursor.classList.remove('is-visible');
    finishDragTrail();
  });
  function updateCustomCursor(event) {
    const target = event.target;
    const trigger = target.closest('.project-trigger');
    const aboutBrand = document.body.dataset.route === 'about' && target.closest('.about-brand');
    const aboutAction = document.body.dataset.route === 'about' && target.closest('.about-curiosities__trigger');
    const cvDownloadAction = document.body.dataset.route === 'cv' && target.closest('.cv-download-float__trigger');
    const cvExperienceLink = document.body.dataset.route === 'cv' && target.closest('.cv-experience__link[data-cursor-label]');
    const relatedWork = document.body.dataset.route === 'embodied-echo' && target.closest('.echo-related a');
    const lieuWebsiteLink = target.closest('.lieu-website-preview__open');
    const isSquare = !aboutBrand && !relatedWork && !lieuWebsiteLink && !cvExperienceLink && !!target.closest('a, [data-step="-1"], [data-step="1"], .about-gallery__open, .about-lightbox button');
    const inWorks = document.body.dataset.route === 'works';
    if (innerWidth > 560) worksEmblem.classList.toggle('is-wiped', inWorks && !!target.closest('.projects-shell'));
    if (innerWidth > 560 && !document.querySelector('[data-view="works"]').hidden) {
      if (trigger) {
        const index = Number(trigger.closest('[data-project]').dataset.project);
        const movedFromAnchor = !projectHoverAnchor
          || Math.hypot(event.clientX - projectHoverAnchor.x, event.clientY - projectHoverAnchor.y) > 24;
        if (!projectExpanded || (index !== activeProject && movedFromAnchor)) {
          showProject(index, true);
          projectHoverAnchor = { x: event.clientX, y: event.clientY };
        }
      } else if (!target.closest('.projects-shell') && projectExpanded) {
        showProject(activeProject, false);
        projectHoverAnchor = null;
      }
    }
    customCursor.classList.add('is-visible');
    customCursor.classList.toggle('is-about-note', !!aboutBrand);
    customCursor.classList.toggle('is-lieu-website-note', !!lieuWebsiteLink);
    customCursor.classList.toggle('is-about-action', !!aboutAction || !!cvDownloadAction || !!cvExperienceLink);
    customCursor.classList.toggle('is-coming-soon', !!trigger && !trigger.closest('.project-item').querySelector('.project-details'));
    customCursor.classList.toggle('is-related-note', !!relatedWork);
    let cursorLabel = null;
    if (aboutBrand) cursorLabel = 'CHAEP.ZIP is both an archive and a home.\nFEEL FREE TO UNPACK';
    else if (aboutAction) cursorLabel = 'UNPACK';
    else if (cvDownloadAction) cursorLabel = 'UNPACK';
    else if (cvExperienceLink) cursorLabel = cvExperienceLink.dataset.cursorLabel;
    else if (relatedWork) cursorLabel = relatedWork.dataset.cursorLabel;
    else if (lieuWebsiteLink) cursorLabel = 'Open Full LIEU Website';
    else if (trigger) cursorLabel = projectCursorLabel(trigger);
    customCursor.classList.toggle('is-default', cursorLabel === null && !isSquare);
    customCursor.classList.toggle('is-square', isSquare);
    customCursorLabel.textContent = cursorLabel ?? '';
    if (aboutBrand) {
      customCursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    } else if (isSquare) {
      customCursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    } else {
      customCursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    }
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') {
      document.documentElement.classList.remove('has-custom-cursor');
      customCursor.classList.remove('is-visible');
      return;
    }
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    document.documentElement.classList.add('has-custom-cursor');
    if (trailPointerId === event.pointerId) extendDragTrail(event.clientX, event.clientY);
    updateCustomCursor(event);
  });
  document.addEventListener('mousemove', event => {
    if (!window.PointerEvent && trailPointerId !== null) extendDragTrail(event.clientX, event.clientY);
    if (!window.PointerEvent && performance.now() - lastTouchTime > 750) {
      document.documentElement.classList.add('has-custom-cursor');
      updateCustomCursor(event);
    }
  });
  function hideCustomCursor() {
    finishDragTrail();
    customCursor.classList.remove('is-visible');
    customCursor.classList.remove('is-about-note', 'is-about-action', 'is-coming-soon', 'is-lieu-website-note', 'is-default', 'is-square', 'is-pressed');
    if (innerWidth > 560) worksEmblem.classList.remove('is-wiped');
    if (innerWidth > 560 && !document.querySelector('[data-view="works"]').hidden && projectExpanded) showProject(activeProject, false);
    projectHoverAnchor = null;
  }
  document.addEventListener('pointerleave', hideCustomCursor);
  if (!window.PointerEvent) document.addEventListener('mouseleave', hideCustomCursor);
}

if ('IntersectionObserver' in window) {
  const echoInlineObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === echoInlineVideo) echoInlineVisible = entry.isIntersecting;
      if (entry.target === echoToolInlineFigure) echoSimulatorInlineVisible = entry.isIntersecting;
      if (entry.target === echoFusionInlineFigure) echoFusionInlineVisible = entry.isIntersecting;
    }
    syncEchoVideo();
  }, { threshold: .25 });
  echoInlineObserver.observe(echoInlineVideo);
  echoInlineObserver.observe(echoToolInlineFigure);
  echoInlineObserver.observe(echoFusionInlineFigure);
} else {
  echoInlineVideo.controls = true;
  echoSimulatorInlineVideo.controls = true;
  echoToolModelingInlineVideo.controls = true;
  echoFusionInlineVideos.forEach(video => { video.controls = true; });
}

const lieuPrototypeInlineVideo = document.querySelector('[data-lieu-prototype-inline-video]');
if (lieuPrototypeInlineVideo && 'IntersectionObserver' in window) {
  const lieuPrototypeInlineObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && document.body.dataset.route === 'physical-ai-lieu') {
        lieuPrototypeInlineVideo.play().catch(() => {});
      } else {
        lieuPrototypeInlineVideo.pause();
      }
    }
  }, { threshold: .25 });
  lieuPrototypeInlineObserver.observe(lieuPrototypeInlineVideo);
}

const lieuToolsInlineVideos = [...document.querySelectorAll('[data-view="lieu-tools"] .lieu-inline-video')];
const lieuToolsInlineVideosInView = new Set();
function syncLieuToolsInlineVideos() {
  for (const video of lieuToolsInlineVideos) {
    const shouldPlay = document.body.dataset.route === 'lieu-tools' && !document.hidden && !curiosityMotionPreference.matches && lieuToolsInlineVideosInView.has(video);
    if (shouldPlay && video.paused) video.play().then(() => { video.controls = false; }).catch(error => {
      if (error.name === 'NotAllowedError' && lieuToolsInlineVideosInView.has(video)) video.controls = true;
    });
    else if (!shouldPlay && !video.paused) video.pause();
  }
}
if (lieuToolsInlineVideos.length && 'IntersectionObserver' in window) {
  const lieuToolsInlineObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) lieuToolsInlineVideosInView.add(entry.target);
      else lieuToolsInlineVideosInView.delete(entry.target);
    }
    syncLieuToolsInlineVideos();
  }, { threshold: .25 });
  lieuToolsInlineVideos.forEach(video => lieuToolsInlineObserver.observe(video));
} else {
  lieuToolsInlineVideos.forEach(video => { video.controls = true; });
}

applyAboutPhotoOrder();
setupAboutGallery();
placeProjectEchoGallery();
setupProjectEchoGallery();
setupLieuGallery();
placeLieuGallery();
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) lieuGalleryVideosInView.add(entry.target);
      else lieuGalleryVideosInView.delete(entry.target);
    }
    syncLieuGalleryVideos();
  }, { rootMargin: '80px 0px', threshold: .01 });
  lieuGalleryVideos.forEach(video => observer.observe(video));
} else {
  lieuGalleryVideos.forEach(video => lieuGalleryVideosInView.add(video));
}
if ('ResizeObserver' in window) {
  const observeReadingLayout = (view, align, update, extra = []) => {
    let frame = 0;
    const refresh = () => {
      if (frame || view.hidden) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (view.hidden) return;
        align?.();
        syncReadingTitleOverlay();
        update();
        queueReadingProgress();
      });
    };
    const observer = new ResizeObserver(refresh);
    const nodes = [view.querySelector('.echo-title'), view.querySelector('.echo-summary'),
      view.querySelector('.echo-related'), view.querySelector('.echo-story'),
      ...view.querySelectorAll('.echo-story__section'), ...extra];
    nodes.filter(Boolean).forEach(node => observer.observe(node));
  };
  observeReadingLayout(projectEchoPage, alignProjectEchoGallery, queueProjectEchoMedia,
    [projectEchoDetails, projectEchoGallerySection]);
  observeReadingLayout(lieuGalleryPage, alignLieuGallery, queueLieuCaseMedia,
    [lieuProjectDetails, lieuGallerySection]);
  observeReadingLayout(document.querySelector('[data-view="lieu-tools"]'), null, queueLieuCaseMedia);
  observeReadingLayout(document.querySelector('[data-view="embodied-echo"]'), null, queueEchoBlockOpacity,
    [echoProjectDetails]);
}
document.fonts?.ready.then(alignProjectEchoGallery);
document.fonts?.ready.then(alignLieuGallery);
revealAboutGallery();
showRoute();
showProject(0, false);
alignDetails();
applyCvFilters();
cvScrollPanels.forEach(updateCvBlockOpacity);
const gridParam = new URLSearchParams(location.search).get('grid');
gridGuides.hidden = gridParam !== '1';
queueGridGuides(1850);
