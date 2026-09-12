/* ============================================================
   Jeevansh Bhatia — Portfolio JS
   Replicating prabindersinghhh theme
   ============================================================ */

'use strict';

/* ── 1. PARTICLE BACKGROUND ── */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [], mouse = { x: -999, y: -999 };
  const COUNT = window.innerWidth < 768 ? 60 : 120;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function Particle() {
    this.reset();
  }
  Particle.prototype.reset = function () {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.r = Math.random() * 1.5 + 0.3;
    this.alpha = Math.random() * 0.5 + 0.1;
  };
  Particle.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    const dx = this.x - mouse.x, dy = this.y - mouse.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 100) {
      this.x += dx / dist * 0.8;
      this.y += dy / dist * 0.8;
    }
    if (this.x < 0 || this.x > W) this.vx *= -1;
    if (this.y < 0 || this.y > H) this.vy *= -1;
  };

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.update();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(34,211,238,${p.alpha})`;
      ctx.fill();
      // connections
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(34,211,238,${0.06 * (1 - d / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  resize();
  for (let i = 0; i < COUNT; i++) particles.push(new Particle());
  draw();

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
})();

/* ── 2. TYPEWRITER ── */
(function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;
  const words = ['AI Engineer', 'RAG Systems', 'Agentic Pipelines', 'LangGraph & LangChain', 'Cybersecurity AI'];
  let wi = 0, ci = 0, deleting = false;
  const SPEED = 80, DELETE = 45, PAUSE = 2000;

  function tick() {
    const word = words[wi];
    if (!deleting) {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) { deleting = true; setTimeout(tick, PAUSE); return; }
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) { deleting = false; wi = (wi + 1) % words.length; }
    }
    setTimeout(tick, deleting ? DELETE : SPEED);
  }
  tick();
})();

/* ── 3. TECH ORBIT CANVAS ── */
(function initTechOrbit() {
  const canvas = document.getElementById('techOrbitCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const tooltip = document.getElementById('techTooltip');

  const TECHS = [
    // Languages (cyan)
    { label: 'Python',    color: '#22d3ee', category: 0 },
    { label: 'C++',       color: '#22d3ee', category: 0 },
    { label: 'Kotlin',    color: '#22d3ee', category: 0 },
    { label: 'Bash',      color: '#22d3ee', category: 0 },
    // ML (indigo)
    { label: 'NumPy',       color: '#818cf8', category: 1 },
    { label: 'Pandas',      color: '#818cf8', category: 1 },
    { label: 'Matplotlib',  color: '#818cf8', category: 1 },
    { label: 'Scikit-learn',color: '#818cf8', category: 1 },
    // AI/LLM (emerald)
    { label: 'LangGraph',   color: '#34d399', category: 2 },
    { label: 'LangChain',   color: '#34d399', category: 2 },
    { label: 'RAG',         color: '#34d399', category: 2 },
    { label: 'HuggingFace', color: '#34d399', category: 2 },
    // Infra (orange)
    { label: 'MongoDB',     color: '#f97316', category: 3 },
    { label: 'ChromaDB',    color: '#f97316', category: 3 },
    { label: 'OpenRouter',  color: '#f97316', category: 3 },
    { label: 'Linux',       color: '#f97316', category: 3 },
  ];

  let W, H, nodes = [];
  let rotX = 0, rotY = 0, isDragging = false, lastMouse = null;
  let mouseCanvas = { x: -999, y: -999 };
  let hoveredNode = null;

  const RADII = [110, 170, 220, 260];

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = canvas.width = rect.width;
    H = canvas.height = rect.height;
    initNodes();
  }

  function initNodes() {
    nodes = TECHS.map((t, i) => {
      const cat = t.category;
      const countInCat = TECHS.filter(x => x.category === cat).length;
      const idxInCat = TECHS.filter(x => x.category === cat).indexOf(t);
      const phi = (idxInCat / countInCat) * Math.PI * 2;
      const theta = (cat / 4) * Math.PI - Math.PI / 4;
      const r = RADII[cat];
      return {
        ...t,
        phi,
        theta,
        r,
        baseScale: 1,
        scale: 1,
        glow: 0,
      };
    });
  }

  function project(phi, theta, r) {
    // Rotate around Y then X
    const x0 = r * Math.sin(theta) * Math.cos(phi);
    const y0 = r * Math.cos(theta);
    const z0 = r * Math.sin(theta) * Math.sin(phi);

    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    const y1 = y0 * cosX - z0 * sinX;
    const z1 = y0 * sinX + z0 * cosX;

    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const x2 = x0 * cosY + z1 * sinY;
    const z2 = -x0 * sinY + z1 * cosY;

    const perspective = 600 / (600 + z2);
    return {
      sx: W / 2 + x2 * perspective,
      sy: H / 2 + y1 * perspective,
      z: z2,
      scale: perspective,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw orbit ellipses (faint)
    RADII.forEach((r, i) => {
      ctx.beginPath();
      const colors = ['#22d3ee','#818cf8','#34d399','#f97316'];
      ctx.ellipse(W / 2, H / 2, r * 0.9, r * 0.38, rotY * 0.3, 0, Math.PI * 2);
      ctx.strokeStyle = colors[i] + '18';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Sort by Z
    const projected = nodes.map((n, idx) => {
      const p = project(n.phi + rotY * 0.2, n.theta, n.r);
      return { ...n, ...p, idx };
    }).sort((a, b) => a.z - b.z);

    let newHovered = null;

    projected.forEach(n => {
      const size = 28 * n.scale * (0.6 + 0.4 * n.scale);
      const dx = mouseCanvas.x - n.sx, dy = mouseCanvas.y - n.sy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < size + 10) {
        newHovered = n;
        n.glow = Math.min(n.glow + 0.15, 1);
        n.scale = Math.min(n.scale + 0.05, 1.35);
      } else {
        n.glow = Math.max(n.glow - 0.05, 0);
        n.scale = Math.max(n.scale - 0.02, 1);
      }

      const alpha = 0.55 + 0.45 * n.scale;

      // Glow halo
      if (n.glow > 0) {
        const grad = ctx.createRadialGradient(n.sx, n.sy, size * 0.5, n.sx, n.sy, size * 2.5);
        grad.addColorStop(0, n.color + Math.round(n.glow * 60).toString(16).padStart(2,'0'));
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(n.sx - size * 2.5, n.sy - size * 2.5, size * 5, size * 5);
      }

      // Polyhedra (hexagon node)
      ctx.save();
      ctx.translate(n.sx, n.sy);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const angle = (k / 6) * Math.PI * 2 - Math.PI / 6;
        const px = Math.cos(angle) * size;
        const py = Math.sin(angle) * size;
        k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(3,7,18,${0.9 * alpha})`;
      ctx.fill();
      ctx.strokeStyle = n.color + Math.round(alpha * 200).toString(16).padStart(2,'0');
      ctx.lineWidth = 1.2 + n.glow * 1.2;
      ctx.stroke();

      // Label
      ctx.fillStyle = n.color + 'ee';
      ctx.font = `${Math.round(9 + n.glow * 3)}px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.label.length > 9 ? n.label.slice(0, 8) + '…' : n.label, 0, 0);
      ctx.restore();
    });

    // Tooltip
    if (newHovered) {
      tooltip.style.opacity = '1';
      tooltip.style.left = (newHovered.sx + 20) + 'px';
      tooltip.style.top = (newHovered.sy - 14) + 'px';
      tooltip.textContent = newHovered.label;
    } else {
      tooltip.style.opacity = '0';
    }

    hoveredNode = newHovered;

    // Auto-rotate (slow)
    if (!isDragging) {
      rotY += 0.004;
    }
    nodes.forEach((n, i) => {
      n.phi += 0.003 * (n.category % 2 === 0 ? 1 : -1);
    });

    requestAnimationFrame(draw);
  }

  // Drag interaction
  canvas.addEventListener('mousedown', e => { isDragging = true; lastMouse = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseCanvas.x = e.clientX - rect.left;
    mouseCanvas.y = e.clientY - rect.top;
    if (isDragging && lastMouse) {
      rotY += (e.clientX - lastMouse.x) * 0.008;
      rotX += (e.clientY - lastMouse.y) * 0.008;
      lastMouse = { x: e.clientX, y: e.clientY };
    }
  });
  window.addEventListener('mouseup', () => { isDragging = false; });

  // Touch
  canvas.addEventListener('touchstart', e => { isDragging = true; lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    if (isDragging && lastMouse) {
      rotY += (e.touches[0].clientX - lastMouse.x) * 0.008;
      rotX += (e.touches[0].clientY - lastMouse.y) * 0.008;
      lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, { passive: true });
  canvas.addEventListener('touchend', () => { isDragging = false; });

  resize();
  window.addEventListener('resize', resize);
  draw();
})();

/* ── 4. PROJECT CARD TILT ── */
(function initTilt() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotX = (y - 0.5) * -10;
      const rotY = (x - 0.5) * 10;
      card.style.transform = `translateY(-6px) perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ── 5. ANIMATED COUNTERS ── */
