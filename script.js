// ============================================
// CINEMATIC SPACE ENGINE
// ============================================

(function initSpace() {

  // ── Canvas setup ──────────────────────────
  const cvSmall = document.getElementById('starfield');
  const cvMid = document.getElementById('starfield-mid');
  const cvLarge = document.getElementById('starfield-large');
  const cvShooting = document.getElementById('shooting-stars');

  const ctxS = cvSmall.getContext('2d');
  const ctxM = cvMid.getContext('2d');
  const ctxL = cvLarge.getContext('2d');
  const ctxSh = cvShooting.getContext('2d');

  // ── Parallax state ────────────────────────
  let mx = 0, my = 0; // normalised -1..1
  let tx = 0, ty = 0; // smoothed target

  // ── Star definitions ─────────────────────
  let smallStars = [], midStars = [], largeStars = [];

  function resize() {
    [cvSmall, cvMid, cvLarge, cvShooting].forEach(c => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    });
    buildStars();
  }

  function buildStars() {
    const W = cvSmall.width, H = cvSmall.height;
    const area = W * H;

    // Small — many, tiny, very slow twinkle
    smallStars = [];
    const sCount = Math.floor(area / 2800);
    for (let i = 0; i < sCount; i++) {
      smallStars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 0.7 + 0.15,
        baseAlpha: 0.25 + Math.random() * 0.45,
        speed: 0.0004 + Math.random() * 0.0008,
        phase: Math.random() * Math.PI * 2,
        parallax: 0.005 + Math.random() * 0.01,  // subtle
      });
    }

    // Medium — moderate count, clear twinkle
    midStars = [];
    const mCount = Math.floor(area / 10000);
    for (let i = 0; i < mCount; i++) {
      midStars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.9 + Math.random() * 0.9,
        baseAlpha: 0.5 + Math.random() * 0.4,
        speed: 0.0012 + Math.random() * 0.002,
        phase: Math.random() * Math.PI * 2,
        parallax: 0.015 + Math.random() * 0.02,
        // optional slight colour tint
        hue: Math.random() < 0.3
          ? (Math.random() < 0.5 ? [255, 220, 180] : [180, 210, 255])
          : [210, 225, 255],
      });
    }

    // Large — very few, pronounced glow pulse
    largeStars = [];
    const lCount = Math.max(4, Math.floor(area / 60000));
    for (let i = 0; i < lCount; i++) {
      largeStars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: 2.0 + Math.random() * 1.4,
        baseAlpha: 0.65 + Math.random() * 0.3,
        speed: 0.0008 + Math.random() * 0.0015,
        phase: Math.random() * Math.PI * 2,
        parallax: 0.025 + Math.random() * 0.03,
        glowR: 8 + Math.random() * 12,
        hue: Math.random() < 0.4 ? [255, 230, 180] : [200, 220, 255],
      });
    }
  }

  // ── Shooting stars ────────────────────────
  let shooters = [];
  const MAX_SHOOTERS = 3;

  function spawnShooter() {
    if (shooters.length >= 30) return; // Higher limit during celebration
    const W = cvShooting.width, H = cvShooting.height;
    const angle = (25 + Math.random() * 20) * Math.PI / 180;
    const len = 80 + Math.random() * 120;
    const speed = 6 + Math.random() * 8;
    const x0 = Math.random() * W * 1.2 - W * 0.1;
    const y0 = Math.random() * H * 0.4;

    shooters.push({
      x: x0, y: y0,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len, life: 1.0,
      decay: 0.008 + Math.random() * 0.01, // Slower decay for more drama
    });
  }
  window._spawnShooter = spawnShooter;

  // Schedule random shooters
  function scheduleShooter() {
    const delay = 2500 + Math.random() * 5000;
    setTimeout(() => {
      spawnShooter();
      scheduleShooter();
    }, delay);
  }
  scheduleShooter();

  // ── Draw functions ────────────────────────
  function drawSmall(t) {
    ctxS.clearRect(0, 0, cvSmall.width, cvSmall.height);
    const px = tx * 12, py = ty * 12;
    for (const s of smallStars) {
      const alpha = s.baseAlpha * (0.6 + 0.4 * Math.sin(t * s.speed + s.phase));
      ctxS.beginPath();
      ctxS.arc(s.x + px * s.parallax * 80, s.y + py * s.parallax * 80, s.r, 0, Math.PI * 2);
      ctxS.fillStyle = `rgba(200, 218, 255, ${alpha})`;
      ctxS.fill();
    }
  }

  function drawMid(t) {
    ctxM.clearRect(0, 0, cvMid.width, cvMid.height);
    const px = tx * 22, py = ty * 22;
    for (const s of midStars) {
      const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
      const ox = s.x + px * s.parallax * 60;
      const oy = s.y + py * s.parallax * 60;
      const [r, g, b] = s.hue;
      ctxM.beginPath();
      ctxM.arc(ox, oy, s.r, 0, Math.PI * 2);
      ctxM.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      ctxM.fill();
    }
  }

  function drawLarge(t) {
    ctxL.clearRect(0, 0, cvLarge.width, cvLarge.height);
    const px = tx * 35, py = ty * 35;
    for (const s of largeStars) {
      const alpha = s.baseAlpha * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      const ox = s.x + px * s.parallax * 50;
      const oy = s.y + py * s.parallax * 50;
      const [r, g, b] = s.hue;

      // Outer glow
      const grd = ctxL.createRadialGradient(ox, oy, 0, ox, oy, s.glowR);
      grd.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.5})`);
      grd.addColorStop(0.4, `rgba(${r},${g},${b},${alpha * 0.15})`);
      grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctxL.beginPath();
      ctxL.arc(ox, oy, s.glowR, 0, Math.PI * 2);
      ctxL.fillStyle = grd;
      ctxL.fill();

      // Core
      ctxL.beginPath();
      ctxL.arc(ox, oy, s.r, 0, Math.PI * 2);
      ctxL.fillStyle = `rgba(${r},${g},${b},${Math.min(1, alpha * 1.2)})`;
      ctxL.fill();
    }
  }

  function drawShooters() {
    ctxSh.clearRect(0, 0, cvShooting.width, cvShooting.height);
    shooters = shooters.filter(s => s.life > 0);

    for (const s of shooters) {
      s.x += s.vx;
      s.y += s.vy;
      s.life -= s.decay;

      if (s.life <= 0) continue;

      const tailX = s.x - Math.cos(Math.atan2(s.vy, s.vx)) * s.len * s.life;
      const tailY = s.y - Math.sin(Math.atan2(s.vy, s.vx)) * s.len * s.life;

      const grd = ctxSh.createLinearGradient(tailX, tailY, s.x, s.y);
      grd.addColorStop(0, `rgba(255,255,255,0)`);
      grd.addColorStop(0.6, `rgba(200,220,255,${s.life * 0.4})`);
      grd.addColorStop(1, `rgba(255,255,255,${s.life * 0.95})`);

      ctxSh.beginPath();
      ctxSh.moveTo(tailX, tailY);
      ctxSh.lineTo(s.x, s.y);
      ctxSh.strokeStyle = grd;
      ctxSh.lineWidth = 1.5 * s.life;
      ctxSh.lineCap = 'round';
      ctxSh.stroke();

      // Head glow
      ctxSh.beginPath();
      ctxSh.arc(s.x, s.y, 2 * s.life, 0, Math.PI * 2);
      ctxSh.fillStyle = `rgba(220,235,255,${s.life * 0.8})`;
      ctxSh.fill();
    }
  }

  // ── Main loop ─────────────────────────────
  let lastT = 0;
  function loop(t) {
    // Smooth parallax
    tx += (mx - tx) * 0.04;
    ty += (my - ty) * 0.04;

    drawSmall(t);
    drawMid(t);
    drawLarge(t);
    drawShooters();

    requestAnimationFrame(loop);
  }

  // ── Parallax input ────────────────────────
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener('touchmove', e => {
    const touch = e.touches[0];
    mx = (touch.clientX / window.innerWidth - 0.5) * 2;
    my = (touch.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // ── Init ──────────────────────────────────
  resize();
  requestAnimationFrame(loop);
  window.addEventListener('resize', resize);

  // ── Fade out on sunrise ───────────────────
  window._fadeStars = function () {
    [cvSmall, cvMid, cvLarge, cvShooting, document.getElementById('name-constellation')].forEach(c => c && c.classList.add('fade-out'));
  };

})();

// ============================================
// ESHAAN NAME CONSTELLATION
// ============================================
(function initNameConstellation() {
  const canvas = document.getElementById('name-constellation');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let points = [];
  let lines = [];

  // Hand-tuned coordinates for a natural "shattered" star look
  const letters = [
    // E
    { p: [[4, 28], [14, 30], [5, 48], [12, 52], [6, 72], [16, 70]], l: [[0, 1], [0, 2], [2, 3], [2, 4], [4, 5]] },
    // S
    { p: [[33, 28], [26, 32], [26, 45], [34, 55], [34, 68], [27, 72]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
    // H
    { p: [[42, 32], [41, 70], [52, 28], [53, 68], [42, 50], [53, 48]], l: [[0, 1], [2, 3], [4, 5]] },
    // A
    { p: [[66, 26], [61, 72], [72, 70], [63, 54], [69, 52]], l: [[0, 1], [0, 2], [3, 4]] },
    // A
    { p: [[82, 28], [77, 72], [88, 68], [79, 53], [85, 50]], l: [[0, 1], [0, 2], [3, 4]] },
    // N
    { p: [[94, 32], [93, 70], [105, 28], [106, 68]], l: [[0, 1], [1, 2], [2, 3]] }
  ];

  let mx = 0, my = 0;
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    buildConstellation();
  }

  function buildConstellation() {
    points = [];
    lines = [];
    const W = canvas.width, H = canvas.height;
    const isMobile = W < 768;
    const scale = isMobile ? Math.min(W / 140, H / 180) : Math.min(W / 180, H / 150);
    const startX = (W - (110 * scale)) / 2;
    const startY = (H - (100 * scale)) / 2;

    letters.forEach(letter => {
      const letterPoints = letter.p.map(p => {
        const jitterX = (Math.random() - 0.5) * 6;
        const jitterY = (Math.random() - 0.5) * 6;
        return {
          baseX: startX + p[0] * scale + jitterX,
          baseY: startY + p[1] * scale + jitterY,
          x: 0, y: 0,
          r: 0.8 + Math.random() * 0.9,
          phase: Math.random() * Math.PI * 2,
          speed: 0.0008 + Math.random() * 0.0012,
          parallax: 0.01 + Math.random() * 0.015
        };
      });
      const offset = points.length;
      points.push(...letterPoints);
      letter.l.forEach(l => lines.push([offset + l[0], offset + l[1]]));
    });
  }

  function animate(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    points.forEach(p => {
      p.x = p.baseX + mx * p.parallax * 60;
      p.y = p.baseY + my * p.parallax * 60;
    });

    // Draw lines (dotted for "implied" feel)
    ctx.beginPath();
    ctx.setLineDash([1, 4]);
    ctx.strokeStyle = 'rgba(200, 216, 255, 0.15)';
    ctx.lineWidth = 0.8;
    lines.forEach(([i, j]) => {
      ctx.moveTo(points[i].x, points[i].y);
      ctx.lineTo(points[j].x, points[j].y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw stars
    points.forEach(p => {
      const alpha = 0.25 + 0.45 * Math.sin(t * p.speed + p.phase);
      const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 8);
      grd.addColorStop(0, `rgba(180, 200, 255, ${alpha * 0.3})`);
      grd.addColorStop(1, 'rgba(180, 200, 255, 0)');
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 8, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha + 0.2})`;
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(animate);
})();

