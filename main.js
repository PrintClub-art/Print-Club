// =========================================================
// PRINT CLUB — نادي الطباعة — main.js
// =========================================================
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- scroll progress bar ---------- */
  const progress = document.querySelector('.scroll-progress');
  if (progress){
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
      progress.style.width = scrolled + '%';
    }, { passive:true });
  }

  /* ---------- mobile drawer ---------- */
  const menuToggle = document.querySelector('.menu-toggle');
  const drawer = document.querySelector('.drawer');
  const drawerClose = document.querySelector('.drawer-close');
  const drawerBackdrop = document.querySelector('.drawer-backdrop');
  const openDrawer = () => drawer && drawer.classList.add('open');
  const closeDrawer = () => drawer && drawer.classList.remove('open');
  menuToggle && menuToggle.addEventListener('click', openDrawer);
  drawerClose && drawerClose.addEventListener('click', closeDrawer);
  drawerBackdrop && drawerBackdrop.addEventListener('click', closeDrawer);

  /* ---------- reveal on scroll ---------- */
  const revealTargets = document.querySelectorAll('.card, .g-item, .video-showcase');
  if ('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting){
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    }, { threshold:.15 });
    revealTargets.forEach(el => io.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('in-view'));
  }

  /* ---------- animated stat counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window){
    const countIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1400;
        const start = performance.now();
        function tick(now){
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(eased * target) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        countIo.unobserve(el);
      });
    }, { threshold:.5 });
    counters.forEach(el => countIo.observe(el));
  }

  /* ---------- fake "live" social-proof counters ---------- */
  // Elements with [data-live] start from a random-looking number under 3000
  // (chosen once per page load between data-min/data-max), count up to it
  // on scroll-into-view, then keep nudging upward every few seconds to look
  // like real-time activity. Purely cosmetic — no real data behind it.
  const liveCounters = document.querySelectorAll('[data-live]');
  if (liveCounters.length && 'IntersectionObserver' in window){
    const liveIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const min = parseInt(el.dataset.min, 10) || 300;
        const max = parseInt(el.dataset.max, 10) || 2900;
        const target = Math.floor(Math.random() * (max - min + 1)) + min;
        const suffix = el.dataset.suffix || '';
        const duration = 1400;
        const start = performance.now();

        function format(n){ return n.toLocaleString('en-US') + suffix; }

        function tick(now){
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = format(Math.round(eased * target));
          if (p < 1){
            requestAnimationFrame(tick);
          } else {
            let value = target;
            (function scheduleBump(){
              const delay = 3500 + Math.random() * 5000; // every ~3.5–8.5s
              setTimeout(() => {
                value += Math.floor(Math.random() * 3) + 1; // +1 to +3
                el.textContent = format(value);
                scheduleBump();
              }, delay);
            })();
          }
        }
        requestAnimationFrame(tick);
        liveIo.unobserve(el);
      });
    }, { threshold:.5 });
    liveCounters.forEach(el => liveIo.observe(el));
  }

  /* ---------- services tabs ---------- */
  const tabs = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.tab-panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const target = document.getElementById(tab.dataset.target);
      if (target) target.classList.add('active');
    });
  });

  /* ---------- gallery lightbox ---------- */
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = document.querySelector('.lightbox-inner img');
  const lightboxClose = document.querySelector('.lightbox-close');
  document.querySelectorAll('.g-item').forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (!img || !lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
    });
  });
  lightboxClose && lightboxClose.addEventListener('click', () => lightbox.classList.remove('open'));
  lightbox && lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.classList.remove('open');
  });

  /* ---------- fallback for missing images ---------- */
  document.querySelectorAll('img[data-fallback]').forEach(img => {
    img.addEventListener('error', function handler(){
      this.style.display = 'none';
      this.removeEventListener('error', handler);
    }, { once:true });
  });

  /* =========================================================
     Clients directory — auto-discovered from images/CV/
     Naming convention:
       logo{CODE}.png   -> client logo (click target)
       {CODE}1.png, {CODE}2.png, ... -> that client's work photos
     CODE sequence: A, B, ... Z, then AA, BB, ... ZZ, then AAA, ... ZZZ, etc.
     (adding a new client = next code in the sequence, no gaps)
     Everything is discovered by trying to load images and watching
     onload/onerror — no server-side folder listing needed.
     ========================================================= */
  (function initClientsDirectory(){
    const grid = document.getElementById('clientsGrid');
    if (!grid) return; // only run on pages that have the clients section

    const emptyMsg = document.getElementById('clientsEmpty');
    const modal = document.getElementById('clientModal');
    const modalGrid = document.getElementById('clientModalGrid');
    const modalLogo = document.querySelector('.client-modal-logo');
    const modalClose = document.querySelector('.client-modal-close');
    const lightbox = document.querySelector('.lightbox');
    const lightboxImg = document.querySelector('.lightbox-inner img');

    const CV_PATH = 'images/CV/';
    const MAX_PHOTOS_PER_CLIENT = 60; // safety cap per client
    const MAX_CLIENTS = 200;          // safety cap overall

    function codeForIndex(n){
      const round = Math.ceil(n / 26);
      const pos = (n - 1) % 26;
      const letter = String.fromCharCode(65 + pos);
      return letter.repeat(round);
    }

    function imageExists(src){
      return new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = src;
      });
    }

    async function getClientPhotos(code){
      const photos = [];
      for (let k = 1; k <= MAX_PHOTOS_PER_CLIENT; k++){
        const src = `${CV_PATH}${code}${k}.png`;
        const ok = await imageExists(src);
        if (!ok) break;
        photos.push(src);
      }
      return photos;
    }

    function openClientModal(logoSrc, photos){
      modalLogo.src = logoSrc;
      modalGrid.innerHTML = '';
      photos.forEach(src => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = 'شغل نادي الطباعة مع هذا العميل';
        img.addEventListener('click', () => {
          if (lightbox && lightboxImg){
            lightboxImg.src = src;
            lightboxImg.alt = img.alt;
            lightbox.classList.add('open');
          }
        });
        modalGrid.appendChild(img);
      });
      if (modal) modal.classList.add('open');
    }

    modalClose && modalClose.addEventListener('click', () => modal.classList.remove('open'));
    modal && modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    async function loadClients(){
      let found = 0;
      for (let n = 1; n <= MAX_CLIENTS; n++){
        const code = codeForIndex(n);
        const logoSrc = `${CV_PATH}logo${code}.png`;
        const ok = await imageExists(logoSrc);
        if (!ok) break; // stop at first missing client in the sequence
        found++;

        const btn = document.createElement('button');
        btn.className = 'client-logo-btn';
        btn.style.animationDelay = (found * 0.05) + 's';
        btn.innerHTML = `<img src="${logoSrc}" alt="عميل نادي الطباعة">`;
        btn.addEventListener('click', async () => {
          if (btn.classList.contains('loading')) return;
          btn.classList.add('loading');
          const photos = await getClientPhotos(code);
          btn.classList.remove('loading');
          openClientModal(logoSrc, photos);
        });
        grid.appendChild(btn);
      }
      if (found === 0 && emptyMsg) emptyMsg.style.display = 'block';
    }

    loadClients();
  })();
});
