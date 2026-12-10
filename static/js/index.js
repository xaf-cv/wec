document.querySelector('.publication-links [aria-disabled="true"]').addEventListener('click', event => event.preventDefault());

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const [carousel] = bulmaCarousel.attach('#video-carousel', {
  slidesToScroll: 1,
  slidesToShow: 1,
  breakpoints: [],
  loop: true,
  infinite: false,
  autoplay: false,
  keyNavigation: true
});
const videos = Array.from(carousel.element.querySelectorAll('video'));
const visible = new Set();

function updatePlayback() {
  for (const [index, video] of videos.entries()) {
    const active = index === Number(carousel.state.next) && visible.has(video) && !document.hidden;
    if (active && video.dataset.src) {
      video.src = video.dataset.src;
      delete video.dataset.src;
    }
    if (!active || reducedMotion.matches) video.pause();
    else video.play().catch(() => {});
  }
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting && entry.intersectionRatio >= 0.5) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  updatePlayback();
}, { threshold: 0.5 });
videos.forEach(video => observer.observe(video));
carousel.on('after:show', updatePlayback);
document.addEventListener('visibilitychange', updatePlayback);
reducedMotion.addEventListener('change', updatePlayback);

for (const [selector, label] of [['.slider-navigation-previous', 'Previous video'], ['.slider-navigation-next', 'Next video']]) {
  const control = carousel.element.querySelector(selector);
  control.setAttribute('role', 'button');
  control.setAttribute('aria-label', label);
  control.tabIndex = 0;
  control.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      control.click();
    }
  });
}

new ResizeObserver(() => {
  if (Math.ceil(carousel.wrapper.getBoundingClientRect().width) === carousel.slideWidth) return;
  carousel._setDimensions();
  carousel.transitioner.init().apply(true);
  carousel.onShow();
}).observe(carousel.wrapper);
window.addEventListener('resize', () => carousel.onShow());
carousel.onShow();

const copy = document.querySelector('#copy-bibtex');
copy.hidden = false;
copy.addEventListener('click', async () => {
  const code = document.querySelector('#bibtex-code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    copy.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = 'Copy selected text';
  }
  setTimeout(() => { copy.textContent = 'Copy'; }, 2000);
});
