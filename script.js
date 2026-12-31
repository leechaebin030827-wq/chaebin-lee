const { breakpoints: bp, floating, motion, scroll: scrollDesign } = SITE_DESIGN;
const guideColumns = document.querySelector('.grid-guides__columns');
guideColumns.replaceChildren(...Array.from({ length: siteMetrics('layout-guide-count') }, () => document.createElement('span')));
document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--color-bg-primary').trim();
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

const workDetailRoutes = new Set(Object.keys(PORTFOLIO.projects));
const routes = new Set(['about', 'works', 'cv', ...workDetailRoutes]);
function projectTitleReadingLine(view) {
  const top = parseFloat(getComputedStyle(view).paddingTop) || 0;
  return top + view.querySelector('.echo-title').offsetHeight;
}
const mobileWebsiteQuery = window.matchMedia(`(max-width: ${bp.stacked}px)`);
const websiteLinks = [...document.querySelectorAll('[data-website-link]')];
const websiteOpen = document.querySelector('.website-preview__open');
const websitePage = websiteOpen.closest('.echo-view');
const websiteUrl = websiteOpen.href;
function syncWebsiteLinks() {
  for (const link of websiteLinks) {
    link.href = '#' + websitePage.dataset.view;
    link.removeAttribute('target');
    link.removeAttribute('rel');
    if (link.dataset.mobileLabel) link.textContent = mobileWebsiteQuery.matches ? link.dataset.mobileLabel : 'Open LIEU Website Project ↗︎';
  }
  websiteOpen.href = mobileWebsiteQuery.matches ? '#' + websitePage.dataset.view : websiteUrl;
  websiteOpen.setAttribute('aria-label', mobileWebsiteQuery.matches ? 'Play LIEU website video' : 'Open the full LIEU website in a new tab');
  if (mobileWebsiteQuery.matches) websiteOpen.removeAttribute('target');
  else websiteOpen.target = '_blank';
}
mobileWebsiteQuery.addEventListener('change', syncWebsiteLinks);
syncWebsiteLinks();
const navLinks = [...document.querySelectorAll('[data-nav]')];
const views = [...document.querySelectorAll('[data-view]')];
const readingTitleOverlay = document.querySelector('.reading-title-overlay');
const readingTitleOverlayHeading = readingTitleOverlay.querySelector('h1');
const storyPoster = document.querySelector('.sequence-frame__poster');
const storyIframe = document.querySelector('.sequence-frame iframe');
const storyLocalVideo = document.querySelector('.sequence-frame video');
const storyInlineVideo = document.querySelector('.chapter-illustration--video video');
function resetStoryVideo() {
  storyPoster.hidden = false;
  storyIframe.hidden = true;
  storyIframe.removeAttribute('src');
  storyLocalVideo.pause();
  storyLocalVideo.hidden = true;
  storyLocalVideo.removeAttribute('src');
  storyLocalVideo.load();
}
storyPoster?.addEventListener('click', () => {
  const player = location.protocol === 'file:' ? storyLocalVideo : storyIframe;
  if (!player) return;
  player.src = player.dataset.src + (player === storyIframe ? '&autoplay=1' : '');
  player.hidden = false;
  storyPoster.hidden = true;
  if (player === storyLocalVideo) player.play().catch(() => {});
});
const websiteViewport = document.querySelector('.website-preview__viewport');
const websiteFrame = document.querySelector('.website-preview__frame');
const websiteMobileVideo = document.querySelector('.website-preview__video');
function syncWebsitePreview(route = document.body.dataset.route) {
  if (!websiteFrame) return;
  if (route === websitePage.dataset.view && innerWidth > bp.stacked) {
    if (!websiteFrame.hasAttribute('src')) websiteFrame.src = websiteFrame.dataset.src;
  } else if (websiteFrame.hasAttribute('src')) {
    websiteFrame.removeAttribute('src');
  }
  if (route === websitePage.dataset.view && mobileWebsiteQuery.matches) {
    if (!websiteMobileVideo.hasAttribute('src')) websiteMobileVideo.src = websiteMobileVideo.dataset.src;
    websiteMobileVideo.play().catch(() => {});
  } else if (websiteMobileVideo.hasAttribute('src')) {
    websiteMobileVideo.pause();
    websiteMobileVideo.removeAttribute('src');
    websiteMobileVideo.load();
  }
}
if (websiteViewport) {
  const resizeWebsitePreview = () => {
    const width = websiteViewport.clientWidth;
    if (width) websiteViewport.style.setProperty('--website-scale', String(width / siteMetrics('layout-preview-frame-width')));
  };
  new ResizeObserver(resizeWebsitePreview).observe(websiteViewport);
  resizeWebsitePreview();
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
const mobileCvQuery = mobileWebsiteQuery;
const cvRevealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('is-visible');
    cvRevealObserver.unobserve(entry.target);
  }
}, { rootMargin: scrollDesign.revealMargin, threshold: 0 }) : null;
const echoMedia = document.querySelector('.echo-media[data-image-slot]');
const slotPlayerView = echoMedia.closest('.echo-view');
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
const sequencePlayer = document.querySelector('.sequence-player');
const sequencePlayerView = sequencePlayer.closest('.echo-view');
const galleryContent = {
  echo: { captions: window.PROJECT_ECHO_CAPTIONS },
  lieu: window.LIEU_GALLERY_DATA
};
const projectGalleries = [...document.querySelectorAll('.project-gallery')].map(gallery => {
  const page = gallery.closest('.echo-view');
  const grid = gallery.querySelector('[data-gallery]');
  const content = galleryContent[grid.dataset.gallery] || {};
  const hidden = new Set(content.hidden);
  for (const item of grid.querySelectorAll('.project-photo-item')) {
    const filename = item.querySelector('img, video').getAttribute('src').split('/').pop();
    if (hidden.has(filename)) item.remove();
  }
  return { gallery, page, grid, captions: content.captions || {},
    items: [...gallery.querySelectorAll('.project-photo-item')],
    host: page.querySelector('.project-gallery-host'), media: page.querySelector('.echo-media'),
    details: page.querySelector('.echo-project-details'), story: page.querySelector('.echo-story') };
});
function layoutGalleryColumns(record) {
  const count = siteMetrics('layout-gallery-columns');
  if (count === record.columns) return;
  const columns = Array.from({ length: count }, () => {
    const column = document.createElement('div');
    column.className = 'project-photo-row';
    return column;
  });
  const heights = Array(count).fill(0);
  for (const item of record.items) {
    const media = item.querySelector('img, video');
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].append(item);
    const [width, height] = media.dataset.crop
      ? media.dataset.crop.split('/').map(Number)
      : [Number(media.getAttribute('width')), Number(media.getAttribute('height'))];
    heights[shortest] += height / width + scrollDesign.galleryWeight;
  }
  record.grid.replaceChildren(...columns);
  record.columns = count;
}
const galleryVideos = [...document.querySelectorAll('.project-gallery video')];
const galleryVideosInView = new Set();
function readingDetailsNaturalOffset(page, story, details) {
  const pageTop = page.getBoundingClientRect().top;
  const storyBottom = story.getBoundingClientRect().bottom;
  const detailsGap = parseFloat(getComputedStyle(details).marginTop) || 0;
  return storyBottom - pageTop + detailsGap;
}
function syncGalleryVideos() {
  for (const video of galleryVideos) {
    const shouldPlay = !video.closest('.echo-view').hidden && getComputedStyle(video).visibility === 'visible'
      && !document.hidden && galleryVideosInView.has(video);
    if (shouldPlay && video.paused) video.play().catch(() => {});
    else if (!shouldPlay && !video.paused) video.pause();
  }
}
function alignReadingGallery({page, media, gallery, details, story}) {
  if (innerWidth <= bp.stacked || page.hidden) return;
  const pageRect = page.getBoundingClientRect();
  const mediaRect = media.getBoundingClientRect();
  const galleryTop = readingDetailsNaturalOffset(page, story, details);
  gallery.style.top = `${galleryTop}px`;
  gallery.style.left = `${mediaRect.left - pageRect.left}px`;
  gallery.style.width = `${mediaRect.width}px`;
  const content = page.querySelector('.echo-content');
  if (page.dataset.template === 'feature') {
    // Feature uses display:contents, so its details row must reserve the gallery height.
    details.style.minHeight = gallery.offsetHeight + 'px';
    return;
  }
  const contentTop = content.getBoundingClientRect().top - pageRect.top;
  content.style.minHeight = `${Math.max(0, galleryTop + gallery.offsetHeight - contentTop)}px`;
}
function placeProjectGalleries() {
  for (const record of projectGalleries) {
    const {gallery, page, host, details} = record;
    layoutGalleryColumns(record);
    const stacked = innerWidth <= bp.stacked;
    const parent = stacked ? host : page;
    if (gallery.parentElement !== parent) parent.append(gallery);
    if (stacked) {
      delete page.dataset.galleryPhase;
      gallery.style.top = gallery.style.left = gallery.style.width = '';
      page.querySelector('.echo-content').style.minHeight = details.style.minHeight = '';
    } else alignReadingGallery(record);
    if (!page.hidden) {
      for (const image of gallery.querySelectorAll('.project-photo-row > :first-child img')) {
        if (image.srcset && image.clientWidth) image.sizes = image.clientWidth + 'px';
        image.loading = 'eager';
      }
    }
  }
}
function galleryPhase(view) {
  const record = projectGalleries.find(entry => entry.page === view);
  if (!record || innerWidth <= bp.stacked) return '';
  const {story, details, gallery} = record;
  const top = view.getBoundingClientRect().top + readingDetailsNaturalOffset(view, story, details);
  const pin = parseFloat(getComputedStyle(details).top) || 0;
  const phase = top > pin + scrollDesign.snapTolerance ? '' : top + gallery.offsetHeight <= 1 ? 'references' : 'gallery';
  if (view.dataset.galleryPhase !== phase) {
    view.dataset.galleryPhase = phase;
    if (phase === 'gallery') alignReadingGallery(record);
    syncGalleryVideos();
  }
  return phase;
}
const storySystemDesktop = sequencePlayer.querySelector('[data-system-diagram]');
const storySystemMobile = storySystemDesktop.cloneNode(true);
storySystemMobile.classList.remove('sequence-player__still');
storySystemMobile.classList.add('system-diagram--mobile');
storySystemMobile.removeAttribute('data-visual-image');
sequencePlayerView.querySelector('[data-system-diagram-mobile]').append(storySystemMobile);
const storyImages = [...sequencePlayer.querySelectorAll('[data-visual-image]')];
const storySequenceVideos = [...sequencePlayer.querySelectorAll('[data-visual-image="character"] video')];
const storyInlineSequenceVideos = [...sequencePlayerView.querySelectorAll('.chapter-illustration--portrait-video video')];
const activeStorySequences = new WeakSet();
let storyPanelManuallyControlled = false;
[storySequenceVideos, storyInlineSequenceVideos].forEach(videos => {
  const [entryVideo, worldVideo] = videos;
  if (videos === storySequenceVideos) {
    videos.forEach(video => video.addEventListener('seeking', () => {
      storyPanelManuallyControlled = true;
      activeStorySequences.delete(entryVideo);
      videos.forEach(item => item.pause());
    }));
    worldVideo.addEventListener('play', () => {
      if (!entryVideo.ended && activeStorySequences.has(entryVideo)) {
        storyPanelManuallyControlled = true;
        activeStorySequences.delete(entryVideo);
        entryVideo.pause();
      }
    });
  }
  entryVideo.addEventListener('ended', () => {
    if (!activeStorySequences.has(entryVideo)) return;
    if (videos !== storySequenceVideos) worldVideo.currentTime = 0;
    worldVideo.play().catch(() => {});
  });
});
let storyInlineSequenceInView = false;
function pauseStorySequence(videos) {
  activeStorySequences.delete(videos[0]);
  videos.forEach(video => video.pause());
}
function startStorySequence(videos) {
  const [entryVideo, worldVideo] = videos;
  if (videos === storySequenceVideos) {
    if (storyPanelManuallyControlled) return;
    activeStorySequences.add(entryVideo);
    if (entryVideo.ended) worldVideo.play().catch(() => {});
    else entryVideo.play().catch(() => {});
    return;
  }
  activeStorySequences.add(entryVideo);
  videos.forEach(video => {
    video.pause();
    video.currentTime = 0;
  });
  entryVideo.play().catch(() => {});
}
function syncStorySystemFlow() {
  const activeRoute = !sequencePlayerView.hidden;
  const mobile = innerWidth <= bp.stacked;
  const rect = storySystemMobile.getBoundingClientRect();
  storySystemDesktop.classList.toggle('is-running', activeRoute && !mobile && sequencePlayer.dataset.visual === 'system');
  storySystemMobile.classList.toggle('is-running', activeRoute && mobile && rect.top < innerHeight * (1 - scrollDesign.flowInset) && rect.bottom > innerHeight * scrollDesign.flowInset);
}
const storyWorldSection = sequencePlayerView.querySelector('[data-chapter-media="worlds"]');
const storyWorldPreviewButtons = [...sequencePlayer.querySelectorAll('[data-world-preview]')];
const storyWorldPreviewVideos = storyWorldPreviewButtons.map(button => button.querySelector('video'));
const storyWorldDialog = sequencePlayerView.querySelector('.clip-dialog');
const storyWorldDialogVideo = storyWorldDialog.querySelector('video');
const storyMobileWorldVideos = [...storyWorldSection.querySelectorAll('[data-world-video]')];
const storyWorldCarousel = sequencePlayerView.querySelector('.clip-carousel__worlds');
const storyWorldSlides = [...storyWorldCarousel.querySelectorAll('[data-world-visual]')];
const storyWorldPrev = sequencePlayerView.querySelector('[data-world-prev]');
const storyWorldNext = sequencePlayerView.querySelector('[data-world-next]');
let storyWorldIndex = 0;
let storyMobileWorldInView = false;
let storyMobileWorldVisual = 'nevada';
function pauseStoryWorldVideos(videos) {
  videos.forEach(video => video.pause());
}
function syncStoryWorldPreviews() {
  const play = !sequencePlayerView.hidden && innerWidth > bp.stacked
    && sequencePlayer.dataset.visual === 'worlds' && !storyWorldDialog.open
    && document.visibilityState === 'visible';
  storyWorldPreviewVideos.forEach(video => {
    if (play) {
      if (video.paused) video.play().catch(() => {});
    } else video.pause();
  });
}
storyWorldPreviewButtons.forEach(button => button.addEventListener('click', () => {
  const preview = button.querySelector('video');
  storyWorldDialogVideo.src = preview.getAttribute('src');
  storyWorldDialogVideo.poster = preview.poster;
  storyWorldDialog.setAttribute('aria-label', `${button.querySelector('span').textContent} world video`);
  storyWorldDialog.showModal();
  syncStoryWorldPreviews();
  storyWorldDialogVideo.play().catch(() => {});
}));
storyWorldDialog.querySelector('.clip-dialog__close').addEventListener('click', () => storyWorldDialog.close());
storyWorldDialog.addEventListener('click', event => {
  if (event.target === storyWorldDialog) storyWorldDialog.close();
});
storyWorldDialog.addEventListener('close', () => {
  storyWorldDialogVideo.pause();
  storyWorldDialogVideo.removeAttribute('src');
  storyWorldDialogVideo.load();
  syncStoryWorldPreviews();
});
document.addEventListener('visibilitychange', syncStoryWorldPreviews);
function syncStoryMobileWorldVideo() {
  const rect = storyWorldSection.getBoundingClientRect();
  const inView = !sequencePlayerView.hidden && innerWidth <= bp.stacked &&
    rect.top < innerHeight * (1 - scrollDesign.sequenceInset) && rect.bottom > innerHeight * scrollDesign.sequenceInset;
  if (!inView) {
    if (storyMobileWorldInView) pauseStoryWorldVideos(storyMobileWorldVideos);
    storyMobileWorldInView = false;
    return;
  }
  const visual = storyWorldSlides[storyWorldIndex].dataset.worldVisual;
  if (storyMobileWorldInView && storyMobileWorldVisual === visual) return;
  storyMobileWorldVideos.forEach(video => {
    const active = video.dataset.worldVideo === visual;
    video.classList.toggle('is-active', active);
    if (!active) video.pause();
  });
  const activeVideo = storyMobileWorldVideos.find(video => video.dataset.worldVideo === visual);
  activeVideo.currentTime = 0;
  activeVideo.play().catch(() => {});
  storyMobileWorldVisual = visual;
  storyMobileWorldInView = true;
}
function showStoryWorld(index, scrollToSlide = true) {
  storyWorldIndex = Math.max(0, Math.min(storyWorldSlides.length - 1, index));
  storyWorldSlides.forEach((slide, i) => {
    if (i === storyWorldIndex) slide.setAttribute('aria-current', 'true');
    else slide.removeAttribute('aria-current');
  });
  storyWorldPrev.disabled = storyWorldIndex === 0;
  storyWorldNext.disabled = storyWorldIndex === storyWorldSlides.length - 1;
  if (scrollToSlide) storyWorldCarousel.scrollTo({
    left: storyWorldSlides[storyWorldIndex].offsetLeft,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  });
  updateSequencePlayer();
}
storyWorldPrev.addEventListener('click', () => showStoryWorld(storyWorldIndex - 1));
storyWorldNext.addEventListener('click', () => showStoryWorld(storyWorldIndex + 1));
storyWorldSlides.forEach((slide, i) => slide.addEventListener('click', () => showStoryWorld(i)));
let storyWorldScrollTimer;
storyWorldCarousel.addEventListener('scroll', () => {
  clearTimeout(storyWorldScrollTimer);
  storyWorldScrollTimer = setTimeout(() => {
    const closest = storyWorldSlides.reduce((best, slide, index) =>
      Math.abs(slide.offsetLeft - storyWorldCarousel.scrollLeft) <
      Math.abs(storyWorldSlides[best].offsetLeft - storyWorldCarousel.scrollLeft) ? index : best, 0);
    showStoryWorld(closest, false);
  }, scrollDesign.carouselDelay);
}, { passive: true });
const storyStory = sequencePlayerView.querySelector('.echo-story');
const panelViews = new Map(Array.from(document.querySelectorAll('.echo-view:has([data-media-panel])'), view => [view.dataset.view, view]));
const mediaPanels = new Map([...panelViews].map(([route, view]) => [route, [...view.querySelectorAll('[data-media-panel]')]]));
const wideEmbed = matchMedia(`(min-width: ${bp.stacked + 1}px) and (min-height: ${bp.shortHeight + 1}px)`);
const embeds = [...document.querySelectorAll('.video-embed')].map(host => {
  const view = host.closest('.echo-view');
  const key = host.closest('[data-chapter-media]').dataset.chapterMedia;
  const panel = mediaPanels.get(view.dataset.view).find(node => node.dataset.mediaPanel === key);
  return { host, panel, view, player: host.querySelector('iframe') };
});
function syncEmbeds() {
  for (const { host, panel, view, player } of embeds) {
    const target = view.hidden ? null : !wideEmbed.matches ? host : panel.classList.contains('is-active') ? panel : null;
    if (!target) player.remove();
    else if (player.parentElement !== target) target.append(player);
  }
}
const readingProgressViews = new Map(TemplateDesign.routes.reading.map(route => {
  const view = document.querySelector(`[data-view="${route}"]`);
  const details = view.querySelector('.echo-project-details');
  const references = details?.querySelector('.project-references');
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
  const pinTop = parseFloat(getComputedStyle(data.view.querySelector('.echo-project-details')).top) || siteMetrics('layout-progress-pin');
  const entryLine = Math.max(pinTop + siteMetrics('layout-progress-entry'), innerHeight * scrollDesign.progressFraction);
  const total = data.markers.reduce((sum, marker) => {
    const top = marker.getBoundingClientRect().top;
    return sum + Math.max(0, Math.min(1, (entryLine - top) / (entryLine - pinTop)));
  }, 0);
  const lastMarker = data.markers.at(-1)?.getBoundingClientRect();
  const end = data.referenceItems.at(-1)?.getBoundingClientRect() || lastMarker;
  const bodyComplete = data.view.dataset.galleryPhase !== 'gallery'
    && (end?.bottom <= innerHeight - siteMetrics('space-6') || innerHeight + scrollY >= document.documentElement.scrollHeight - 1);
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
const cvFilterGroups = ARCHIVE.filters.map(key => document.querySelector('.cv-' + key));
const allCvTags = cvFilterButtons.map(button => button.dataset.cvFilter);
const selectedCvTags = new Set(allCvTags);

const projectsPerPage = SITE_DESIGN.works.rows;
let activeProject = 0;
let activeProjectPage = 0;
let projectExpanded = false;
let projectHoverAnchor = null;
let filterTimer;
let entranceTimer;
let gridGuideFrame = 0;
let gridGuideUntil = 0;
let echoFadeFrame = 0;

let echoImageSwitchTimer = 0;
let pendingEchoImage = 'opening';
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
const galleryCaptions = new Map();
let activeGalleryButtons = [];
let activePhoto = 0;
let photoReturnFocus = null;
const curiosityLabel = { element: curiosityTrigger, x: 0, y: 0, vx: floating.aboutVelocity[0], vy: floating.aboutVelocity[1], width: 0, height: 0 };
const cvDownloadLabel = { element: cvDownloadTrigger, x: 0, y: 0, vx: floating.cvVelocity[0], vy: floating.cvVelocity[1], width: 0, height: 0 };

function drawGridGuides() {
  const selectors = {
    about: '.identity, .site-nav, .about-mark, .about-title, .about-bio__intro p, .about-bio__photo',
    works: '.identity, .site-nav, .project-trigger, .project-details.is-open, .detail-row',
    cv: '.identity, .site-nav, .cv-title, .cv-intro h2, .cv-disciplines, .cv-group > h2, .cv-entry, .cv-project',
  };
  const positions = new Set();
  const detailSelector = '.identity, .site-nav, .echo-view h1, .echo-view .echo-summary, .echo-view .echo-media, .echo-view .echo-related, .echo-view .echo-story__section';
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
  const left = document.querySelector('.cv-left-column').getBoundingClientRect().right + siteMetrics('space-3');
  const right = document.querySelector('.cv-projects > h2').getBoundingClientRect().left - siteMetrics('space-3');
  return { minX: left, maxX: Math.max(left, right - width) };
}

function curiosityBounds(entity) {
  const inset = siteMetrics('layout-floating-inset');
  const tabletLabelTop = entity === curiosityLabel && innerWidth > bp.phone && innerWidth <= bp.stacked
    ? aboutCenter.getBoundingClientRect().top - entity.height - siteMetrics('space-6')
    : Infinity;
  const cvLane = entity === cvDownloadLabel && innerWidth > bp.stacked && document.body.dataset.route === 'cv'
    ? cvDownloadLaneBounds(entity.width)
    : null;
  return {
    minX: cvLane?.minX ?? inset,
    maxX: cvLane?.maxX ?? Math.max(inset, innerWidth - entity.width - inset),
    minY: siteMetrics('layout-floating-top'),
    maxY: Math.max(siteMetrics('layout-floating-top'), Math.min(innerHeight - entity.height - inset, tabletLabelTop))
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
  if (entity === curiosityLabel && innerWidth >= bp.panel) {
    const center = aboutCenter.getBoundingClientRect();
    const gap = siteMetrics('space-4');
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
  const [horizontal, vertical] = (innerWidth <= bp.smallCanvas ? floating.mobile : floating.desktop)[index];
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
  const elapsed = Math.min((now - curiosityLastTime) / 1000, motion.maxFrameSeconds);
  curiosityLastTime = now;
  if (curiosityMode === 'label') moveCuriosity(curiosityLabel, elapsed);
  else for (const particle of curiosityParticles) {
    if (!particle.arrived) {
      const progress = clampCuriosity((now - particle.start) / motion.travel, 0, 1);
      particle.x = particle.originX + (particle.targetX - particle.originX) * progress;
      particle.y = particle.originY + (particle.targetY - particle.originY) * progress;
      if (progress === 1) particle.arrived = true;
      placeCuriosity(particle);
    } else moveCuriosity(particle, elapsed);
  }
  curiosityFrame = requestAnimationFrame(animateCuriosities);
}

function startCuriosityMotion() {
  if (curiosityFrame || (innerWidth <= bp.phone && curiosityMode === 'label') || curiosityMotionPreference.matches || document.body.dataset.route !== 'about') return;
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
  curiosityLabel.x = innerWidth <= bp.phone ? bounds.minX : clampCuriosity(innerWidth * floating.aboutStart[0], bounds.minX, bounds.maxX);
  curiosityLabel.y = innerWidth <= bp.phone ? bounds.minY : clampCuriosity(innerHeight * floating.aboutStart[1], bounds.minY, bounds.maxY);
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
      vx: (index % 2 ? -1 : 1) * (floating.termVelocity[0] + index * floating.velocityStep[0]),
      vy: (index % 3 ? 1 : -1) * (floating.termVelocity[1] + index * floating.velocityStep[1]),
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
  }, curiosityMotionPreference.matches ? 0 : motion.burst);
}

function animateCvDownload(now) {
  if (document.body.dataset.route !== 'cv' || curiosityMotionPreference.matches || cvDownloadExpanded) {
    cvDownloadFrame = 0;
    return;
  }
  moveCuriosity(cvDownloadLabel, Math.min((now - cvDownloadLastTime) / 1000, motion.maxFrameSeconds));
  cvDownloadLastTime = now;
  cvDownloadFrame = requestAnimationFrame(animateCvDownload);
}

function startCvDownloadMotion() {
  if (cvDownloadFrame || innerWidth <= bp.stacked || curiosityMotionPreference.matches || document.body.dataset.route !== 'cv' || cvDownloadExpanded) return;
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
  if (innerWidth <= bp.stacked) {
    stopCvDownloadMotion();
    return;
  }
  cvDownloadLabel.width = cvDownloadTrigger.offsetWidth;
  cvDownloadLabel.height = cvDownloadTrigger.offsetHeight;
  const bounds = curiosityBounds(cvDownloadLabel);
  cvDownloadLabel.x = innerWidth <= bp.phone ? bounds.minX : clampCuriosity(innerWidth * floating.cvStart[0], bounds.minX, bounds.maxX);
  cvDownloadLabel.y = innerWidth <= bp.phone ? bounds.maxY : clampCuriosity(innerHeight * floating.cvStart[1], bounds.minY, bounds.maxY);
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
  const spread = siteMetrics('layout-cv-spread');
  cvDownloadChoices.forEach((choice, index) => {
    const entity = { width: choice.offsetWidth, height: choice.offsetHeight };
    const bounds = curiosityBounds(entity);
    const lane = innerWidth > bp.stacked ? cvDownloadLaneBounds(entity.width) : bounds;
    const originX = centerX - entity.width / 2;
    const originY = centerY - entity.height / 2;
    choice.style.setProperty('--origin-x', `${originX}px`);
    choice.style.setProperty('--origin-y', `${originY}px`);
    choice.style.setProperty('--target-x', `${clampCuriosity(innerWidth > bp.stacked ? originX : originX + (index === 0 ? -spread : spread), lane.minX, lane.maxX)}px`);
    choice.style.setProperty('--target-y', `${clampCuriosity(originY + (index === 0 ? -1 : 1) * siteMetrics('layout-cv-offset'), bounds.minY, bounds.maxY)}px`);
  });
  void cvDownloadOptions.offsetWidth;
  requestAnimationFrame(() => cvDownloadOptions.classList.add('is-open'));
  cvDownloadPopTimer = setTimeout(() => {
    cvDownloadTrigger.hidden = true;
    cvDownloadChoices[0].focus();
  }, curiosityMotionPreference.matches ? 0 : motion.cvOpen);
}

function cvItemKey(item) {
  const section = item.closest('.cv-group').dataset.cvGroup;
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
  if (innerWidth <= bp.phone || workDetailRoutes.has(view.dataset.view) || view.dataset.view === 'works'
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
    item.style.setProperty('--enter-delay', `${start + Math.min(index, motion.maxStagger) * step}ms`);
    item.classList.add('route-enter');
    shown.push(item);
  });
  if (view.dataset.view === 'cv') {
    addLane(view.querySelectorAll('.cv-title, .cv-intro h2, .cv-disciplines li'), 0, motion.cvIntroStep);
    addLane(view.querySelectorAll('.cv-left-column .cv-group > h2, .cv-left-column .cv-entry'), motion.cvStart, motion.itemStep);
    addLane(view.querySelectorAll('.cv-right-column .cv-group > h2, .cv-right-column .cv-project, .cv-right-column .cv-entry'), motion.cvStart, motion.itemStep);
  } else if (view.dataset.view === 'works') {
    addLane(view.querySelectorAll('.project-trigger'), 0, motion.worksStep);
    addLane(view.querySelectorAll('.project-navigation'), 0, motion.worksStep);
  } else {
    addLane(view.querySelectorAll('.about-mark, .about-title, .about-bio__intro p'), 0, motion.itemStep);
  }
  entranceTimer = setTimeout(() => shown.forEach(item => item.classList.remove('route-enter')), motion.entrance);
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
  if (document.body.dataset.route !== 'cv' || !mobileCvQuery.matches || innerWidth <= bp.phone || curiosityMotionPreference.matches) return;
  items.forEach(item => {
    if (item.closest('[hidden]') || item.getBoundingClientRect().top < innerHeight * (1 - scrollDesign.flowInset)) return;
    item.classList.add('cv-scroll-reveal');
    cvRevealObserver.observe(item);
  });
}

function syncEchoVideo() {
  const onEcho = !slotPlayerView.hidden
    && !curiosityMotionPreference.matches;
  const mediaBounds = echoMedia.getBoundingClientRect();
  const mediaVisible = getComputedStyle(echoMedia).display !== 'none'
    && mediaBounds.bottom > 0 && mediaBounds.top < innerHeight;
  const openingActive = onEcho
    && pendingEchoImage === 'opening'
    && echoMedia.dataset.imageSlot === 'opening'
    && mediaVisible;
  const active = onEcho
    && pendingEchoImage === 'film'
    && echoMedia.dataset.imageSlot === 'film'
    && mediaVisible;
  const fusionActive = onEcho
    && pendingEchoImage === 'stack'
    && echoMedia.dataset.imageSlot === 'stack'
    && mediaVisible;
  const simulatorActive = onEcho
    && pendingEchoImage === 'pair'
    && echoMedia.dataset.imageSlot === 'pair'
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

const chapterCaptions = new Map();
for (const media of document.querySelectorAll('.echo-media')) {
  const caption = media.querySelector('.echo-media__caption');
  if (!caption) continue;
  const labels = new Map([['opening', caption.textContent]]);
  for (const marker of media.closest('.echo-view').querySelectorAll('[data-chapter-media][data-caption]')) {
    labels.set(marker.dataset.chapterMedia, marker.dataset.caption);
  }
  chapterCaptions.set(media, {caption, labels});
}
function setChapterCaption(media, key) {
  const entry = chapterCaptions.get(media);
  if (entry) entry.caption.textContent = entry.labels.get(key) || '';
}

function setEchoMediaSlot(slot) {
  echoMedia.dataset.imageSlot = String(slot);
  setChapterCaption(echoMedia, slot);
}

function updateEchoImage() {
  const nextImage = chapterMedia(slotPlayerView);
  if (nextImage === pendingEchoImage) {
    syncEchoVideo();
    return;
  }
  pendingEchoImage = nextImage;
  clearTimeout(echoImageSwitchTimer);
  if (echoMedia.dataset.imageSlot === String(nextImage) || innerWidth <= bp.stacked || curiosityMotionPreference.matches) {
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
  }, siteMetrics('motion-media-switch'));
}

// Chapter order belongs to the story. Every media player uses the same focus
// line, breakpoint and gallery handoff, including newly inserted chapters.
function chapterMedia(view) {
  if (innerWidth <= bp.stacked) return 'opening';
  const phase = galleryPhase(view);
  if (phase) return phase;
  const line = projectTitleReadingLine(view) + scrollDesign.focusOffset;
  let key = 'opening';
  for (const marker of view.querySelectorAll('[data-chapter-media]')) {
    if (marker.getBoundingClientRect().top <= line) key = marker.dataset.chapterMedia;
  }
  return key;
}
function updateSequencePlayer() {
  if (sequencePlayerView.hidden) {
    if (storyWorldDialog.open) storyWorldDialog.close();
    syncStoryWorldPreviews();
    syncStorySystemFlow();
    pauseStorySequence(storySequenceVideos);
    pauseStorySequence(storyInlineSequenceVideos);
    pauseStoryWorldVideos(storyMobileWorldVideos);
    storyMobileWorldInView = false;
    storyInlineSequenceInView = false;
    return;
  }
  const visual = chapterMedia(sequencePlayerView);
  if (sequencePlayer.dataset.visual !== visual) {
    sequencePlayer.classList.remove('is-visual-rising');
    if (sequencePlayer.dataset.visual === 'exhibition') resetStoryVideo();
    if (sequencePlayer.dataset.visual === 'character') pauseStorySequence(storySequenceVideos);
    sequencePlayer.dataset.visual = visual;
    storyImages.forEach(image => image.classList.toggle('is-active', image.dataset.visualImage === visual));
    if (innerWidth > bp.stacked && !curiosityMotionPreference.matches && !['opening', 'blank', 'gallery'].includes(visual)) {
      void sequencePlayer.querySelector('.sequence-frame').offsetWidth;
      sequencePlayer.classList.add('is-visual-rising');
    }
    if (visual === 'character') startStorySequence(storySequenceVideos);
    setChapterCaption(sequencePlayer, visual);
  }
  syncStoryWorldPreviews();
  syncStorySystemFlow();
  const inlineRect = storyInlineSequenceVideos[0].getBoundingClientRect();
  const inlineInView = innerWidth <= bp.stacked && inlineRect.top < innerHeight * (1 - scrollDesign.sequenceInset) && inlineRect.bottom > innerHeight * scrollDesign.sequenceInset;
  if (inlineInView !== storyInlineSequenceInView) {
    storyInlineSequenceInView = inlineInView;
    if (inlineInView) startStorySequence(storyInlineSequenceVideos);
    else pauseStorySequence(storyInlineSequenceVideos);
  }
  syncStoryMobileWorldVideo();
}

let sequencePlayerFrame = 0;
function queueSequencePlayer() {
  if (sequencePlayerFrame || sequencePlayerView.hidden) return;
  sequencePlayerFrame = requestAnimationFrame(() => {
    sequencePlayerFrame = 0;
    updateSequencePlayer();
  });
}

function updatePanelMedia() {
  const route = document.body.dataset.route;
  const view = panelViews.get(route);
  if (!view) { syncEmbeds(); return; }
  const media = view.querySelector('.panel-player');
  const visual = chapterMedia(view);
  if (media.dataset.currentPanel !== visual) {
    media.dataset.currentPanel = visual;
    mediaPanels.get(route).forEach(panel => {
      const active = panel.dataset.mediaPanel === visual;
      panel.classList.toggle('is-active', active);
      const video = panel.querySelector('video');
      if (video) {
        const canPlay = innerWidth > bp.stacked && (wideEmbed.matches || !embeds.some(entry => entry.panel === panel));
        if (active && canPlay) video.play().catch(() => {});
        else video.pause();
      }
    });
    setChapterCaption(media, visual);
  }
  syncEmbeds();
  syncGalleryVideos();
}
let panelMediaFrame = 0;
function queuePanelMedia() {
  if (panelMediaFrame || !panelViews.has(document.body.dataset.route)) return;
  panelMediaFrame = requestAnimationFrame(() => {
    panelMediaFrame = 0;
    updatePanelMedia();
  });
}

function updateSequenceMedia() {
  if (!slotPlayerView.hidden) updateEchoImage();
}

function queueProjectMedia() {
  queueSequenceMedia();
  queueSequencePlayer();
  queuePanelMedia();
}
function queueSequenceMedia() {
  if (echoFadeFrame || slotPlayerView.hidden) return;
  echoFadeFrame = requestAnimationFrame(() => {
    echoFadeFrame = 0;
    updateSequenceMedia();
  });
}

function updateAboutBio() {
  if (document.body.dataset.route !== 'about' && !aboutBio.classList.contains('is-photo-mode')) return;
  const galleryTop = aboutGallery.getBoundingClientRect().top;
  const photoMode = document.body.dataset.route === 'about'
    && galleryTop <= (aboutBio.classList.contains('is-photo-mode') ? scrollDesign.galleryHysteresis : 0);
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
  const columnCount = siteMetrics('layout-about-columns');
  const gap = parseFloat(getComputedStyle(aboutGallery).columnGap);
  let verticalGap = siteMetrics('gallery-gap');
  const layoutKey = `${galleryWidth}:${columnCount}:${gap}:${verticalGap}`;
  if (!galleryWidth || layoutKey === aboutGalleryLayoutKey) return;
  const items = [...aboutGallery.children];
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
  for (const slot of ARCHIVE.galleries.about.reservedSlots) {
    const previous = originalPhotos.findIndex(photo => photo.id === slot.after);
    originalPhotos.splice(previous < 0 ? originalPhotos.length : previous + 1, 0, slot);
  }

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
    measure.className = 'about-gallery measure-columns';
    measure.style.width = galleryWidth + 'px';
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
  aboutLightboxImage.toggleAttribute('data-crop', !!image.dataset.crop);
  aboutLightboxImage.style.setProperty('--crop-ratio', image.dataset.crop || '');
  aboutLightboxImage.classList.toggle('project-gallery__blurred', image.classList.contains('project-gallery__blurred'));
  aboutLightboxCount.textContent = `${String(activePhoto + 1).padStart(2, '0')} / ${String(activeGalleryButtons.length).padStart(2, '0')}`;
  const filename = image.getAttribute('src').split('/').pop();
  const captions = galleryCaptions.get(activeGalleryButtons) || window.ABOUT_PHOTO_CAPTIONS;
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
      (innerWidth <= bp.phone ? aboutLightbox : aboutLightboxClose).focus();
    });
    return button;
  });
}