// ============================================
// SCROLL TO CONSTELLATION
// ============================================

function scrollToConstellation() {
  document.getElementById('constellation').scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// STAR INTERACTIONS
// ============================================
const openedStars = new Set();
let sunriseTriggered = false;

// Photos for the satellites (using existing gallery images)
const satellitePhotos = [
  'assets/photos/photo1.jpeg', 'assets/photos/photo2.jpeg', 'assets/photos/photo3.jpeg',
  'assets/photos/photo4.jpeg', 'assets/photos/photo5.jpeg', 'assets/photos/photo.6.jpeg'
];

function openStar(n, event) {
  const starEl = document.querySelector(`.star[data-i="${n}"]`);
  if (starEl.classList.contains('orbiting')) return; // Already orbiting

  starEl.classList.remove('pulse');
  void starEl.offsetWidth;
  starEl.classList.add('pulse');
  starEl.classList.add('opened');
  starEl.classList.add('satellite');

  openedStars.add(n);
  document.querySelector(`.progress-dot[data-dot="${n}"]`).classList.add('opened');

  // 1. Highlight connected lines (Drawing effect)
  const allLines = document.querySelectorAll('.constellation-svg line');
  allLines.forEach(line => {
    const stars = line.getAttribute('data-stars')?.split(',');
    if (stars && stars.includes(n.toString())) {
      line.classList.add('active');
    }
  });

  const rect = starEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  createSparkles(cx, cy);

  // Set the photo background
  const starCore = starEl.querySelector('.star-core');
  starCore.style.backgroundImage = `url('${satellitePhotos[n - 1]}')`;

  // Start orbiting after a tiny delay for the sparkle to soak in
  setTimeout(() => {
    // Unique orbit params for each star (staggered ring)
    const radius = 100 + (n % 3) * 20; // Variations in ring distance
    const speed = 15 + Math.random() * 10; // Seconds to complete orbit

    starEl.style.setProperty('--radius', `${radius}px`);
    starEl.style.setProperty('--speed', `${speed}s`);
    starEl.classList.add('orbiting');
  }, 400);

  // Trigger visual sunrise when all stars are open/orbiting
  if (openedStars.size === 6 && !sunriseTriggered) {
    sunriseTriggered = true;
    setTimeout(mergeAndCelebrate, 2000);
  }
}

function mergeAndCelebrate() {
  const stars = document.querySelectorAll('.star');
  const flash = document.getElementById('flash-overlay');
  const card = document.getElementById('celebration-card');

  // 1. Merge all stars to center
  stars.forEach(s => s.classList.add('merging'));

  setTimeout(() => {
    // 2. Flash and Intense Meteor Shower
    flash.classList.add('active');
    triggerIntenseMeteorShower();

    // 3. Reveal Celebration Card
    setTimeout(() => {
      card.classList.add('visible');
      // Also trigger the visual sunrise background, but keep stars visible
      triggerSunrise(true);
    }, 400);

    // Clean up flash class
    setTimeout(() => flash.classList.remove('active'), 1500);
  }, 1100);
}

function triggerIntenseMeteorShower() {
  if (typeof window._spawnShooter !== 'function') return;

  // Rapid fire burst
  let count = 0;
  const burstInterval = setInterval(() => {
    for (let i = 0; i < 4; i++) {
      window._spawnShooter();
    }
    count++;
    if (count > 12) clearInterval(burstInterval);
  }, 100);
}

// ============================================
// SPARKLE BURST EFFECT
// ============================================

function createSparkles(x, y) {
  const container = document.getElementById('sparkleContainer');
  const colors = ['#f0c97a', '#e8a0a0', '#c8d8ff', '#ffffff'];
  const count = 18;

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.style.cssText = `
      position: absolute;
      border-radius: 50%;
      pointer-events: none;
      left: ${x}px;
      top: ${y}px;
      width: ${2 + Math.random() * 3}px;
      height: ${2 + Math.random() * 3}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
    `;

    const angle = (i / count) * Math.PI * 2;
    const dist = 35 + Math.random() * 50;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;

    particle.animate([
      { transform: `translate(-50%, -50%) translate(0, 0)`, opacity: 1 },
      { transform: `translate(-50%, -50%) translate(${tx}px, ${ty}px)`, opacity: 0 }
    ], {
      duration: 620,
      delay: i * 14,
      easing: 'ease-out',
      fill: 'forwards'
    });

    container.appendChild(particle);
    setTimeout(() => particle.remove(), 800 + i * 14);
  }
}