(function initCounters() {
  function animateCount(el, target, duration = 1800) {
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const pct = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - pct, 3);
      el.textContent = Math.round(eased * target);
      if (pct < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const allCounters = document.querySelectorAll('[data-count], .counter[data-count]');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        if (!isNaN(target)) animateCount(el, target);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  allCounters.forEach(el => obs.observe(el));
})();

/* ── 6. SCROLL REVEAL ── */
(function initReveal() {
  const targets = document.querySelectorAll('.glass-card, .section-tag, .section-title, .section-sub, .about-bio, .skills-cloud, .hack-events, .hack-stats-row, .github-content, .contact-card');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => { el.classList.add('reveal'); obs.observe(el); });
})();

/* ── 7. NAVBAR SCROLL EFFECT ── */
(function initNavbar() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.style.borderBottomColor = 'rgba(255,255,255,0.08)';
    } else {
      nav.style.borderBottomColor = 'rgba(255,255,255,0.055)';
    }
  });
})();

/* ── 8. MOBILE HAMBURGER ── */
(function initHamburger() {
  const btn = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  if (!btn || !mobileNav) return;

  btn.addEventListener('click', () => {
    btn.classList.toggle('open');
    mobileNav.classList.toggle('open');
  });

  mobileNav.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      btn.classList.remove('open');
      mobileNav.classList.remove('open');
    });
  });
})();

