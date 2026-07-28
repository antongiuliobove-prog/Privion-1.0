// ============================================================
// MENU MOBILE
// ============================================================
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks){
  navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));
}

// ============================================================
// SCROLL PROGRESS BAR + BACK TO TOP
// ============================================================
const progressBar = document.getElementById('scrollProgress');
const backTop = document.getElementById('backTop');

function onScroll(){
  const h = document.documentElement;
  const scrolled = h.scrollTop;
  const max = h.scrollHeight - h.clientHeight;
  if (progressBar) progressBar.style.width = (max > 0 ? (scrolled / max) * 100 : 0) + '%';
  if (backTop) backTop.classList.toggle('show', scrolled > 500);
  requestParallax();
}
document.addEventListener('scroll', onScroll, { passive:true });
if (backTop) backTop.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));

// ============================================================
// PARALLAX — oggetti che si muovono durante lo scorrimento
// ============================================================
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const parallaxEls = document.querySelectorAll('[data-parallax]');
let ticking = false;

function requestParallax(){
  if (reduceMotion || ticking || parallaxEls.length === 0) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    parallaxEls.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      el.style.transform = `translateY(${y * speed * -1}px)`;
    });
    ticking = false;
  });
}

// ============================================================
// REVEAL ON SCROLL
// ============================================================
const revealEls = document.querySelectorAll('.reveal');
if (reduceMotion) {
  revealEls.forEach(el => el.classList.add('in-view'));
} else if (revealEls.length){
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold:0.15 });
  revealEls.forEach(el => io.observe(el));
}

// ============================================================
// CONTATORI ANIMATI (hero home)
// ============================================================
function animateCount(id, target, suffix){
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 60));
  const timer = setInterval(() => {
    current += step;
    if (current >= target){ current = target; clearInterval(timer); }
    el.textContent = current + suffix;
  }, 20);
}
let statsPlayed = false;
const heroStatsEl = document.querySelector('[data-stats]');
if (heroStatsEl){
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !statsPlayed){
        statsPlayed = true;
        animateCount('statProjects', 120, '+');
        animateCount('statClients', 98, '%');
        animateCount('statHours', 72, 'h');
        statsObserver.disconnect();
      }
    });
  }, { threshold:0.4 });
  statsObserver.observe(heroStatsEl);
}

// ============================================================
// FORM — invio dimostrativo (nessun backend collegato)
// ============================================================
const quoteForm = document.getElementById('quoteForm');
const formMsg = document.getElementById('formMsg');
if (quoteForm && formMsg){
  quoteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    formMsg.classList.add('ok');
    formMsg.scrollIntoView({ behavior:'smooth', block:'nearest' });
    quoteForm.reset();
  });
}

onScroll();