function setupProjectGallery(record) {
  const {gallery, grid, page} = record;
  const images = [...gallery.querySelectorAll('img')];
  for (const media of grid.querySelectorAll('img, video')) {
    media.parentElement.style.setProperty('--photo-ratio', String(Number(media.getAttribute('width')) / Number(media.getAttribute('height'))));
  }
  const buttons = images.map((image, index) => {
    image.draggable = false;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'about-gallery__open';
    button.setAttribute('aria-label', `Open ${PORTFOLIO.projects[page.dataset.view].title} image ${index + 1} of ${images.length}`);
    image.replaceWith(button);
    button.append(image);
    button.addEventListener('click', () => {
      activeGalleryButtons = buttons;
      photoReturnFocus = button;
      showAboutPhoto(index);
      aboutLightbox.hidden = false;
      document.body.classList.add('is-lightbox-open');
      (innerWidth <= bp.phone ? aboutLightbox : aboutLightboxClose).focus();
    });
    return button;
  });
  galleryCaptions.set(buttons, record.captions);
}

function revealAboutGallery() {
  if (innerWidth <= bp.phone || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    const galleryLeft = aboutGallery.getBoundingClientRect().left;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const column = Math.max(0, Math.min(4, Math.round((entry.boundingClientRect.left - galleryLeft) / (entry.boundingClientRect.width + 8))));
      entry.target.style.setProperty('--gallery-delay', `${column * motion.galleryStep}ms`);
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: scrollDesign.visibilityThreshold });
  aboutGallery.classList.add('is-ready');
  aboutGallery.querySelectorAll('li').forEach(item => observer.observe(item));
}

