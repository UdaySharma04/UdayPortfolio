(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const loaderLabel = document.querySelector('.loader-label');
  const loaderMessage = document.querySelector('.loader-message');
  const sectionMessages = {
    'index.html':['Welcome','A personal collection of projects, learning and ambitions.'],
    'home.html':['Portfolio','Explore the work, learning and ideas behind the portfolio.'],
    'about.html':['About','The story, interests and ambitions behind the work.'],
    'projects.html':['Projects','A selection of web applications and hackathon projects.'],
    'credentials.html':['Credentials','Courses and programs completed in AI and prompting.'],
    'contact.html':['Contact','Ways to connect for projects and collaborations.'],
    'credits.html':['Photo credits','Sources for the portfolio’s destination photography.']
  };
  function describeDestination(url) {
    const name = url.pathname.split('/').pop() || 'index.html';
    const entry = sectionMessages[name] || ['Section','Explore this section of the portfolio.'];
    if (loaderLabel) loaderLabel.textContent = 'Opening ' + entry[0];
    if (loaderMessage) loaderMessage.textContent = entry[1];
  }
  let navigating = false;
  let arrivedFromLink = false;
  try {
    const stamp = Number(sessionStorage.getItem('uday-page-transition') || 0);
    arrivedFromLink = stamp > 0 && Date.now() - stamp < 10000;
    sessionStorage.removeItem('uday-page-transition');
  } catch {}
  const started = performance.now();
  const minimum = reduced.matches ? 400 : arrivedFromLink ? 900 : 2500;
  root.style.setProperty('--loader-duration', minimum + 'ms');
  if (arrivedFromLink) describeDestination(new URL(location.href));
  clearTimeout(window.loaderFallback);
  let initialFinished = false;
  function finishInitial() {
    if (initialFinished) return;
    initialFinished = true;
    setTimeout(() => root.classList.add('loader-done'),
      Math.max(0, minimum - (performance.now() - started)));
  }
  if (document.readyState === 'complete') finishInitial();
  else {
    window.addEventListener('load', finishInitial, {once:true});
    setTimeout(finishInitial, 1600);
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      navigating = false;
      if (loaderLabel) loaderLabel.textContent = 'Opening portfolio';
      root.classList.add('loader-done');
    }
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download') ||
        (link.target && link.target !== '_self') || link.classList.contains('skip')) return;
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || !['http:','https:','file:'].includes(destination.protocol)) return;
    const samePage = destination.pathname === location.pathname && destination.search === location.search;
    if (samePage && !destination.hash) return;
    if (navigating) { event.preventDefault(); return; }
    event.preventDefault();
    navigating = true;
    if (samePage) {
      if (loaderLabel) loaderLabel.textContent = 'Opening section';
      if (loaderMessage) loaderMessage.textContent = 'Explore this section of the portfolio.';
    } else describeDestination(destination);
    const transitionTime = reduced.matches ? 200 : samePage ? 800 : 1400;
    root.style.setProperty('--loader-duration', transitionTime + 'ms');
    root.classList.remove('loader-done');
    setTimeout(() => {
      if (samePage) {
        let target;
        try { target = document.getElementById(decodeURIComponent(destination.hash.slice(1))); } catch {}
        history.pushState(null, '', destination.hash);
        root.classList.add('loader-done');
        if (target) {
          target.scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth'});
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex','-1');
          target.focus({preventScroll:true});
        }
        navigating = false;
      } else {
        try { sessionStorage.setItem('uday-page-transition', String(Date.now())); } catch {}
        location.assign(destination.href);
      }
    }, transitionTime);
  });
  let paused = reduced.matches;
  try { paused = paused || localStorage.getItem('uday-classic-motion') === 'off'; } catch {}
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  function closeMenu() {
    menu.setAttribute('aria-expanded','false');
    nav.classList.remove('open');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });

  const slides = [...document.querySelectorAll('.slide')];
  const buttons = [...document.querySelectorAll('.slide-button')];
  const galleryPause = document.querySelector('.gallery-pause');
  const landing = document.querySelector('.landing-stage');
  const motionButtons = [...document.querySelectorAll('.motion-toggle')];
  const places = [
    ['Monaco','Mediterranean coast'],
    ['Dubai','Burj Khalifa · Infinity pool'],
    ['Saint Moritz','Swiss Alps']
  ];
  let index = 0, timer;
  function select(next) {
    index = next;
    if (landing) landing.dataset.place = String(index);
    slides.forEach((slide,i) => slide.classList.toggle('active', i === index));
    buttons.forEach((button,i) => {
      button.classList.toggle('active', i === index);
      button.setAttribute('aria-pressed', String(i === index));
    });
    if (slides.length) {
      document.querySelector('#place-name').textContent = places[index][0];
      document.querySelector('#place-detail').textContent = places[index][1];
    }
  }
  function schedule() {
    clearInterval(timer);
    if (slides.length && !paused && !document.hidden) timer = setInterval(() => select((index+1)%slides.length), 9000);
  }
  function applyMotion() {
    root.classList.toggle('motion-off', paused);
    if (paused && landing) {
      landing.style.setProperty('--drift-x','0px');
      landing.style.setProperty('--drift-y','0px');
    }
    motionButtons.forEach(button => {
      button.textContent = paused ? 'Resume motion' : 'Pause motion';
      button.setAttribute('aria-pressed', String(paused));
    });
    if (galleryPause) {
      galleryPause.textContent = paused ? '▶' : 'Ⅱ';
      galleryPause.setAttribute('aria-label', paused ? 'Resume visual journal' : 'Pause visual journal');
    }
    schedule();
  }
  function toggleMotion() {
    paused = !paused;
    try { localStorage.setItem('uday-classic-motion', paused ? 'off' : 'on'); } catch {}
    applyMotion();
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => { select(i); schedule(); }));
  if (galleryPause) galleryPause.addEventListener('click', toggleMotion);
  if (landing && matchMedia('(pointer: fine)').matches) {
    landing.addEventListener('pointermove', event => {
      if (paused || event.pointerType === 'touch') return;
      const rect = landing.getBoundingClientRect();
      landing.style.setProperty('--drift-x', ((event.clientX - rect.left) / rect.width - .5) * 16 + 'px');
      landing.style.setProperty('--drift-y', ((event.clientY - rect.top) / rect.height - .5) * 12 + 'px');
    }, {passive:true});
    landing.addEventListener('pointerleave', () => {
      landing.style.setProperty('--drift-x','0px');
      landing.style.setProperty('--drift-y','0px');
    });
  }
  motionButtons.forEach(button => button.addEventListener('click', toggleMotion));
  reduced.addEventListener('change', () => { paused = reduced.matches; applyMotion(); });
  document.addEventListener('visibilitychange', schedule);
  applyMotion();

  const estateSlides = [...document.querySelectorAll('.estate-slide')];
  if (estateSlides.length) {
    const dots = [...document.querySelectorAll('.estate-dot')];
    const pause = document.querySelector('.estate-pause');
    const title = document.querySelector('.estate-place strong');
    const detail = document.querySelector('.estate-place small');
    const destinations = [['Monaco','Mediterranean coast'], ['Dubai','Burj Khalifa · Infinity pool'], ['Saint Moritz','Badrutt’s Palace · Swiss Alps']];
    let current = 0, stopped = reduced.matches || paused, interval;
    function showDestination(index) {
      current = index;
      estateSlides.forEach((slide, i) => slide.classList.toggle('active', i === current));
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === current);
        dot.setAttribute('aria-pressed', String(i === current));
      });
      title.textContent = destinations[current][0];
      detail.textContent = destinations[current][1];
    }
    function scheduleDestinations() {
      clearInterval(interval);
      const timing = document.querySelector('.estate-timing');
      timing.classList.remove('running');
      pause.textContent = stopped ? '▶' : 'Ⅱ';
      pause.setAttribute('aria-label', stopped ? 'Play photo slideshow' : 'Pause photo slideshow');
      if (!stopped && !paused && !document.hidden) {
        void timing.offsetWidth;
        timing.classList.add('running');
        interval = setInterval(() => showDestination((current + 1) % estateSlides.length), 10000);
      }
    }
    dots.forEach((dot, i) => dot.addEventListener('click', () => { showDestination(i); scheduleDestinations(); }));
    pause.addEventListener('click', () => { stopped = !stopped; scheduleDestinations(); });
    document.addEventListener('visibilitychange', scheduleDestinations);
    document.querySelectorAll('.motion-toggle').forEach(button => button.addEventListener('click', () => {
      stopped = paused;
      scheduleDestinations();
    }));
    reduced.addEventListener('change', () => { stopped = reduced.matches; scheduleDestinations(); });
    scheduleDestinations();
  }

  if ('IntersectionObserver' in window && !paused) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
    }), {threshold:.08});
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
    root.classList.add('reveal-ready');
  }

  const hero = document.querySelector('.estate-hero');
  let scrollFrame = 0;
  function updateScrollMotion() {
    scrollFrame = 0;
    if (paused || reduced.matches) return;
    const total = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--reading-progress', total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0);
    document.querySelector('.header')?.classList.toggle('is-scrolled', scrollY > 12);
    if (hero) {
      const distance = Math.max(0, Math.min(hero.offsetHeight, -hero.getBoundingClientRect().top));
      hero.style.setProperty('--hero-scroll', Math.min(30, distance * .12) + 'px');
      hero.style.setProperty('--copy-scroll', Math.min(36, distance * .09) + 'px');
    }
  }
  function queueScrollMotion() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollMotion);
  }
  if (!reduced.matches) {
    root.classList.add('motion-ready');
    addEventListener('scroll', queueScrollMotion, {passive:true});
    addEventListener('resize', queueScrollMotion);
    updateScrollMotion();
    const entrances = [...document.querySelectorAll('.section-heading, .journey-list article, .focus-list article, .journal-grid figure, .detail-art, .contact-strip')];
    if ('IntersectionObserver' in window) {
      const entrancesObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('entered');
          entrancesObserver.unobserve(entry.target);
        }
      }), {threshold:.08});
      entrances.filter(element => !element.closest('.reveal')).forEach(element => {
        element.dataset.entrance = '';
        const siblings = [...element.parentElement.children];
        element.style.setProperty('--enter-delay', Math.min(siblings.indexOf(element) * .055, .22) + 's');
        entrancesObserver.observe(element);
      });
    }
  }
  if (matchMedia('(pointer:fine)').matches) {
    if (hero) {
      hero.addEventListener('pointermove', event => {
        if (paused || reduced.matches) return;
        const rect = hero.getBoundingClientRect();
        hero.style.setProperty('--hero-x', ((event.clientX - rect.left) / rect.width - .5) * -12 + 'px');
        hero.style.setProperty('--hero-y', ((event.clientY - rect.top) / rect.height - .5) * -8 + 'px');
      }, {passive:true});
      hero.addEventListener('pointerleave', () => {
        hero.style.setProperty('--hero-x', '0px');
        hero.style.setProperty('--hero-y', '0px');
      });
    }
    document.querySelectorAll('.work-image').forEach(card => {
      card.addEventListener('pointermove', event => {
        if (paused || reduced.matches) return;
        const rect = card.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        card.style.setProperty('--shine-x', x * 100 + '%');
        card.style.setProperty('--shine-y', y * 100 + '%');
        card.style.setProperty('--tilt-x', (0.5 - y) * 4 + 'deg');
        card.style.setProperty('--tilt-y', (x - 0.5) * 4 + 'deg');
      }, {passive:true});
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }
  motionButtons.forEach(button => button.addEventListener('click', queueScrollMotion));

  const story = document.querySelector('.cinema-story');
  if (story && 'IntersectionObserver' in window) {
    const stage = story.querySelector('.cinema-stage');
    const strip = story.querySelector('.cinema-scenes');
    const scenes = [...story.querySelectorAll('.cinema-scene')];
    const links = [...story.querySelectorAll('[data-scene-link]')];
    const wide = matchMedia('(min-width: 761px) and (min-height: 500px)');
    let mode = '', pending = 0;
    function markScene(active) {
      links.forEach((link, i) => {
        if (i === active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
      scenes.forEach((scene, i) => {
        if (mode === 'cinematic' && i !== active) scene.setAttribute('aria-hidden', 'true');
        else scene.removeAttribute('aria-hidden');
      });
    }
    function updateStory() {
      pending = 0;
      if (mode === 'cinematic') {
        const header = document.querySelector('.header')?.offsetHeight || 76;
        story.style.setProperty('--story-header', header + 'px');
        const rect = story.getBoundingClientRect();
        const travel = Math.max(1, story.offsetHeight - stage.offsetHeight);
        const progress = Math.max(0, Math.min(1, (header - rect.top) / travel));
        const position = progress * (scenes.length - 1);
        const active = Math.round(position);
        story.style.setProperty('--story-progress', progress);
        scenes.forEach((scene, i) => {
          const alpha = i === 0 ? 1 : paused ? Number(i === active) : Math.max(0, Math.min(1, position - i + 1));
          scene.style.setProperty('--scene-opacity', alpha);
          scene.style.setProperty('--scene-scale', paused ? 1 : 1.08 + Math.abs(position - i) * .025);
          scene.style.setProperty('--scene-y', paused ? '0px' : (progress - .5) * 24 + 'px');
        });
        // Keep the base photograph behind the later scenes even while motion is paused.
        if (paused) scenes.slice(1).forEach((scene, i) => scene.style.setProperty('--scene-opacity', Number(i + 1 === active)));
        markScene(active);
      } else if (mode === 'reel') {
        const center = strip.getBoundingClientRect().left + strip.clientWidth / 2;
        let active = 0, nearest = Infinity;
        scenes.forEach((scene, i) => {
          const rect = scene.getBoundingClientRect();
          const distance = Math.abs(rect.left + rect.width / 2 - center);
          if (distance < nearest) { nearest = distance; active = i; }
        });
        story.style.setProperty('--story-progress', active / Math.max(1, scenes.length - 1));
        markScene(active);
      }
    }
    function queueStory() {
      if (!pending) pending = requestAnimationFrame(updateStory);
    }
    function configureStory() {
      const next = reduced.matches ? '' : wide.matches ? 'cinematic' : 'reel';
      if (mode !== next) {
        mode = next;
        story.classList.toggle('is-cinematic', mode === 'cinematic');
        story.classList.toggle('is-reel', mode === 'reel');
        scenes.forEach(scene => { scene.removeAttribute('aria-hidden'); scene.removeAttribute('style'); });
      }
      queueStory();
    }
    links.forEach((link, i) => link.addEventListener('click', () => {
      const behavior = paused || reduced.matches ? 'instant' : 'smooth';
      if (mode === 'cinematic') {
        const header = document.querySelector('.header')?.offsetHeight || 76;
        const top = story.getBoundingClientRect().top + scrollY - header;
        const travel = story.offsetHeight - stage.offsetHeight;
        window.scrollTo({top:top + travel * i / (scenes.length - 1), behavior});
      } else if (mode === 'reel') {
        const left = strip.scrollLeft + scenes[i].getBoundingClientRect().left - strip.getBoundingClientRect().left
          - (strip.clientWidth - scenes[i].clientWidth) / 2;
        strip.scrollTo({left, behavior});
      }
    }));
    addEventListener('scroll', queueStory, {passive:true});
    strip.addEventListener('scroll', queueStory, {passive:true});
    addEventListener('resize', configureStory);
    reduced.addEventListener('change', configureStory);
    motionButtons.forEach(button => button.addEventListener('click', queueStory));
    configureStory();
  }

  const dialog = document.querySelector('#viewer');
  let opener;
  document.querySelectorAll('.cert-card').forEach(button => button.addEventListener('click', () => {
    opener = button;
    document.querySelector('#viewer-title').textContent = button.dataset.title;
    const image = document.querySelector('#viewer-image');
    image.src = button.dataset.image; image.alt = button.dataset.title + ' certificate';
    const link = document.querySelector('#viewer-link');
    link.replaceChildren();
    if (button.dataset.verify) {
      const anchor = document.createElement('a');
      anchor.href = button.dataset.verify; anchor.target = '_blank'; anchor.rel = 'noopener noreferrer';
      anchor.textContent = 'Verify certificate ↗'; link.append(anchor);
    }
    dialog.showModal();
  }));
  document.querySelector('.viewer-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { if (opener) opener.focus(); });
  const driveSections = [...document.querySelectorAll('.about-drive')];
  if (driveSections.length) {
    let framePending = false;
    function updateDriveViews() {
      framePending = false;
      driveSections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const progress = reduced.matches || root.classList.contains('motion-off')
          ? 0 : Math.max(0, Math.min(1, (innerHeight * 0.72 - rect.top) / (rect.height * 0.68)));
        const eased = progress * progress * (3 - 2 * progress);
        section.style.setProperty('--drive-progress', eased.toFixed(3));
        section.dataset.view = eased >= 0.5 ? 'front' : 'rear';
      });
    }
    function queueDriveUpdate() {
      if (!framePending) {
        framePending = true;
        requestAnimationFrame(updateDriveViews);
      }
    }
    addEventListener('scroll', queueDriveUpdate, {passive:true});
    addEventListener('resize', queueDriveUpdate);
    reduced.addEventListener('change', queueDriveUpdate);
    document.querySelector('.motion-toggle')?.addEventListener('click', queueDriveUpdate);
    updateDriveViews();
  }
})();