// ============================================
// SUNRISE TRANSITION (all 6 stars opened)
// ============================================
function triggerSunrise(skipFade = false) {
  document.body.classList.add('sunrise');
  if (!skipFade && window._fadeStars) window._fadeStars();

  if (!skipFade) {
    document.getElementById('nebula-layer').style.transition = 'opacity 3.5s ease';
    document.getElementById('nebula-layer').style.opacity = '0';
  }

  document.getElementById('constellationSvg').classList.add('all-glow');
}

// ============================================
// FINALE REVEAL
// ============================================
function revealFinale() {
  document.getElementById('finaleQuote').classList.add('visible');
  document.getElementById('finaleBtn').classList.add('visible');
}

function handleFinale() {
  const btn = document.getElementById('finaleBtn');
  const heart = document.getElementById('heartBurst');
  const reply = document.getElementById('finaleReply');

  btn.style.display = 'none';
  heart.style.display = 'block';

  setTimeout(() => {
    reply.style.display = 'block';
    reply.animate(
      [
        { opacity: 0, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 1400, delay: 200, fill: 'forwards', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, 500);
}

// ============================================
// TIMELINE SCROLL ANIMATIONS
// ============================================
const timelineItems = document.querySelectorAll('.timeline-item');

const timelineObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      timelineObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

timelineItems.forEach((item) => timelineObserver.observe(item));

// ============================================
// DAILY PROGRESSION GENERATOR (1-180 Days)
// ============================================
(function initDailyTimeline() {
  const track = document.querySelector('.timeline-track');
  const items = document.querySelectorAll('.timeline-item');
  if (!track || items.length === 0) return;

  const dayObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        dayObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5, rootMargin: '0px 0px -50px 0px' });

  let currentDay = 1;

  items.forEach((item, index) => {
    const fragment = document.createDocumentFragment();
    const milestoneDay = (index + 1) * 30;

    // Create days leading up to this milestone
    // For Month 1: 1-29, then Month 1 (30)
    // For Month 2: 31-59, then Month 2 (60)...
    while (currentDay < milestoneDay) {
      const bubble = document.createElement('div');
      bubble.className = 'day-bubble';
      bubble.setAttribute('data-day', currentDay);
      bubble.textContent = currentDay; // Embed the number

      // Position bubble between previous item (or start) and current item
      // We'll use JS to calculate a staggered vertical position 
      // based on the gap between items.
      const spacing = 600 / 30; // approx pixels per day
      const topOffset = (currentDay % 30) * spacing;

      bubble.style.top = `calc(${item.offsetTop}px - ${600 - topOffset}px)`;

      fragment.appendChild(bubble);
      dayObserver.observe(bubble);
      currentDay++;
    }

    track.appendChild(fragment);

    // Skip the milestone day itself (it's the large dot)
    currentDay = milestoneDay + 1;
  });
})();

// ============================================
// FINALE SCROLL REVEAL
// ============================================
const finaleObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      revealFinale();
      finaleObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

finaleObserver.observe(document.getElementById('finale'));

// ============================================
// MUSIC SYSTEM
// ============================================
const audio = document.getElementById('bg-audio');
const musicBtn = document.getElementById('music-toggle');
let isPlaying = false;

function toggleMusic() {
  if (isPlaying) {
    pauseMusic();
  } else {
    playMusic();
  }
}

musicBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleMusic();
});