function alignWorkDetailTitle() {
  const route = document.body.dataset.route;
  if (!workDetailRoutes.has(route)) return;

  const view = document.querySelector(`[data-view="${route}"]`);
  if (!view || view.dataset.template === 'feature') return;
  const title = view.querySelector('.echo-title');
  const screen = view.closest('.screen');
  const media = view.querySelector('.echo-media');
  title.style.translate = 'none';
  title.style.maxWidth = '';
  // The grid already accounts for each project's inset and column proportions.
  const referenceX = innerWidth > bp.stacked && media.offsetWidth
    ? media.getBoundingClientRect().right : title.getBoundingClientRect().left;
  if (innerWidth > bp.phone && innerWidth <= bp.stacked) {
    const screenRight = screen.getBoundingClientRect().right;
    const rightPadding = parseFloat(getComputedStyle(view).paddingRight) || 0;
    title.style.maxWidth = `${Math.max(0, screenRight - referenceX - rightPadding)}px`;
  }
  title.style.translate = `${referenceX - title.getBoundingClientRect().left}px 0`;
}

function updateReadingTitleOverlayVisibility() {
  const view = views.find(item => item.dataset.view === document.body.dataset.route);
  if (innerWidth <= bp.phone || !view || view.dataset.template !== 'reading') {
    if (!readingTitleOverlay.hidden) readingTitleOverlay.hidden = true;
    if (document.body.classList.contains('has-reading-title-overlay')) document.body.classList.remove('has-reading-title-overlay');
    return;
  }
  const visible = scrollY > (innerWidth <= bp.stacked ? scrollDesign.snapTolerance : 0);
  if (readingTitleOverlay.hidden === visible) readingTitleOverlay.hidden = !visible;
  if (document.body.classList.contains('has-reading-title-overlay') !== visible) document.body.classList.toggle('has-reading-title-overlay', visible);
}