/* ── 9. ACTIVE NAV LINK ── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id], footer[id]');
  const links = document.querySelectorAll('.nav-link');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(l => {
          l.style.color = l.getAttribute('href') === `#${id}` ? '#22d3ee' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => obs.observe(s));
})();

/* ── 10. GITHUB FULL API SYNC ── */
(function initGitHubSync() {
  const GH_USER = 'jeevanshbhatia650-rgb';
  const CACHE_TTL = 10 * 60 * 1000;
  const LANG_COLORS = {
    Python: '#3572A5', 'C++': '#f34b7d', JavaScript: '#f1e05a',
    Kotlin: '#A97BFF', Shell: '#89e051', 'Jupyter Notebook': '#DA5B0B',
    HTML: '#e34c26', CSS: '#563d7c', TypeScript: '#2b7489',
    C: '#555555', Java: '#b07219', Go: '#00ADD8',
  };

  function ghFetch(path, cacheKey) {
    try {
      const raw = sessionStorage.getItem(cacheKey);
      if (raw) {
        const { data, ts } = JSON.parse(raw);
        if (Date.now() - ts < CACHE_TTL) return Promise.resolve(data);
      }
    } catch (_) {}
    return fetch(`https://api.github.com/${path}`, {
      headers: { 'Accept': 'application/vnd.github.v3+json' }
    }).then(r => {
      if (!r.ok) throw new Error(`GitHub ${r.status}`);
      return r.json();
    }).then(data => {
      try { sessionStorage.setItem(cacheKey, JSON.stringify({ data, ts: Date.now() })); } catch (_) {}
      return data;
    });
  }

  /* ── 10a. Profile Card ── */
  function loadProfile() {
    ghFetch(`users/${GH_USER}`, 'jb_gh_profile').then(u => {
      const avatar = document.getElementById('ghAvatar');
      if (avatar) { avatar.src = u.avatar_url; avatar.style.display = 'block'; }
      const name = document.getElementById('ghName');
      if (name) name.textContent = u.login;
      const bio = document.getElementById('ghBio');
      if (bio) bio.textContent = u.bio || 'AI Engineer · RAG & Agentic Pipelines';
      const repos = document.getElementById('ghRepos');
      if (repos) animateNum(repos, u.public_repos);
      const followers = document.getElementById('ghFollowers');
      if (followers) animateNum(followers, u.followers);
      const following = document.getElementById('ghFollowing');
      if (following) animateNum(following, u.following);
    }).catch(() => {});
  }

  /* ── 10b. Stars count (sum across all repos) ── */
  function loadStars(repos) {
    const total = repos.reduce((s, r) => s + r.stargazers_count, 0);
    const el = document.getElementById('ghStars');
    if (el) animateNum(el, total);
  }

  /* ── 10c. Top Languages ── */
  function loadLanguages(repos) {
    const barsEl = document.getElementById('ghLangsBars');
    const stripEl = document.getElementById('ghLangsStrip');
    const subEl = document.getElementById('ghLangsSub');
    if (!barsEl) return;

    // Aggregate bytes per language across all repos
    const langMap = {};
    let promises = repos.map(r =>
      r.languages_url
        ? ghFetch(`repos/${GH_USER}/${r.name}/languages`, `jb_gh_lang_${r.name}`)
            .then(langs => {
              Object.entries(langs).forEach(([l, b]) => {
                langMap[l] = (langMap[l] || 0) + b;
              });
            }).catch(() => {})
        : Promise.resolve()
    );

    Promise.allSettled(promises).then(() => {
      const total = Object.values(langMap).reduce((a, b) => a + b, 0);
      if (!total) { barsEl.innerHTML = '<div style="color:var(--text-dim);font-size:12px">No public language data</div>'; return; }

      const sorted = Object.entries(langMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);

      const topTotal = sorted.reduce((s, [, b]) => s + b, 0);
      if (subEl) subEl.textContent = `${sorted.length} languages · ${repos.length} repos`;

      // Bars
      barsEl.innerHTML = sorted.map(([lang, bytes]) => {
        const pct = ((bytes / topTotal) * 100).toFixed(1);
        const color = LANG_COLORS[lang] || '#818cf8';
        return `
          <div class="gh-lang-row">
            <div class="gh-lang-meta">
              <span class="gh-lang-name">
                <span class="gh-lang-dot" style="background:${color}"></span>
                ${lang}
              </span>
              <span class="gh-lang-pct">${pct}%</span>
            </div>
            <div class="gh-lang-bar-track">
              <div class="gh-lang-bar-fill" style="background:${color}" data-width="${pct}%"></div>
            </div>
          </div>`;
      }).join('');

      // Animate bars in on scroll
      const obs = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
          barsEl.querySelectorAll('.gh-lang-bar-fill').forEach(el => {
            el.style.width = el.dataset.width;
          });
          obs.disconnect();
        }
      }, { threshold: 0.3 });
      obs.observe(barsEl);

      // Strip
      if (stripEl) {
        stripEl.innerHTML = sorted.map(([lang, bytes]) => {
          const flex = ((bytes / topTotal) * 100).toFixed(2);
          const color = LANG_COLORS[lang] || '#818cf8';
          return `<div class="gh-strip-seg" style="flex:${flex};background:${color}" title="${lang}"></div>`;
        }).join('');
      }
    });
  }

  /* ── 10d. Contribution Heatmap (from events API) ── */
  function loadCalendar() {
    const canvas = document.getElementById('ghCalendarCanvas');
    const streakEl = document.getElementById('ghStreak');
    if (!canvas) return;

    // Build a 52-week grid seeded from events (best we can do without auth)
    ghFetch(`users/${GH_USER}/events?per_page=100`, 'jb_gh_events').then(events => {
      // Count commits per day from events
      const commitsByDay = {};
      events.forEach(e => {
        if (e.type === 'PushEvent') {
          const day = e.created_at.slice(0, 10);
          commitsByDay[day] = (commitsByDay[day] || 0) + (e.payload.commits?.length || 1);
        }
      });

      drawCalendar(canvas, commitsByDay);
      updateStreak(streakEl, commitsByDay);
    }).catch(() => {
      // Draw empty calendar as fallback
      drawCalendar(canvas, {});
      if (streakEl) streakEl.textContent = 'Visit GitHub for full history';
    });
  }

  function drawCalendar(canvas, commitsByDay) {
    const CELL = 13, GAP = 3, WEEKS = 52, DAYS = 7;
    const W = WEEKS * (CELL + GAP) + 1;
    const H = DAYS * (CELL + GAP) + 20;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const COLORS = ['#0e1117', '#0d4429', '#006d32', '#26a641', '#39d353'];

    // Build date grid — last 52 weeks
    const today = new Date();
    // Start from Sunday 52 weeks ago
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - (52 * 7) + (6 - today.getDay()));

    for (let week = 0; week < WEEKS; week++) {
      for (let day = 0; day < DAYS; day++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + week * 7 + day);
        if (d > today) continue;

        const dateStr = d.toISOString().slice(0, 10);
        const count = commitsByDay[dateStr] || 0;
        let level = 0;
        if (count > 0) level = 1;
        if (count >= 3) level = 2;
        if (count >= 6) level = 3;
        if (count >= 10) level = 4;

        const x = week * (CELL + GAP);
        const y = day * (CELL + GAP) + 12;

        ctx.fillStyle = COLORS[level];
        roundRect(ctx, x, y, CELL, CELL, 2);

        // Border
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);
      }
    }

    // Month labels
    ctx.fillStyle = 'rgba(148,163,184,0.6)';
    ctx.font = '9px JetBrains Mono, monospace';
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    let lastMonth = -1;
    for (let week = 0; week < WEEKS; week++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + week * 7);
      const m = d.getMonth();
      if (m !== lastMonth) {
        ctx.fillText(months[m], week * (CELL + GAP), 9);
        lastMonth = m;
      }
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
  }

  function updateStreak(el, commitsByDay) {
    if (!el) return;
    const days = Object.keys(commitsByDay).sort().reverse();
    if (days.length === 0) { el.textContent = 'No recent activity found'; return; }
    const recentDays = days.filter(d => {
      const diff = (Date.now() - new Date(d).getTime()) / (1000 * 86400);
      return diff <= 30;
    });
    el.textContent = recentDays.length > 0
      ? `${recentDays.length} active days in last 30d · ${days.length} total event days`
      : `Last active: ${days[0]}`;
  }

  /* ── 10e. Repos Grid ── */
  function loadRepos() {
    const grid = document.getElementById('reposGrid');
    if (!grid) return;

    ghFetch(`users/${GH_USER}/repos?sort=updated&per_page=12`, 'jb_gh_repos').then(repos => {
      loadStars(repos);
      loadLanguages(repos);
      renderRepos(grid, repos);
    }).catch(() => {
      grid.innerHTML = `<div class="glass-card repo-placeholder" style="grid-column:1/-1">
        <div class="repo-loading" style="color:var(--text-dim)">
          Visit <a href="https://github.com/${GH_USER}" target="_blank" style="color:var(--cyan)">github.com/${GH_USER}</a> to see repositories.
        </div></div>`;
    });
  }

  function renderRepos(grid, repos) {
    grid.innerHTML = repos.slice(0, 6).map(r => {
      const color = LANG_COLORS[r.language] || '#818cf8';
      return `
        <a href="${r.html_url}" target="_blank" rel="noopener" class="glass-card repo-card" id="repo-${r.id}">
          <div class="repo-name">${r.name.replace(/-/g, '&#8209;')}</div>
          <div class="repo-desc">${r.description || 'No description yet.'}</div>
          <div class="repo-meta">
            ${r.language ? `<span class="repo-lang"><span class="repo-lang-dot" style="background:${color}"></span>${r.language}</span>` : ''}
            <span class="repo-stars">⭐ ${r.stargazers_count}</span>
            <span class="repo-stars" style="margin-left:auto">🍴 ${r.forks_count}</span>
          </div>
        </a>`;
    }).join('');
  }

  /* ── Numeric counter helper ── */
  function animateNum(el, target, duration = 1200) {
    if (!el) return;
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Run all
  loadProfile();
  loadCalendar();
  loadRepos();
})();

