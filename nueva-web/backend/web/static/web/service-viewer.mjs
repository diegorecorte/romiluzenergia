// Navigation and optional 3D preview shared by service pages.
export function setupHub(hub) {
  const model = hub.querySelector('model-viewer');
  const fallback = hub.querySelector('[data-fallback]');
  const path = model.getAttribute('src').split('/catalog/')[0] + '/catalog/';
  const tabs = [...hub.querySelectorAll('.charge-nav a')];
  const sections = tabs.map(link => hub.querySelector(link.hash));

  function trackSection() {
    const edge = hub.querySelector('.charge-nav').offsetHeight + 130;
    const index = sections.reduce((last, el, i) => el.getBoundingClientRect().top <= edge ? i : last, 0);
    tabs.forEach((tab, i) => {
      if (i === index) tab.setAttribute('aria-current', 'location');
      else tab.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', trackSection, {passive: true});
  window.addEventListener('resize', trackSection);
  trackSection();

  function viewerError() {
    model.hidden = true;
    fallback.hidden = false;
    hub.querySelector('[data-viewer-error]').hidden = false;
    hub.querySelector('[data-viewer-hint]').hidden = true;
  }
  model.addEventListener('load', () => {
    fallback.hidden = true;
    hub.querySelector('[data-viewer-error]').hidden = true;
    hub.querySelector('[data-viewer-hint]').hidden = false;
  });
  model.addEventListener('error', viewerError);
  function loadViewer() {
    import('./vendor/model-viewer-4.4.0.min.js').catch(viewerError);
  }
  if (window.IntersectionObserver) {
    const observer = new window.IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      loadViewer();
    }, {rootMargin:'350px'});
    observer.observe(model.parentNode);
  } else loadViewer();

  return function showModel(asset, name) {
    fallback.alt = name;
    model.setAttribute('alt', name + ' · 3D');
    if (model.getAttribute('src') === path + asset + '.glb?v=2') return;
    fallback.src = path + 'front/' + asset + '.webp';
    fallback.hidden = false;
    model.hidden = false;
    model.setAttribute('ios-src', path + asset + '.usdz?v=2');
    model.setAttribute('src', path + asset + '.glb?v=2');
  };
}