function playMusic() {
  audio.play().then(() => {
    isPlaying = true;
    musicBtn.textContent = '♬';
    musicBtn.style.color = 'var(--gold)';
    musicBtn.classList.add('playing');
    document.getElementById('music-hint')?.classList.add('hidden');
  }).catch(err => {
    console.log("Audio play blocked by browser. Music will start on first interaction.");
  });
}

function pauseMusic() {
  audio.pause();
  isPlaying = false;
  musicBtn.textContent = '♪';
  musicBtn.style.color = '';
  musicBtn.classList.remove('playing');
}

// Autoplay logic: Try to play on load, fallback to first interaction
window.addEventListener('load', () => {
  playMusic();
});

// Many browsers block autoplay unless user interacts. 
// Starting music on any click/touch/scroll as a fallback.
const startOnInteraction = () => {
  if (!isPlaying) {
    playMusic();
  }
  // Remove listeners once it starts
  ['click', 'touchstart', 'scroll', 'keydown'].forEach(evt =>
    document.removeEventListener(evt, startOnInteraction)
  );
};

['click', 'touchstart', 'scroll', 'keydown'].forEach(evt =>
  document.addEventListener(evt, startOnInteraction, { once: true })
);


// ============================================
// KEYBOARD SUPPORT FOR STARS
// ============================================
document.querySelectorAll('.star').forEach((star) => {
  star.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      star.click();
    }
  });
});