function syncReadingTitleOverlay() {
  const view = views.find(item => item.dataset.view === document.body.dataset.route);
  if (innerWidth <= bp.phone || !view || view.dataset.template !== 'reading') {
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
    projectHoverAnchor = null;
  }
  if (routeChanged) closeAboutPhoto(false);
  const previousRoute = document.body.dataset.route;
  if (previousRoute !== selected && panelViews.has(previousRoute)) {
    panelViews.get(previousRoute).querySelectorAll('video').forEach(video => video.pause());
  }
  if (routeChanged && !sequencePlayerView.hidden) {
    resetStoryVideo();
    storyInlineVideo?.pause();
  }
  const resetScroll = previousRoute && previousRoute !== selected;
  if (resetScroll && previousRoute !== 'cv') window.scrollTo(0, 0);
  document.body.dataset.route = selected;
  if (resetScroll && previousRoute === 'cv') window.scrollTo(0, 0);
  if (selectedView === slotPlayerView && routeChanged) {
    clearTimeout(echoImageSwitchTimer);
    pendingEchoImage = 'opening';
    setEchoMediaSlot('opening');
    echoMedia.classList.remove('is-switching');
  }
  syncEchoVideo();
  if (selected === 'works' && innerWidth <= bp.phone) worksEmblem.classList.toggle('is-wiped', projectExpanded);
  else if (selected !== 'works') worksEmblem.classList.remove('is-wiped');
  if (selected !== 'about') {
    stopCuriosityMotion();
    resetCuriosities();
  }
  customCursor.classList.remove('is-visible', 'is-about-note', 'is-about-action', 'is-coming-soon', 'is-default', 'is-square', 'is-pressed');
  for (const view of views) view.hidden = view.dataset.view !== selected;
  syncChapterVideos();
  syncWebsitePreview(selected);
  if (selected === 'about') layoutAboutGallery();
  placeProjectGalleries();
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
  updateSequenceMedia();
  updateSequencePlayer();
  updatePanelMedia();
  queueReadingProgress();
  queueGridGuides(motion.entrance);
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
  if (innerWidth <= bp.phone) worksEmblem.classList.toggle('is-wiped', projectExpanded);
  queueGridGuides(motion.worksExpand);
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
  worksEmblem.style.setProperty('--works-emblem-top', `${Math.max(headerBottom + siteMetrics('space-2'), top)}px`);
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
  return trigger.getAttribute('aria-expanded') === 'true' || trigger.getAttribute('aria-pressed') === 'true' ? cursorLabels.close : cursorLabels.open;
}

