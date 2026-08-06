// ============================================
// Mobile nav toggle
// ============================================
const header = document.getElementById('siteHeader');
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');

if (navToggle) {
  navToggle.addEventListener('click', () => {
    const isOpen = header.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // close menu after clicking a link (mobile)
  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      header.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// ============================================
// Scroll progress bar
// ============================================
const progressFill = document.getElementById('progressFill');

function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (progressFill) progressFill.style.width = pct + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// ============================================
// Scroll reveal (IntersectionObserver)
// ============================================
const revealEls = document.querySelectorAll('.reveal');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
  revealEls.forEach(el => el.classList.add('is-visible'));
} else if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('is-visible'));
}

// ============================================
// Active nav link highlighting
// ============================================
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-link');

if ('IntersectionObserver' in window && sections.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.getAttribute('id');
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (!link) return;
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(section => navObserver.observe(section));
}

// ============================================
// Footer year
// ============================================
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ============================================
// Dark mode toggle with circular reveal
// ============================================
(function () {
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;

  const stored = localStorage.getItem('theme');
  const hour = new Date().getHours();
  const isNightTime = hour >= 19 || hour < 7;
  const initialTheme = stored || (isNightTime ? 'dark' : 'light');

  function applyTheme(isDark) {
    if (isDark) {
      root.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    }
  }

  toggle.addEventListener('click', (e) => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    const goingDark = !isDark;

  const x = e.clientX + 340;
  const y = e.clientY + 10;

  // inject the keyframe with hardcoded coordinates
  let styleTag = document.getElementById('circle-reveal-style');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'circle-reveal-style';
    document.head.appendChild(styleTag);
  }
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  root.style.setProperty("--reveal-x", `${x}px`);
  root.style.setProperty("--reveal-y", `${y}px`);
  root.style.setProperty("--reveal-radius", `${maxRadius}px`);

  if (document.startViewTransition) {
    const transition = document.startViewTransition(() => {
      applyTheme(goingDark);
    });
    root.classList.add('theme-circle-animate');
    transition.finished.finally(() => {
      root.classList.remove('theme-circle-animate');
    });
  } else {
    const circle = document.createElement('div');
    circle.className = 'theme-fallback-circle';
    circle.style.background = goingDark ? '#16181C' : '#F5F5F1';
    circle.style.left = '0';
    circle.style.top = '0';
    circle.style.setProperty('--reveal-x', `${x}px`);
    circle.style.setProperty('--reveal-y', `${y}px`);
    document.body.appendChild(circle);

    requestAnimationFrame(() => circle.classList.add('animate'));
    setTimeout(() => applyTheme(goingDark), 250);
    circle.addEventListener('animationend', () => circle.remove());
  }
});
})();

// ============================================
// GitHub repo stats
// ============================================
document.querySelectorAll('.repo-stats').forEach(async (el) => {
  const repo = el.dataset.repo;
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`);
    if (!res.ok) throw new Error('fetch failed');
    const data = await res.json();
    // const stars = el.querySelector('.stat-stars');
    const updated = el.querySelector('.stat-updated');
    // if (stars) stars.textContent = `⭐ ${data.stargazers_count}`;
    if (updated) {
      const days = Math.floor((Date.now() - new Date(data.pushed_at)) / 86400000);
      updated.textContent = `updated ${days === 0 ? 'today' : days + 'd ago'}`;
    }
  } catch {
    el.style.display = 'none';
  }
});

// ============================================
// Certificate modal
// ============================================
const certModal = document.getElementById('certModal');
const certFrame = document.getElementById('certModalFrame');
document.querySelectorAll('.cert-view').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    certFrame.src = link.dataset.pdf;
    certModal.classList.add('open');
  });
});
document.getElementById('certModalBackdrop').addEventListener('click', closeCertModal);
document.getElementById('certModalClose').addEventListener('click', closeCertModal);
function closeCertModal() {
  certModal.classList.remove('open');
  certFrame.src = '';
}