// ============================================
// PHOTO GALLERY — horizontal infinite scroll
// ============================================
(function initGallery() {
  const strip = document.getElementById('galleryStrip');
  if (!strip) return;

  const cards = strip.querySelectorAll('.gallery-card');
  const totalCards = cards.length; // includes duplicates
  const half = totalCards / 2; // original set count
  let offset = 0;
  let paused = false;
  let speed = 0.5; // px per frame

  // Calculate single-set width (first `half` cards)
  function getSingleSetWidth() {
    let w = 0;
    for (let i = 0; i < half; i++) {
      const rect = cards[i].getBoundingClientRect();
      const style = getComputedStyle(strip);
      const gap = parseFloat(style.gap) || 20;
      w += cards[i].offsetWidth + gap;
    }
    return w;
  }

  function tick() {
    if (!paused) {
      offset += speed;
      const setWidth = getSingleSetWidth();
      // Seamless loop: when we've scrolled one full set, reset
      if (offset >= setWidth) {
        offset -= setWidth;
      }
      strip.style.transform = `translateX(-${offset}px)`;
    }
    requestAnimationFrame(tick);
  }

  // Pause on hover / touch
  strip.addEventListener('mouseenter', () => paused = true);
  strip.addEventListener('mouseleave', () => paused = false);
  strip.addEventListener('touchstart', () => paused = true, { passive: true });
  strip.addEventListener('touchend', () => {
    setTimeout(() => paused = false, 1200);
  }, { passive: true });

  requestAnimationFrame(tick);
})();

// -- Magnetic Stars Interaction ----------------
const constellationWrap = document.getElementById('constellationWrap');
const magneticStars = document.querySelectorAll('.star');

if (constellationWrap) {
  constellationWrap.addEventListener('mousemove', (e) => {
    const rect = constellationWrap.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    magneticStars.forEach(star => {
      // Don't drift if it's already orbiting or merged
      if (star.classList.contains('orbiting') || star.classList.contains('merging')) {
        star.style.transform = '';
        return;
      }

      const starRect = star.getBoundingClientRect();
      const starX = starRect.left - rect.left + starRect.width / 2;
      const starY = starRect.top - rect.top + starRect.height / 2;

      const dx = mouseX - starX;
      const dy = mouseY - starY;
      const distance = Math.hypot(dx, dy);

      if (distance < 150) {
        const strength = 0.15; // Drift intensity
        const moveX = dx * strength;
        const moveY = dy * strength;
        star.querySelector('.star-core').style.transform = `translate(${moveX}px, ${moveY}px)`;
      } else {
        star.querySelector('.star-core').style.transform = '';
      }
    });
  });

  constellationWrap.addEventListener('mouseleave', () => {
    magneticStars.forEach(star => {
      star.querySelector('.star-core').style.transform = '';
    });
  });
}