/* ── 11. BACK TO TOP ── */
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ── 12. SMOOTH ANCHOR SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      const offset = 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    }
  });
});

/* ── 13. N8N RECRUITER TRACKER ── */
(function initRecruiterTracker() {
  // ⬇️ Live n8n.cloud recruiter tracking webhook
  const WEBHOOK_URL = 'https://jeevan646.app.n8n.cloud/webhook/portfolio-visit';

  function sendEvent(eventType, extra) {
    fetch('https://ipapi.co/json/')
      .then(r => r.json())
      .then(geo => {
        const payload = Object.assign({
          event: eventType,
          timestamp: new Date().toISOString(),
          page: window.location.href,
          referrer: document.referrer || 'direct',
          user_agent: navigator.userAgent,
          screen: screen.width + 'x' + screen.height,
          language: navigator.language,
          ip: geo.ip,
          city: geo.city,
          region: geo.region,
          country: geo.country_name,
          org: geo.org,
          timezone: geo.timezone
        }, extra || {});

        fetch(WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          mode: 'no-cors'
        }).catch(function(){});
      }).catch(function(){});
  }

  // Page view on load
  window.addEventListener('load', function() { sendEvent('page_view'); });

  // Resume download
  document.querySelectorAll('[id*="resume"],[href*="resume"],[href*="Resume"]').forEach(function(el) {
    el.addEventListener('click', function() { sendEvent('resume_download'); });
  });

  // Email / contact click
  document.querySelectorAll('[href^="mailto"]').forEach(function(el) {
    el.addEventListener('click', function() { sendEvent('email_click'); });
  });

  // LinkedIn click
  document.querySelectorAll('[href*="linkedin"]').forEach(function(el) {
    el.addEventListener('click', function() { sendEvent('linkedin_click'); });
  });

  // Project deep-read (hovered > 3 seconds)
  document.querySelectorAll('.project-card').forEach(function(card) {
    var t = null;
    card.addEventListener('mouseenter', function() { t = Date.now(); });
    card.addEventListener('mouseleave', function() {
      if (t && Date.now() - t > 3000) sendEvent('project_deep_read', { project: card.id });
      t = null;
    });
  });
})();