function isDesktopCv() {
  return document.body.dataset.route === 'cv' && window.innerWidth > bp.stacked;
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
    const leaving = Math.min(1, Math.max(0, (top - bounds.top + scrollDesign.cvFadeInset) / scrollDesign.cvExit));
    const entering = Math.min(1, Math.max(0, (bounds.bottom - top) / scrollDesign.cvEnter));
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
        const fadeDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : siteMetrics('motion-filter');
        setTimeout(() => {
          panel.scrollTop = 0;
          updateCvBlockOpacity(panel);
          requestAnimationFrame(() => panel.classList.remove('is-wrapping'));
          setTimeout(() => { wrapping = false; }, motion.cvWrapLock);
        }, fadeDuration);
      }, motion.cvWrapPause);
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
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : siteMetrics('motion-filter'));
  });
}

for (const [index, item] of projectItems.entries()) {
  const trigger = item.querySelector('.project-trigger');
  trigger.addEventListener('click', (event) => {
    if (innerWidth > bp.phone && window.matchMedia('(hover: hover) and (pointer: fine)').matches && event.detail > 0) return;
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
  queueSequenceMedia();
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
  syncWebsitePreview();
  if (document.body.dataset.route === 'about' && innerWidth <= bp.phone) {
    layoutAboutGallery();
    return;
  }
  layoutAboutGallery();
  alignWorkDetailTitle();
  syncReadingTitleOverlay();
  placeProjectGalleries();
  if (document.body.dataset.route === 'works') worksEmblem.classList.toggle('is-wiped', innerWidth <= bp.phone && projectExpanded);
  alignProjectPages();
  alignDetails();
  updateAboutBio();
  cvScrollPanels.forEach(updateCvBlockOpacity);
  if (document.body.dataset.route === 'cv') {
    if (cvDownloadExpanded || innerWidth <= bp.stacked) enterCvDownload();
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
    curiosityLabel.x = innerWidth <= bp.phone ? bounds.minX : clampCuriosity(curiosityLabel.x, bounds.minX, bounds.maxX);
    curiosityLabel.y = innerWidth <= bp.phone ? bounds.minY : clampCuriosity(curiosityLabel.y, bounds.minY, bounds.maxY);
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
  queueSequenceMedia();
  updateSequencePlayer();
  updatePanelMedia();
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
  if (route === 'about') updateAboutBio();
  if (workDetailRoutes.has(route)) queueProjectMedia();
  if (readingProgressViews.has(route)) queueReadingProgress();
  queueGridGuides();
}, { capture: true, passive: true });
let aboutTouchY = null;
document.addEventListener('touchstart', event => {
  aboutTouchY = document.body.dataset.route === 'about' && innerWidth <= bp.phone
    && aboutLightbox.hidden && event.touches.length === 1
    ? event.touches[0].clientY : null;
}, { passive: true });
document.addEventListener('touchmove', event => {
  if (aboutTouchY === null || document.body.dataset.route !== 'about'
    || innerWidth > bp.phone || !aboutLightbox.hidden || event.touches.length !== 1) return;
  const nextY = event.touches[0].clientY;
  if (nextY > aboutTouchY && event.cancelable) event.preventDefault();
  aboutTouchY = nextY;
}, { passive: false });
document.addEventListener('touchend', () => { aboutTouchY = null; }, { passive: true });
document.addEventListener('touchcancel', () => { aboutTouchY = null; }, { passive: true });
document.addEventListener('visibilitychange', syncGalleryVideos);
document.addEventListener('visibilitychange', syncChapterVideos);
document.addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'g' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
  gridGuides.hidden = !gridGuides.hidden;
  if (gridGuides.hidden) {
    cancelAnimationFrame(gridGuideFrame);
    gridGuideFrame = 0;
    gridGuideUntil = 0;
  } else {
    queueGridGuides(motion.entrance);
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
  const trailSpacing = siteMetrics('layout-trail-step');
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
    }, siteMetrics('duration-220'));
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
        if (dragTrail.childElementCount > motion.trailLimit) dragTrail.firstElementChild.remove();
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
    const relatedWork = target.closest('.echo-related a[data-cursor-label]');
    const websiteLink = target.closest('.website-preview__open');
    const isSquare = !aboutBrand && !relatedWork && !websiteLink && !cvExperienceLink && !!target.closest('a, [data-step="-1"], [data-step="1"], .about-gallery__open, .about-lightbox button');
    const inWorks = document.body.dataset.route === 'works';
    if (innerWidth > bp.phone) worksEmblem.classList.toggle('is-wiped', inWorks && !!target.closest('.projects-shell'));
    if (innerWidth > bp.phone && !document.querySelector('[data-view="works"]').hidden) {
      if (trigger) {
        const index = Number(trigger.closest('[data-project]').dataset.project);
        const movedFromAnchor = !projectHoverAnchor
          || Math.hypot(event.clientX - projectHoverAnchor.x, event.clientY - projectHoverAnchor.y) > SITE_DESIGN.works.hoverDistance;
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
    customCursor.classList.toggle('is-website-note', !!websiteLink);
    customCursor.classList.toggle('is-about-action', !!aboutAction || !!cvDownloadAction || !!cvExperienceLink);
    customCursor.classList.toggle('is-coming-soon', !!trigger && !trigger.closest('.project-item').querySelector('.project-details'));
    customCursor.classList.toggle('is-related-note', !!relatedWork);
    let cursorLabel = null;
    if (aboutBrand) cursorLabel = cursorLabels.note;
    else if (aboutAction) cursorLabel = cursorLabels.unpack;
    else if (cvDownloadAction) cursorLabel = cursorLabels.unpack;
    else if (cvExperienceLink) cursorLabel = cvExperienceLink.dataset.cursorLabel;
    else if (relatedWork) cursorLabel = relatedWork.dataset.cursorLabel;
    else if (websiteLink) cursorLabel = 'Open Full LIEU Website';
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
    customCursor.classList.remove('is-about-note', 'is-about-action', 'is-coming-soon', 'is-website-note', 'is-default', 'is-square', 'is-pressed');
    if (innerWidth > bp.phone) worksEmblem.classList.remove('is-wiped');
    if (innerWidth > bp.phone && !document.querySelector('[data-view="works"]').hidden && projectExpanded) showProject(activeProject, false);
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
  }, { threshold: scrollDesign.videoThreshold });
  echoInlineObserver.observe(echoInlineVideo);
  echoInlineObserver.observe(echoToolInlineFigure);
  echoInlineObserver.observe(echoFusionInlineFigure);
} else {
  echoInlineVideo.controls = true;
  echoSimulatorInlineVideo.controls = true;
  echoToolModelingInlineVideo.controls = true;
  echoFusionInlineVideos.forEach(video => { video.controls = true; });
}