// ============================================
// CASINO EFFECT (Slotted numbers)
// ============================================
(function initCasinoEffect() {
  const el = document.querySelector('.rolling-number');
  if (!el) return;

  const target = parseInt(el.getAttribute('data-target')) || 6;
  let current = 0;
  const duration = 2000; // 2 seconds
  const start = performance.now();

  function update(now) {
    const progress = Math.min((now - start) / duration, 1);

    // Ease out expo for that "settling" feel
    const easeProgress = 1 - Math.pow(2, -10 * progress);

    // During the spin, show random numbers
    if (progress < 1) {
      el.textContent = Math.floor(Math.random() * 10);
      requestAnimationFrame(update);
    } else {
      el.textContent = target;
      el.style.color = 'var(--gold)';
      el.style.textShadow = '0 0 20px rgba(240, 201, 122, 0.6)';
    }
  }

  // Delay starting until the initial fade-in is mostly done
  setTimeout(() => {
    requestAnimationFrame(update);
  }, 1000);
})();

// ============================================
// DOODLE PAD SYSTEM
// ============================================
(function initDoodlePad() {
  const canvas = document.getElementById('doodle-canvas');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('doodle-overlay');
  const toggleBtn = document.getElementById('doodle-toggle');
  const closeBtn = document.getElementById('doodle-close');
  const colorSwatches = document.querySelectorAll('.color-swatch');
  const eraserBtn = document.getElementById('tool-eraser');
  const clearBtn = document.getElementById('tool-clear');
  const saveBtn = document.getElementById('tool-save');
  const galleryBtn = document.getElementById('tool-gallery');
  const galleryView = document.getElementById('doodle-gallery-view');
  const galleryBackBtn = document.getElementById('gallery-back');
  const galleryGrid = document.getElementById('gallery-grid');

  let drawing = false;
  let currentColor = '#ffffff';
  let isEraser = false;
  let lastX = 0;
  let lastY = 0;

  function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = currentColor;
  }

  // Toggle Overlay
  toggleBtn.addEventListener('click', () => {
    overlay.classList.add('active');
    resizeCanvas();
    document.body.style.overflow = 'hidden';
  });

  closeBtn.addEventListener('click', () => {
    overlay.classList.remove('active');
    galleryView.classList.add('gallery-view-hidden');
    document.body.style.overflow = '';
  });

  // Gallery Switching
  galleryBtn.addEventListener('click', () => {
    loadDoodles();
    galleryView.classList.remove('gallery-view-hidden');
  });

  galleryBackBtn.addEventListener('click', () => {
    galleryView.classList.add('gallery-view-hidden');
  });

  // Drawing Logic
  function startDrawing(e) {
    if (!galleryView.classList.contains('gallery-view-hidden')) return;
    drawing = true;
    const pos = getMousePos(e);
    [lastX, lastY] = [pos.x, pos.y];
  }

  function draw(e) {
    if (!drawing) return;
    const pos = getMousePos(e);

    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(pos.x, pos.y);

    if (isEraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 20;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 3;
    }

    ctx.stroke();
    [lastX, lastY] = [pos.x, pos.y];
  }

  function stopDrawing() {
    drawing = false;
    ctx.beginPath();
  }

  function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  window.addEventListener('mouseup', stopDrawing);

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    startDrawing(e);
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    draw(e);
  }, { passive: false });
  canvas.addEventListener('touchend', stopDrawing);

  // Tools Logic
  colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      currentColor = swatch.dataset.color;
      isEraser = false;
      eraserBtn.classList.remove('active');
      colorSwatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
    });
  });

  eraserBtn.addEventListener('click', () => {
    isEraser = !isEraser;
    eraserBtn.classList.toggle('active');
    if (isEraser) {
      colorSwatches.forEach(s => s.classList.remove('active'));
    } else {
      const activeSwatch = Array.from(colorSwatches).find(s => s.dataset.color === currentColor);
      if (activeSwatch) activeSwatch.classList.add('active');
    }
  });

  clearBtn.addEventListener('click', () => {
    if (confirm('Clear your doodle?')) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  });

  // Save/Gallery Logic
  saveBtn.addEventListener('click', () => {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.fillStyle = '#020818';
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    tempCtx.drawImage(canvas, 0, 0);

    const dataUrl = tempCanvas.toDataURL('image/png');
    saveToLocal(dataUrl);
    alert('Doodle saved to gallery!');
  });

  function saveToLocal(dataUrl) {
    const doodles = JSON.parse(localStorage.getItem('my_doodles') || '[]');
    doodles.unshift({
      id: Date.now(),
      image: dataUrl
    });
    localStorage.setItem('my_doodles', JSON.stringify(doodles));
  }

  function loadDoodles() {
    const doodles = JSON.parse(localStorage.getItem('my_doodles') || '[]');
    galleryGrid.innerHTML = '';

    if (doodles.length === 0) {
      galleryGrid.innerHTML = '<p style="color: var(--text-muted); grid-column: 1/-1; text-align: center; padding: 40px;">No saved doodles yet. Go draw something!</p>';
      return;
    }

    doodles.forEach(d => {
      const item = document.createElement('div');
      item.className = 'gallery-item';
      item.innerHTML = `
        <img src="${d.image}" alt="Doodle">
        <div class="gallery-item-actions">
          <a href="${d.image}" download="doodle-${d.id}.png" class="download-doodle-btn">Download</a>
          <button class="delete-doodle-btn" data-id="${d.id}">Delete</button>
        </div>
      `;
      galleryGrid.appendChild(item);
    });

    // Delete functionality
    document.querySelectorAll('.delete-doodle-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        deleteDoodle(id);
      });
    });
  }

  function deleteDoodle(id) {
    if (!confirm('Delete this doodle?')) return;
    let doodles = JSON.parse(localStorage.getItem('my_doodles') || '[]');
    doodles = doodles.filter(d => d.id != id);
    localStorage.setItem('my_doodles', JSON.stringify(doodles));
    loadDoodles();
  }

  // Handle Resize
  window.addEventListener('resize', () => {
    if (overlay.classList.contains('active')) {
      const tempImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
      resizeCanvas();
      ctx.putImageData(tempImg, 0, 0);
    }
  });
})();

