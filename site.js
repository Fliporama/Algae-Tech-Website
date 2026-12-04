const parameters = new URLSearchParams(window.location.search);
const view = parameters.get('view');

if (view === 'about' || view === 'contact') {
  document.getElementById('home-view').hidden = true;
  document.getElementById(`${view}-view`).hidden = false;
  const headerLink = document.querySelector(`.navigation a[href="index.html?view=${view}"]`);
  headerLink.setAttribute('aria-current', 'page');
  document.title = `${headerLink.textContent} | Algae Tech Limited`;
}

if (view === 'contact' && parameters.get('intent') === 'quote') {
  const sensor = parameters.get('sensor');
  const productName = document.getElementById(`sensor-${sensor}`)?.querySelector('h3')?.textContent;
  document.title = 'Get a Quote | Algae Tech Limited';
  document.getElementById('contact-title').textContent = 'Get a Quote';
  document.getElementById('contact-intro').textContent = productName
    ? `You’re requesting a quote for ${productName}. Tell us how you plan to use it.`
    : 'Tell us which sensor you’re interested in and how you plan to use it.';
  const contactLink = document.querySelector('.navigation [aria-current]');
  contactLink.removeAttribute('aria-current');
  document.querySelector('.navigation .button').setAttribute('aria-current', 'page');
}

const form = document.getElementById('inquiry-form');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  document.getElementById('form-status').textContent = 'Your fields are ready. Email delivery will be enabled when the form goes live.';
});
form.querySelector('button').disabled = false;

const productsMenu = document.querySelector('.products-menu');
productsMenu.addEventListener('click', (event) => {
  if (event.target.closest('a')) productsMenu.open = false;
});
document.addEventListener('click', (event) => {
  if (!productsMenu.contains(event.target)) productsMenu.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && productsMenu.open) {
    productsMenu.open = false;
    productsMenu.querySelector('summary').focus();
  }
});

document.querySelectorAll('.application-panel').forEach((panel) => {
  panel.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') panel.open = true;
  });

  panel.querySelector('summary').addEventListener('click', (event) => {
    if (event.pointerType === 'mouse') event.preventDefault();
  });
});

if (!document.getElementById('home-view').hidden) {
  const showcase = document.getElementById('sensors');
  const stage = showcase.querySelector('.showcase-stage');
  const counter = showcase.querySelector('.showcase-counter strong');
  const cards = [...showcase.querySelectorAll('.sensor-card')];
  const tabs = showcase.querySelector('.showcase-tabs');
  const links = [...tabs.querySelectorAll('a')];
  const steps = showcase.querySelector('.showcase-steps');
  const motion = window.matchMedia('(min-height: 35rem) and (prefers-reduced-motion: no-preference)');
  let activeIndex = 0;

  function updateShowcase() {
    if (!motion.matches) return;
    const travel = steps.offsetHeight;
    if (!travel) return;

    const distance = stage.getBoundingClientRect().top - showcase.getBoundingClientRect().top;
    const productPosition = Math.min(links.length, Math.max(0, distance) * links.length / travel);
    const nextIndex = Math.min(links.length - 1, Math.floor(productPosition));
    const productProgress = productPosition - nextIndex;
    const fadeWindow = 0.2;
    const fadeInEnd = nextIndex === 0 ? 0 : fadeWindow;
    const fadeOutStart = nextIndex === links.length - 1 ? 1 : 1 - fadeWindow;
    const fadeIn = fadeInEnd === 0 ? 1 : productProgress / fadeWindow;
    const fadeOut = fadeOutStart === 1 ? 1 : (1 - productProgress) / fadeWindow;
    const productOpacity = Math.min(1, fadeIn, fadeOut);
    showcase.style.setProperty('--product-opacity', productOpacity.toFixed(3));

    const slidePosition = Math.min(fadeOutStart, Math.max(fadeInEnd, productProgress));
    const slideProgress = (slidePosition - fadeInEnd) / (fadeOutStart - fadeInEnd);
    const outlineOffset = (slideProgress - 0.5) * 36;
    showcase.style.setProperty('--outline-x', `${outlineOffset.toFixed(2)}%`);

    if (activeIndex === nextIndex) return;

    cards[activeIndex].classList.remove('is-active');
    cards[nextIndex].classList.add('is-active');
    links[activeIndex].removeAttribute('aria-current');
    links[nextIndex].setAttribute('aria-current', 'true');
    tabs.style.setProperty('--active-index', nextIndex);
    counter.textContent = nextIndex + 1;
    activeIndex = nextIndex;
  }

  function setShowcaseMode() {
    // Anchor to scroll steps while pinned, or to the cards in the static layout.
    showcase.classList.toggle('is-pinned', motion.matches);
    links.forEach((link, index) => {
      const step = steps.children[index];
      const card = cards[index];
      step.id = motion.matches ? link.hash.slice(1) : '';
      card.id = motion.matches ? '' : link.hash.slice(1);
    });
    const selected = document.getElementById(window.location.hash.slice(1));
    if (selected && steps.contains(selected)) selected.scrollIntoView();
    updateShowcase();
  }

  motion.addEventListener('change', setShowcaseMode);
  window.addEventListener('scroll', updateShowcase, { passive: true });
  window.addEventListener('resize', updateShowcase);
  setShowcaseMode();
}