const chapterVideos = [...document.querySelectorAll('.echo-view .chapter-video, .echo-view [data-inline-playback]')];
const chapterVideosInView = new Set();
function syncChapterVideos() {
  for (const video of chapterVideos) {
    const shouldPlay = !video.closest('.echo-view').hidden && !document.hidden && !curiosityMotionPreference.matches && chapterVideosInView.has(video);
    if (shouldPlay && video.paused) video.play().then(() => { video.controls = false; }).catch(error => {
      if (error.name === 'NotAllowedError' && chapterVideosInView.has(video)) video.controls = true;
    });
    else if (!shouldPlay && !video.paused) video.pause();
  }
}
if (chapterVideos.length && 'IntersectionObserver' in window) {
  const chapterVideoObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) chapterVideosInView.add(entry.target);
      else chapterVideosInView.delete(entry.target);
    }
    syncChapterVideos();
  }, { threshold: scrollDesign.videoThreshold });
  chapterVideos.forEach(video => chapterVideoObserver.observe(video));
} else {
  chapterVideos.forEach(video => { video.controls = true; });
}

applyAboutPhotoOrder();
setupAboutGallery();
placeProjectGalleries();
projectGalleries.forEach(setupProjectGallery);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) galleryVideosInView.add(entry.target);
      else galleryVideosInView.delete(entry.target);
    }
    syncGalleryVideos();
  }, { rootMargin: siteMetrics('space-20') + 'px 0px', threshold: scrollDesign.visibilityThreshold });
  galleryVideos.forEach(video => observer.observe(video));
} else {
  galleryVideos.forEach(video => galleryVideosInView.add(video));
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
  for (const view of document.querySelectorAll('.echo-view')) {
    const gallery = projectGalleries.find(record => record.page === view);
    observeReadingLayout(view, gallery && (() => alignReadingGallery(gallery)), queueProjectMedia, [view.querySelector('.echo-project-details'), gallery?.gallery]);
  }
}
document.fonts?.ready.then(placeProjectGalleries);
revealAboutGallery();
showRoute();
showProject(0, false);
alignDetails();
applyCvFilters();
cvScrollPanels.forEach(updateCvBlockOpacity);
const gridParam = new URLSearchParams(location.search).get('grid');
gridGuides.hidden = gridParam !== '1';
queueGridGuides(motion.entrance);