// ============================================
// FUN ZONE SYSTEM
// ============================================
(function initFunZone() {
  const overlay = document.getElementById('fun-zone-overlay');
  const toggleBtn = document.getElementById('fun-zone-toggle');
  const closeBtn = document.getElementById('fun-close');
  const canvas = document.getElementById('fun-canvas');
  const ctx = canvas.getContext('2d');
  const tabs = document.querySelectorAll('.fun-tab');
  const insts = document.querySelectorAll('.mode-inst');
  const clearBtn = document.getElementById('fun-clear');
  const scratchUnder = document.getElementById('scratch-image-under');

  let currentMode = 'scratch';
  let isDrawing = false;
  let animationId = null;

  // -- Mode State Variables --
  // Scratch-Off
  const scratchPhotos = ['assets/photos/photo1.jpeg', 'assets/photos/photo3.jpeg', 'assets/photos/photo.6.jpeg', 'assets/photos/photo.8.jpeg'];

  // Stardust & HeartPop sharing particles
  let particles = [];

  // HeartPop
  let hearts = [];

  // Constellation
  let stars = [];

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;
    initMode(currentMode);
  }

  function switchMode(mode) {
    currentMode = mode;
    tabs.forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
    insts.forEach(i => i.classList.toggle('hidden', i.id !== `${mode}-instructions`));

    // Cleanup old mode
    if (animationId) cancelAnimationFrame(animationId);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    scratchUnder.classList.add('hidden');
    particles = [];
    hearts = [];
    stars = [];
    lastPosX = 0;
    lastPosY = 0;

    initMode(mode);
  }

  function initMode(mode) {
    if (mode === 'scratch') {
      scratchUnder.classList.remove('hidden');
      const randomPhoto = scratchPhotos[Math.floor(Math.random() * scratchPhotos.length)];
      scratchUnder.style.backgroundImage = `url('${randomPhoto}')`;

      // Draw dust layer
      ctx.fillStyle = '#0a1024';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Add "dust" texture
      for (let i = 0; i < 1000; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1, 1);
      }
    } else {
      loop();
    }
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentMode === 'stardust' || currentMode === 'heartpop') {
      updateParticles();
    }

    if (currentMode === 'heartpop') {
      updateHeartPop();
    }

    if (currentMode === 'constellation') {
      drawStars();
    }

    animationId = requestAnimationFrame(loop);
  }

  // --- FEATURE 1: SCRATCH-OFF ---
  let lastPosX = 0;
  let lastPosY = 0;

  function scratch(e) {
    if (!isDrawing || currentMode !== 'scratch') return;
    const pos = getPos(e);

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 100; // Much larger brush
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    if (lastPosX === 0 && lastPosY === 0) {
      ctx.arc(pos.x, pos.y, 50, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(lastPosX, lastPosY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }

    [lastPosX, lastPosY] = [pos.x, pos.y];
  }

  // --- FEATURE 2 & 3: PARTICLE SYSTEM (Stardust & Heart Popups) ---
  function updateParticles() {
    particles = particles.filter(p => p.alpha > 0);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.015;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      ctx.fill();
    });
  }

  function createStardust(e) {
    if (currentMode !== 'stardust') return;
    const pos = getPos(e);
    for (let i = 0; i < 3; i++) {
      particles.push({
        x: pos.x, y: pos.y,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: Math.random() * 2 + 1,
        alpha: 1,
        color: Math.random() < 0.5 ? '240, 201, 122' : '200, 216, 255'
      });
    }
  }

  // --- FEATURE 3: HEART POP ---
  function updateHeartPop() {
    if (hearts.length < 15 && Math.random() < 0.05) {
      hearts.push({
        x: Math.random() * canvas.width,
        y: canvas.height + 50,
        size: 30 + Math.random() * 20,
        speed: 1.5 + Math.random() * 2.5,
        osc: Math.random() * 100,
        color: Math.random() < 0.5 ? '#e8a0a0' : '#ffc5c5'
      });
    }

    hearts = hearts.filter(h => h.y > -100);
    hearts.forEach(h => {
      h.y -= h.speed;
      const xOffset = Math.sin((h.y + h.osc) / 60) * 40;

      ctx.fillStyle = h.color;
      ctx.font = `${h.size}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText('❤️', h.x + xOffset, h.y);
    });
  }

  function checkPop(e) {
    if (currentMode !== 'heartpop') return;
    const pos = getPos(e);
    hearts = hearts.filter(h => {
      const xOffset = Math.sin((h.y + h.osc) / 60) * 40;
      const dist = Math.hypot(pos.x - (h.x + xOffset), pos.y - (h.y - h.size / 2));
      if (dist < h.size) {
        createExplosion(pos.x, pos.y);
        return false;
      }
      return true;
    });
  }

  function createExplosion(x, y) {
    for (let i = 0; i < 12; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        size: Math.random() * 4 + 1,
        alpha: 1,
        color: '232, 160, 160'
      });
    }
  }

  // --- FEATURE 4: CONSTELLATION ---
  function addStar(e) {
    if (currentMode !== 'constellation') return;
    const pos = getPos(e);
    stars.push(pos);
  }

  function drawStars() {
    if (stars.length === 0) return;

    ctx.strokeStyle = 'rgba(200, 216, 255, 0.4)';
    ctx.setLineDash([5, 8]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    stars.forEach((s, i) => {
      if (i === 0) ctx.moveTo(s.x, s.y);
      else ctx.lineTo(s.x, s.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    stars.forEach(s => {
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 10);
      g.addColorStop(0, 'white');
      g.addColorStop(0.5, 'rgba(200, 216, 255, 0.5)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 10, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // --- HELPERS ---
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  // --- EVENT LISTENERS ---
  toggleBtn.addEventListener('click', () => {
    overlay.classList.add('active');
    setTimeout(resize, 100);
    switchMode('scratch');
    document.body.style.overflow = 'hidden';
  });

  closeBtn.addEventListener('click', () => {
    overlay.classList.remove('active');
    if (animationId) cancelAnimationFrame(animationId);
    document.body.style.overflow = '';
  });

  tabs.forEach(t => t.addEventListener('click', () => switchMode(t.dataset.mode)));

  canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    if (currentMode === 'constellation') addStar(e);
    if (currentMode === 'heartpop') checkPop(e);
    if (currentMode === 'scratch') scratch(e);
  });

  canvas.addEventListener('mousemove', (e) => {
    if (currentMode === 'scratch') scratch(e);
    if (currentMode === 'stardust') createStardust(e);
  });

  window.addEventListener('mouseup', () => {
    isDrawing = false;
    lastPosX = 0;
    lastPosY = 0;
  });

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isDrawing = true;
    if (currentMode === 'constellation') addStar(e);
    if (currentMode === 'heartpop') checkPop(e);
    if (currentMode === 'scratch') scratch(e);
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (currentMode === 'scratch') scratch(e);
    if (currentMode === 'stardust') createStardust(e);
  }, { passive: false });

  canvas.addEventListener('touchend', () => {
    isDrawing = false;
    lastPosX = 0;
    lastPosY = 0;
  });

  clearBtn.addEventListener('click', () => switchMode(currentMode));

  window.addEventListener('resize', resize);
})();

