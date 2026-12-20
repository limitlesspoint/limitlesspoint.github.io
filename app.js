/* ============================================================
   Ayub Kharel: Imperishable Night (Fake Moon -> True Moon)
   Illusion Shatter, Five Hourai Jewels & Touhou Focus Mode
   ============================================================ */
(function () {
  var S = window.SITE;
  if (!S) return;

  try { localStorage.removeItem('decade'); localStorage.removeItem('ryokan-theme'); localStorage.removeItem('imperishable-moon'); } catch (e) {}

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOON_KEY = 'imperishable-true-moon';

  function isTrueMoon() {
    return root.getAttribute('data-moon') === 'true';
  }

  /* ---------- Shared Focus Time-Dilation State (Hold Shift or Click Yin-Yang) ---------- */
  var focusShift = false;
  var focusLocked = false;
  var focusStrength = 0; // Smoothly interpolated 0..1
  var timeScale = 1;     // Smoothly slows toward 0.22 in Focus Mode

  function isFocusActive() {
    return focusShift || focusLocked;
  }

  /* ---------- Pure Iconographic Glyphs for Research Directions ---------- */
  var ICONS = {
    posttraining:
      '<svg class="research-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8.5" opacity="0.34"/>' +
      '<path d="M12 3.5a8.5 8.5 0 0 1 0 17a5.4 8.5 0 0 0 0-17Z" fill="currentColor" stroke="none"/>' +
      '</svg>',
    pathologies:
      '<svg class="research-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8.5" opacity="0.42"/>' +
      '<path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" stroke="none"/>' +
      '<line x1="12" y1="1.5" x2="12" y2="22.5" opacity="0.42"/>' +
      '</svg>',
    theory:
      '<svg class="research-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8.5" fill="currentColor" opacity="0.18"/>' +
      '<circle cx="12" cy="12" r="8.5"/>' +
      '<rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" opacity="0.55"/>' +
      '</svg>'
  };

  /* ---------- Render Bio & Portrait ---------- */
  var bioEl = document.getElementById('bio-prose');
  if (bioEl) {
    bioEl.innerHTML = S.bio.map(function (p) { return '<p>' + p + '</p>'; }).join('');
  }

  var portraitImg = document.getElementById('portrait-img');
  if (portraitImg) {
    portraitImg.src = S.photo;
    portraitImg.alt = 'Portrait of ' + S.name;
  }

  /* ---------- Render Research ---------- */
  var resIntro = document.getElementById('research-intro');
  if (resIntro) resIntro.textContent = S.interestsIntro;

  var resList = document.getElementById('research-list');
  if (resList) {
    resList.innerHTML = S.interests.map(function (item) {
      return (
        '<article class="research-row">' +
        (ICONS[item.id] || '') +
        '<div>' +
        '<h3>' + S.esc(item.title) + '</h3>' +
        '<p>' + S.esc(item.blurb) + '</p>' +
        '</div>' +
        '</article>'
      );
    }).join('');
  }

  var collabEl = document.getElementById('research-collab');
  if (collabEl) {
    collabEl.innerHTML =
      S.esc(S.collab) +
      ' <a href="mailto:' + S.esc(S.email) + '">' + S.esc(S.email) + '</a>';
  }

  /* ---------- Render Papers ---------- */
  var papersList = document.getElementById('papers-list');
  if (papersList) {
    papersList.innerHTML = S.papers.map(function (p) {
      var absId = 'abs-' + S.esc(p.id);
      return (
        '<article class="paper-item">' +
        '<div class="paper-side">' +
        '<span class="paper-year">' + S.esc(p.year) + '</span>' +
        '<span class="paper-id">arXiv:' + S.esc(p.arxiv) + '</span>' +
        '</div>' +
        '<div class="paper-main">' +
        '<h3><a href="' + S.esc(p.url) + '" target="_blank" rel="noopener">' + S.esc(p.title) + '</a></h3>' +
        '<p class="paper-authors">' + S.authorsHTML(p, 'span') + '</p>' +
        '<div class="paper-actions">' +
        '<a class="action-link" href="' + S.esc(p.url) + '" target="_blank" rel="noopener">Read paper &#8599;</a>' +
        '<button type="button" class="action-btn" data-toggle-abs="' + absId + '" aria-expanded="false" aria-controls="' + absId + '">Abstract</button>' +
        '<button type="button" class="action-btn" data-copy-bib="' + S.esc(p.id) + '">Copy BibTeX</button>' +
        '</div>' +
        '<div id="' + absId + '" class="paper-abstract" hidden><p>' + S.esc(p.abstract) + '</p></div>' +
        '</div>' +
        '</article>'
      );
    }).join('');

    papersList.addEventListener('click', function (e) {
      var absBtn = e.target.closest('button[data-toggle-abs]');
      if (absBtn) {
        var panel = document.getElementById(absBtn.getAttribute('data-toggle-abs'));
        if (!panel) return;
        var open = absBtn.getAttribute('aria-expanded') === 'true';
        absBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
        absBtn.textContent = open ? 'Abstract' : 'Hide abstract';
        panel.hidden = open;
        return;
      }

      var bibBtn = e.target.closest('button[data-copy-bib]');
      if (bibBtn) {
        var id = bibBtn.getAttribute('data-copy-bib');
        var paper = S.papers.filter(function (x) { return x.id === id; })[0];
        if (!paper) return;
        copyText(S.bibtex(paper)).then(function () {
          bibBtn.classList.add('copied');
          bibBtn.textContent = 'Copied \u2713';
          clearTimeout(bibBtn._t);
          bibBtn._t = setTimeout(function () {
            bibBtn.classList.remove('copied');
            bibBtn.textContent = 'Copy BibTeX';
          }, 2200);
        });
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  /* ---------- Render News & Filters ---------- */
  var TAG_LABELS = {
    all: 'All',
    event: 'Events',
    talk: 'Talks',
    research: 'Research',
    milestone: 'Milestones'
  };

  var filterBar = document.getElementById('news-filters');
  var newsList = document.getElementById('news-list');

  if (filterBar && newsList) {
    var counts = { all: S.news.length };
    S.news.forEach(function (item) {
      S.tags(item).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    });

    var order = ['all', 'event', 'talk', 'research', 'milestone'].filter(function (k) { return counts[k]; });
    filterBar.innerHTML = order.map(function (k) {
      return (
        '<button type="button" class="filter-btn" data-filter="' + k + '" aria-pressed="' + (k === 'all' ? 'true' : 'false') + '">' +
        TAG_LABELS[k] + '</button>'
      );
    }).join('');

    newsList.innerHTML = S.news.map(function (item) {
      var tags = S.tags(item);
      return (
        '<li class="news-item" data-tags="' + tags.join(' ') + '">' +
        '<time class="news-date" datetime="' + S.esc(item.date) + '">' + S.esc(S.month(item.date, 'short')) + '</time>' +
        '<div class="news-text">' + item.html + '</div>' +
        '</li>'
      );
    }).join('');

    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-filter]');
      if (!btn) return;
      var active = btn.getAttribute('data-filter');
      filterBar.querySelectorAll('button[data-filter]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      newsList.querySelectorAll('.news-item').forEach(function (li) {
        var tags = (li.getAttribute('data-tags') || '').split(' ');
        li.hidden = active !== 'all' && tags.indexOf(active) === -1;
      });
    });
  }

  /* ---------- Sticky Header & Scrollspy ---------- */
  var header = document.getElementById('site-header');
  var hero = document.getElementById('top');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a, .phase-rail a'));
  var sectionIds = ['bio', 'research', 'papers', 'news'];
  var sections = sectionIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);

  function updateNav() {
    var doc = document.documentElement;
    var scrolled = hero ? hero.getBoundingClientRect().bottom <= 90 : window.scrollY > 80;
    if (header) header.classList.toggle('scrolled', scrolled);

    var activeId = '';
    if (scrolled) {
      var nearBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 40;
      if (nearBottom && sections.length) {
        activeId = sections[sections.length - 1].id;
      } else {
        for (var i = 0; i < sections.length; i++) {
          if (sections[i].getBoundingClientRect().top <= 230) {
            activeId = sections[i].id;
          }
        }
      }
    }
    navLinks.forEach(function (el) {
      el.classList.toggle('active', Boolean(activeId) && el.getAttribute('href') === '#' + activeId);
    });
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', updateNav, { passive: true });
  updateNav();

  /* ---------- Gentle Scroll Reveal ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var reveals = document.querySelectorAll('.reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -3% 0px', threshold: 0.01 });

    reveals.forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Ambient Nocturnal Starfield (#sky-canvas) ---------- */
  var skyCanvas = document.getElementById('sky-canvas');
  if (skyCanvas && !reduceMotion) {
    var sCtx = skyCanvas.getContext('2d');
    var sw = 0, sh = 0, sDpr = 1;
    var stars = [];
    var shooter = null;
    var skyClock = 0;
    var lastSky = performance.now();
    var nextShootAt = 7000;

    function resizeSky() {
      sDpr = Math.min(window.devicePixelRatio || 1, 2);
      sw = window.innerWidth;
      sh = window.innerHeight;
      skyCanvas.width = Math.floor(sw * sDpr);
      skyCanvas.height = Math.floor(sh * sDpr);
      sCtx.setTransform(sDpr, 0, 0, sDpr, 0, 0);

      var count = Math.min(104, Math.max(44, Math.floor((sw * sh) / 15500)));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * sw,
          y: Math.random() * sh,
          r: 0.45 + Math.random() * 0.98,
          baseA: 0.1 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2,
          speed: 0.0007 + Math.random() * 0.0015,
          depth: 0.04 + Math.random() * 0.1,
          warm: Math.random() < 0.24
        });
      }
    }

    function drawSky(now) {
      var dt = Math.min(40, now - lastSky);
      lastSky = now;
      skyClock += dt * timeScale;

      sCtx.clearRect(0, 0, sw, sh);
      var sy = window.scrollY;
      var revealed = isTrueMoon();
      var lumBoost = revealed ? 1.32 : 0.72;

      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var py = ((st.y - sy * st.depth) % sh + sh) % sh;
        var a = Math.min(0.85, st.baseA * lumBoost * (0.64 + 0.36 * Math.sin(skyClock * st.speed + st.phase)));
        sCtx.fillStyle = st.warm
          ? 'rgba(238, 214, 158, ' + a.toFixed(3) + ')'
          : 'rgba(222, 232, 250, ' + a.toFixed(3) + ')';
        sCtx.beginPath();
        sCtx.arc(st.x, py, st.r, 0, Math.PI * 2);
        sCtx.fill();
      }

      if (revealed && !shooter && skyClock > nextShootAt) {
        shooter = {
          x: sw * (0.1 + Math.random() * 0.45),
          y: sh * (0.06 + Math.random() * 0.24),
          vx: 4.8 + Math.random() * 2.2,
          vy: 1.5 + Math.random() * 1.0,
          life: 0,
          maxLife: 30
        };
      }
      if (shooter) {
        shooter.life += timeScale;
        shooter.x += shooter.vx * timeScale;
        shooter.y += shooter.vy * timeScale;
        var p = shooter.life / shooter.maxLife;
        var sa = Math.sin(Math.min(1, p) * Math.PI) * 0.42;
        var grad = sCtx.createLinearGradient(
          shooter.x, shooter.y,
          shooter.x - shooter.vx * 11, shooter.y - shooter.vy * 11
        );
        grad.addColorStop(0, 'rgba(244, 238, 218, ' + sa.toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(244, 238, 218, 0)');
        sCtx.strokeStyle = grad;
        sCtx.lineWidth = 1;
        sCtx.beginPath();
        sCtx.moveTo(shooter.x, shooter.y);
        sCtx.lineTo(shooter.x - shooter.vx * 11, shooter.y - shooter.vy * 11);
        sCtx.stroke();
        if (shooter.life >= shooter.maxLife) {
          shooter = null;
          nextShootAt = skyClock + 10000 + Math.random() * 12000;
        }
      }

      requestAnimationFrame(drawSky);
    }

    resizeSky();
    window.addEventListener('resize', resizeSky, { passive: true });
    requestAnimationFrame(drawSky);
  }

  /* ============================================================
     Touhou Focus Mode Overlay (#focus-canvas)
     Hold Shift anywhere (or click the Hakurei Yin-Yang Orb in the
     footer) to reveal the Touhou Focus Hitbox, two converging
     spinning Hakurei Yin-Yang Orbs, and subtle time dilation.
     ============================================================ */
  var fCanvas = document.getElementById('focus-canvas');
  var focusBtn = document.getElementById('focus-trigger');
  var ptrX = window.innerWidth * 0.5;
  var ptrY = window.innerHeight * 0.5;
  var smoothX = ptrX;
  var smoothY = ptrY;
  var hasPointer = false;

  function syncFocusButton() {
    if (focusBtn) {
      focusBtn.setAttribute('aria-pressed', isFocusActive() ? 'true' : 'false');
    }
  }

  window.addEventListener('pointermove', function (e) {
    ptrX = e.clientX;
    ptrY = e.clientY;
    if (!hasPointer) {
      smoothX = ptrX;
      smoothY = ptrY;
      hasPointer = true;
    }
  }, { passive: true });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Shift' && !e.repeat) {
      focusShift = true;
      syncFocusButton();
    } else if (e.key === 'Escape' && focusLocked) {
      focusLocked = false;
      syncFocusButton();
    }
  });

  window.addEventListener('keyup', function (e) {
    if (e.key === 'Shift') {
      focusShift = false;
      syncFocusButton();
    }
  });

  window.addEventListener('blur', function () {
    focusShift = false;
    syncFocusButton();
  });

  if (focusBtn) {
    focusBtn.addEventListener('click', function (e) {
      if (!hasPointer) {
        var r = focusBtn.getBoundingClientRect();
        ptrX = r.left + r.width * 0.5;
        ptrY = Math.max(80, r.top - 90);
        smoothX = ptrX;
        smoothY = ptrY;
        hasPointer = true;
      }
      focusLocked = !focusLocked;
      syncFocusButton();
      if (e.detail > 0) focusBtn.blur();
    });
  }

  function drawYinYangOrb(ctx, x, y, r, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;

    // Soft crimson aura
    var aura = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.9);
    aura.addColorStop(0, 'rgba(212, 78, 78, 0.34)');
    aura.addColorStop(1, 'rgba(212, 78, 78, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Ivory base circle
    ctx.fillStyle = '#f4eee0';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Crimson yin-yang swirl half
    ctx.fillStyle = '#cc4848';
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.arc(0, r * 0.5, r * 0.5, Math.PI * 0.5, -Math.PI * 0.5, false);
    ctx.arc(0, -r * 0.5, r * 0.5, Math.PI * 0.5, -Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fill();

    // Opposing dots
    ctx.fillStyle = '#cc4848';
    ctx.beginPath();
    ctx.arc(0, -r * 0.5, r * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f4eee0';
    ctx.beginPath();
    ctx.arc(0, r * 0.5, r * 0.16, 0, Math.PI * 2);
    ctx.fill();

    // Crisp rim
    ctx.strokeStyle = 'rgba(244, 238, 224, 0.55)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  if (fCanvas && !reduceMotion) {
    var fCtx = fCanvas.getContext('2d');
    var fw = 0, fh = 0, fDpr = 1;
    var lastF = performance.now();
    var orbSpin = 0;

    function resizeFocus() {
      fDpr = Math.min(window.devicePixelRatio || 1, 2);
      fw = window.innerWidth;
      fh = window.innerHeight;
      fCanvas.width = Math.floor(fw * fDpr);
      fCanvas.height = Math.floor(fh * fDpr);
      fCtx.setTransform(fDpr, 0, 0, fDpr, 0, 0);
    }

    function drawFocus(now) {
      var dt = Math.min(40, now - lastF);
      lastF = now;

      var target = isFocusActive() ? 1 : 0;
      focusStrength += (target - focusStrength) * Math.min(1, dt * 0.012);
      if (Math.abs(target - focusStrength) < 0.002) focusStrength = target;

      // Smooth Imperishable Night time dilation (1.0 -> 0.22 in Focus Mode)
      timeScale = 1 - focusStrength * 0.78;

      fCtx.clearRect(0, 0, fw, fh);

      if (focusStrength > 0.005) {
        // Silky Touhou focused movement lag
        smoothX += (ptrX - smoothX) * Math.min(1, dt * 0.018);
        smoothY += (ptrY - smoothY) * Math.min(1, dt * 0.018);
        orbSpin += dt * 0.0028;

        var e = focusStrength;
        var ease = 1 - Math.pow(1 - e, 3);

        // 1. Iconic Touhou Focus Hitbox (glowing ivory core + rotating crimson-and-ivory sigil ring)
        fCtx.save();
        fCtx.translate(smoothX, smoothY);

        // Outer subtle graze halo
        var graze = fCtx.createRadialGradient(0, 0, 3, 0, 0, 28);
        graze.addColorStop(0, 'rgba(232, 88, 88, ' + (0.28 * e).toFixed(3) + ')');
        graze.addColorStop(0.5, 'rgba(216, 76, 76, ' + (0.1 * e).toFixed(3) + ')');
        graze.addColorStop(1, 'rgba(216, 76, 76, 0)');
        fCtx.fillStyle = graze;
        fCtx.beginPath();
        fCtx.arc(0, 0, 28, 0, Math.PI * 2);
        fCtx.fill();

        // Counter-rotating delicate crimson-gold focus reticle ring
        fCtx.save();
        fCtx.rotate(orbSpin * 0.65);
        fCtx.strokeStyle = 'rgba(232, 92, 92, ' + (0.68 * e).toFixed(3) + ')';
        fCtx.lineWidth = 1.05;
        fCtx.setLineDash([4, 4]);
        fCtx.beginPath();
        fCtx.arc(0, 0, 14 + (1 - ease) * 14, 0, Math.PI * 2);
        fCtx.stroke();
        fCtx.setLineDash([]);
        fCtx.restore();

        fCtx.save();
        fCtx.rotate(-orbSpin * 0.9);
        fCtx.strokeStyle = 'rgba(246, 236, 212, ' + (0.48 * e).toFixed(3) + ')';
        fCtx.lineWidth = 0.85;
        var rSq = 9.5 + (1 - ease) * 8;
        fCtx.strokeRect(-rSq, -rSq, rSq * 2, rSq * 2);
        fCtx.restore();

        // Crisp luminous white hitbox core with crimson border
        fCtx.fillStyle = 'rgba(255, 252, 246, ' + (0.96 * e).toFixed(3) + ')';
        fCtx.strokeStyle = 'rgba(220, 68, 68, ' + (0.95 * e).toFixed(3) + ')';
        fCtx.lineWidth = 1.8;
        fCtx.beginPath();
        fCtx.arc(0, 0, 4.2, 0, Math.PI * 2);
        fCtx.fill();
        fCtx.stroke();
        fCtx.restore();

        // 2. Two Hakurei Yin-Yang Option Orbs pulling inward into tight Focus formation
        var spreadX = 56 - ease * 31; // Converges smoothly from 56px -> 25px on Focus!
        var liftY = -12 - ease * 14 + Math.sin(now * 0.0032) * 2.2;
        var orbR = 7.4;
        drawYinYangOrb(fCtx, smoothX - spreadX, smoothY + liftY, orbR, orbSpin, 0.92 * e);
        drawYinYangOrb(fCtx, smoothX + spreadX, smoothY + liftY, orbR, -orbSpin, 0.92 * e);
      }

      requestAnimationFrame(drawFocus);
    }

    resizeFocus();
    window.addEventListener('resize', resizeFocus, { passive: true });
    requestAnimationFrame(drawFocus);
  }

  /* ============================================================
     Touhou 8: Fake Moon -> True Full Moon Illusion Shatter
     & Kaguya's Five-Colored Hourai Jewels Orbiting the True Moon
     ============================================================ */
  var hCanvas = document.getElementById('hero-canvas');
  var heroImg = hero ? hero.querySelector('.hero-img-fake') : null;
  var moonTrigger = document.getElementById('moon-trigger');
  var railMoonBtn = document.getElementById('rail-moon-toggle');
  var pondTrigger = document.getElementById('pond-trigger');

  // Exact measured coordinates on lineless morotai imperishable-hero.jpg & fake-moon-hero.jpg
  var MOON_U = 0.6886, MOON_V = 0.2599, MOON_RW = 0.0621;
  var LANTERN_U = 0.7908, LANTERN_V = 0.7668;

  // Kaguya's Five-Colored Hourai Jewels (sapphire, jade, imperial gold, rose-crimson, moon-ivory)
  var HOURAI_COLORS = [
    [136, 188, 248],
    [126, 216, 182],
    [244, 214, 134],
    [238, 122, 134],
    [246, 242, 232]
  ];

  var hw = 0, hh = 0, hDpr = 1;
  var natW = 1344, natH = 756;
  var drawW = 1344, drawH = 756, offX = 0, offY = 0;
  var moonHovered = false;
  var hoverEnergy = 0;
  var trueMoonGlow = isTrueMoon() ? 1 : 0;
  var bursts = [];

  function parseObjPos(el) {
    var pos = el ? getComputedStyle(el).objectPosition : '64% 40%';
    var parts = pos.split(' ');
    var px = parseFloat(parts[0]);
    var py = parseFloat(parts[1]);
    return [isNaN(px) ? 0.64 : px / 100, isNaN(py) ? 0.40 : py / 100];
  }

  function imgPt(u, v) {
    return [offX + u * drawW, offY + v * drawH];
  }

  function syncMoonPosition() {
    if (!hero) return;
    var rect = hero.getBoundingClientRect();
    hw = Math.max(1, Math.floor(rect.width));
    hh = Math.max(1, Math.floor(rect.height));

    if (heroImg && heroImg.naturalWidth && heroImg.naturalHeight) {
      natW = heroImg.naturalWidth;
      natH = heroImg.naturalHeight;
    }
    var scale = Math.max(hw / natW, hh / natH);
    drawW = natW * scale;
    drawH = natH * scale;
    var pos = parseObjPos(heroImg);
    offX = (hw - drawW) * pos[0];
    offY = (hh - drawH) * pos[1];

    var mp = imgPt(MOON_U, MOON_V);
    var moonR = MOON_RW * drawW;

    hero.style.setProperty('--mx', mp[0].toFixed(1) + 'px');
    hero.style.setProperty('--my', mp[1].toFixed(1) + 'px');

    if (moonTrigger) {
      moonTrigger.style.left = mp[0].toFixed(1) + 'px';
      moonTrigger.style.top = mp[1].toFixed(1) + 'px';
      var diam = Math.max(84, moonR * 2.35);
      moonTrigger.style.width = diam.toFixed(1) + 'px';
      moonTrigger.style.height = diam.toFixed(1) + 'px';
    }
  }

  function spawnIllusionBurst(toTrueMoon) {
    if (reduceMotion) return;
    var mp = imgPt(MOON_U, MOON_V);
    var moonR = MOON_RW * drawW;
    var needles = [];
    var shards = [];

    for (var ring = 0; ring < 2; ring++) {
      var n = ring === 0 ? 25 : 15;
      var dir = ring === 0 ? 1 : -1;
      for (var i = 0; i < n; i++) {
        var baseAng = (i / n) * Math.PI * 2 + ring * (Math.PI / n);
        var rgb = toTrueMoon ? HOURAI_COLORS[i % HOURAI_COLORS.length] : [188, 202, 226];
        needles.push({
          angle: baseAng,
          spin: dir * (ring === 0 ? 0.52 : 0.8),
          speed: (ring === 0 ? 0.94 : 0.64) + (i % 3) * 0.08,
          len: ring === 0 ? 14 : 9.5,
          w: ring === 0 ? 2.5 : 1.9,
          rgb: rgb
        });
      }
    }

    if (toTrueMoon) {
      for (var s = 0; s < 16; s++) {
        var sa = (s / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        var sr = moonR * (0.25 + Math.random() * 0.72);
        shards.push({
          x0: Math.cos(sa) * sr,
          y0: Math.sin(sa) * sr,
          vx: Math.cos(sa) * (95 + Math.random() * 145),
          vy: Math.sin(sa) * (95 + Math.random() * 145) + 18,
          rot0: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 2.8,
          size: 7 + Math.random() * 12
        });
      }
    }

    bursts.push({
      start: performance.now(),
      duration: 1650,
      x: mp[0],
      y: mp[1],
      r0: moonR * 0.95,
      maxR: Math.hypot(hw, hh) * 0.92,
      toTrue: toTrueMoon,
      needles: needles,
      shards: shards
    });
  }

  function toggleMoon() {
    var nextTrue = !isTrueMoon();
    syncMoonPosition();
    if (nextTrue) {
      root.setAttribute('data-moon', 'true');
    } else {
      root.removeAttribute('data-moon');
    }
    try { localStorage.setItem(MOON_KEY, nextTrue ? 'true' : 'fake'); } catch (e) {}

    [moonTrigger, railMoonBtn, pondTrigger].forEach(function (btn) {
      if (btn) btn.setAttribute('aria-pressed', nextTrue ? 'true' : 'false');
    });

    spawnIllusionBurst(nextTrue);
  }

  if (moonTrigger) {
    moonTrigger.addEventListener('click', function (e) {
      toggleMoon();
      if (e.detail > 0) moonTrigger.blur();
    });
    moonTrigger.addEventListener('mouseenter', function () { moonHovered = true; });
    moonTrigger.addEventListener('mouseleave', function () { moonHovered = false; });
    moonTrigger.addEventListener('focus', function () {
      if (moonTrigger.matches && moonTrigger.matches(':focus-visible')) moonHovered = true;
    });
    moonTrigger.addEventListener('blur', function () { moonHovered = false; });
  }
  if (railMoonBtn) railMoonBtn.addEventListener('click', toggleMoon);
  if (pondTrigger) pondTrigger.addEventListener('click', toggleMoon);

  var initTrue = isTrueMoon();
  [moonTrigger, railMoonBtn, pondTrigger].forEach(function (btn) {
    if (btn) btn.setAttribute('aria-pressed', initTrue ? 'true' : 'false');
  });

  if (hCanvas && !reduceMotion) {
    var hCtx = hCanvas.getContext('2d');
    var heroVisible = true;
    var hRaf = 0;
    var fireflies = [];
    var petals = [];
    var sealAngle = 0;
    var heroClock = 0;
    var lastT = performance.now();

    function resizeHero() {
      syncMoonPosition();
      hDpr = Math.min(window.devicePixelRatio || 1, 2);
      hCanvas.width = Math.floor(hw * hDpr);
      hCanvas.height = Math.floor(hh * hDpr);
      hCtx.setTransform(hDpr, 0, 0, hDpr, 0, 0);

      fireflies = [];
      for (var i = 0; i < 16; i++) {
        fireflies.push({
          u: 0.44 + Math.random() * 0.48,
          v: 0.46 + Math.random() * 0.44,
          vu: (Math.random() - 0.5) * 0.00014,
          vv: -0.00005 - Math.random() * 0.00011,
          r: 1.0 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2
        });
      }

      petals = [];
      for (var j = 0; j < 8; j++) {
        petals.push({
          u: 0.48 + Math.random() * 0.48,
          v: 0.25 + Math.random() * 0.65,
          vu: -0.00012 - Math.random() * 0.00014,
          vv: 0.0001 + Math.random() * 0.00012,
          size: 2.2 + Math.random() * 1.7,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.014,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function drawHero(now) {
      if (!heroVisible) {
        hRaf = 0;
        return;
      }
      var dt = Math.min(40, now - lastT);
      lastT = now;
      var scaledDt = dt * timeScale;
      heroClock += scaledDt;

      hCtx.clearRect(0, 0, hw, hh);
      var revealed = isTrueMoon();

      var targetHover = moonHovered ? 1 : 0;
      hoverEnergy += (targetHover - hoverEnergy) * Math.min(1, dt * 0.008);
      trueMoonGlow += ((revealed ? 1 : 0) - trueMoonGlow) * Math.min(1, dt * 0.003);
      sealAngle += scaledDt * (0.000032 + hoverEnergy * 0.00028);

      var mp = imgPt(MOON_U, MOON_V);
      var moonR = MOON_RW * drawW;
      var compact = hw < 640;
      var r1 = moonR * ((compact ? 1.14 : 1.22) + hoverEnergy * 0.04);
      var r2 = moonR * ((compact ? 1.26 : 1.42) + hoverEnergy * 0.06);
      var r3 = moonR * ((compact ? 1.38 : 1.64) + hoverEnergy * 0.08);

      // 1. Living Imperishable Night Lunar Seal hugging the Moon
      hCtx.save();
      hCtx.translate(mp[0], mp[1]);

      var boost = 1 + hoverEnergy * 1.15 + focusStrength * 0.45;
      var pStroke = revealed
        ? 'rgba(232, 206, 144, ' + Math.min(0.72, 0.24 * boost).toFixed(3) + ')'
        : 'rgba(182, 196, 224, ' + Math.min(0.66, 0.2 * boost).toFixed(3) + ')';
      var aStroke = revealed
        ? 'rgba(216, 184, 118, ' + Math.min(0.58, 0.18 * boost).toFixed(3) + ')'
        : 'rgba(154, 174, 214, ' + Math.min(0.55, 0.17 * boost).toFixed(3) + ')';
      var gStroke = revealed
        ? 'rgba(240, 226, 190, ' + Math.min(0.45, 0.13 * boost).toFixed(3) + ')'
        : 'rgba(196, 208, 232, ' + Math.min(0.44, 0.11 * boost).toFixed(3) + ')';

      // Subtle crystalline fractures when hovering Eirin's Fake Moon
      if (!revealed && hoverEnergy > 0.02) {
        hCtx.save();
        hCtx.strokeStyle = 'rgba(224, 236, 255, ' + (0.34 * hoverEnergy).toFixed(3) + ')';
        hCtx.lineWidth = 0.85;
        var cracks = [
          [[-0.08, 0.18], [0.22, 0.04], [0.46, 0.24], [0.76, 0.14]],
          [[0.22, 0.04], [0.32, -0.34], [0.58, -0.52]],
          [[0.46, 0.24], [0.34, 0.58], [0.52, 0.78]]
        ];
        for (var ci = 0; ci < cracks.length; ci++) {
          var pts = cracks[ci];
          hCtx.beginPath();
          for (var pj = 0; pj < pts.length; pj++) {
            var cx = pts[pj][0] * moonR;
            var cy = pts[pj][1] * moonR;
            if (pj === 0) hCtx.moveTo(cx, cy); else hCtx.lineTo(cx, cy);
          }
          hCtx.stroke();
        }
        hCtx.restore();
      }

      if (hoverEnergy > 0.01) {
        var hGlow = hCtx.createRadialGradient(0, 0, moonR * 0.85, 0, 0, r3 * 1.15);
        hGlow.addColorStop(0, 'rgba(232, 238, 252, ' + (0.14 * hoverEnergy).toFixed(3) + ')');
        hGlow.addColorStop(1, 'rgba(232, 238, 252, 0)');
        hCtx.fillStyle = hGlow;
        hCtx.beginPath();
        hCtx.arc(0, 0, r3 * 1.15, 0, Math.PI * 2);
        hCtx.fill();
      }

      hCtx.strokeStyle = pStroke;
      hCtx.lineWidth = 0.85 + hoverEnergy * 0.35;
      hCtx.beginPath();
      hCtx.arc(0, 0, r1, 0, Math.PI * 2);
      hCtx.stroke();

      hCtx.save();
      hCtx.rotate(sealAngle);
      var sq = r2 * Math.SQRT2;
      hCtx.strokeStyle = gStroke;
      hCtx.lineWidth = 0.75 + hoverEnergy * 0.25;
      hCtx.strokeRect(-sq * 0.5, -sq * 0.5, sq, sq);
      hCtx.rotate(Math.PI / 4);
      hCtx.strokeRect(-sq * 0.5, -sq * 0.5, sq, sq);
      hCtx.restore();

      hCtx.save();
      hCtx.rotate(-sealAngle * 0.7);
      hCtx.strokeStyle = aStroke;
      hCtx.lineWidth = 0.8 + hoverEnergy * 0.25;
      hCtx.setLineDash([3, 7]);
      hCtx.beginPath();
      hCtx.arc(0, 0, r3, 0, Math.PI * 2);
      hCtx.stroke();
      hCtx.setLineDash([]);

      for (var k = 0; k < 24; k++) {
        var ang = (k / 24) * Math.PI * 2;
        var major = k % 6 === 0;
        var rIn = major ? r1 - 4 : r1 + 2;
        var rOut = major ? r1 + 10 + hoverEnergy * 4 : r1 + 6;
        hCtx.strokeStyle = major ? pStroke : gStroke;
        hCtx.lineWidth = major ? 1 : 0.7;
        hCtx.beginPath();
        hCtx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
        hCtx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
        hCtx.stroke();
      }
      hCtx.restore();

      // 2. Kaguya's Five Luminous Hourai Jewels orbiting serenely around the True Full Moon
      if (trueMoonGlow > 0.02) {
        var orbitR = r3;
        for (var jw = 0; jw < 5; jw++) {
          var jAng = heroClock * 0.00018 + (jw / 5) * Math.PI * 2;
          var jx = Math.cos(jAng) * orbitR;
          var jy = Math.sin(jAng) * orbitR;
          var jRgb = HOURAI_COLORS[jw];
          var jPulse = 0.72 + 0.28 * Math.sin(heroClock * 0.002 + jw * 1.3);
          var jA = trueMoonGlow * jPulse;

          var jGlow = hCtx.createRadialGradient(jx, jy, 0.5, jx, jy, 11);
          jGlow.addColorStop(0, 'rgba(' + jRgb[0] + ',' + jRgb[1] + ',' + jRgb[2] + ',' + (0.72 * jA).toFixed(3) + ')');
          jGlow.addColorStop(0.45, 'rgba(' + jRgb[0] + ',' + jRgb[1] + ',' + jRgb[2] + ',' + (0.22 * jA).toFixed(3) + ')');
          jGlow.addColorStop(1, 'rgba(' + jRgb[0] + ',' + jRgb[1] + ',' + jRgb[2] + ',0)');
          hCtx.fillStyle = jGlow;
          hCtx.beginPath();
          hCtx.arc(jx, jy, 11, 0, Math.PI * 2);
          hCtx.fill();

          hCtx.fillStyle = 'rgba(255, 253, 248, ' + (0.9 * jA).toFixed(3) + ')';
          hCtx.beginPath();
          hCtx.arc(jx, jy, 1.85, 0, Math.PI * 2);
          hCtx.fill();
        }
      }

      hCtx.restore();

      // 3. Active Illusion-Shatter Shards & Five-Colored Hourai Starlight Bursts
      for (var b = bursts.length - 1; b >= 0; b--) {
        var burst = bursts[b];
        var elapsed = now - burst.start;
        var t = elapsed / burst.duration;
        if (t >= 1) {
          bursts.splice(b, 1);
          continue;
        }
        var ease = 1 - Math.pow(1 - t, 3.2);
        var fade = Math.sin(Math.min(1, t * 1.1) * Math.PI) * (1 - t * 0.42);
        var waveR = burst.r0 + (burst.maxR - burst.r0) * ease;

        hCtx.save();
        hCtx.translate(burst.x, burst.y);

        hCtx.strokeStyle = burst.toTrue
          ? 'rgba(238, 242, 255, ' + (0.66 * (1 - t)).toFixed(3) + ')'
          : 'rgba(176, 192, 224, ' + (0.52 * (1 - t)).toFixed(3) + ')';
        hCtx.lineWidth = 1.6 * (1 - t * 0.6);
        hCtx.beginPath();
        hCtx.arc(0, 0, waveR, 0, Math.PI * 2);
        hCtx.stroke();

        var trailR = burst.r0 + (burst.maxR - burst.r0) * Math.max(0, ease - 0.08);
        hCtx.strokeStyle = 'rgba(234, 210, 152, ' + (0.34 * (1 - t)).toFixed(3) + ')';
        hCtx.lineWidth = 0.85;
        hCtx.setLineDash([4, 9]);
        hCtx.beginPath();
        hCtx.arc(0, 0, trailR, 0, Math.PI * 2);
        hCtx.stroke();
        hCtx.setLineDash([]);

        for (var shi = 0; shi < burst.shards.length; shi++) {
          var sh = burst.shards[shi];
          var sx = sh.x0 + sh.vx * ease;
          var sy = sh.y0 + sh.vy * ease;
          var sAlpha = Math.max(0, (1 - t * 1.25) * 0.56);
          if (sAlpha <= 0.01) continue;
          hCtx.save();
          hCtx.translate(sx, sy);
          hCtx.rotate(sh.rot0 + sh.vrot * ease);
          hCtx.fillStyle = 'rgba(220, 232, 255, ' + (sAlpha * 0.42).toFixed(3) + ')';
          hCtx.strokeStyle = 'rgba(244, 248, 255, ' + sAlpha.toFixed(3) + ')';
          hCtx.lineWidth = 0.8;
          hCtx.beginPath();
          hCtx.moveTo(0, -sh.size * 0.6);
          hCtx.lineTo(sh.size * 0.55, sh.size * 0.35);
          hCtx.lineTo(-sh.size * 0.45, sh.size * 0.5);
          hCtx.closePath();
          hCtx.fill();
          hCtx.stroke();
          hCtx.restore();
        }

        for (var pi = 0; pi < burst.needles.length; pi++) {
          var p = burst.needles[pi];
          var pr = burst.r0 + (burst.maxR * 0.72 * p.speed) * ease;
          var pang = p.angle + p.spin * ease;
          var px = Math.cos(pang) * pr;
          var py = Math.sin(pang) * pr;

          hCtx.save();
          hCtx.translate(px, py);
          hCtx.rotate(pang + p.spin * 0.35);
          hCtx.fillStyle = 'rgba(' + p.rgb[0] + ',' + p.rgb[1] + ',' + p.rgb[2] + ',' + (0.78 * fade).toFixed(3) + ')';
          var hl = p.len * (0.6 + 0.5 * (1 - t));
          var hw2 = p.w * (0.7 + 0.3 * (1 - t));
          hCtx.beginPath();
          hCtx.moveTo(hl, 0);
          hCtx.lineTo(0, hw2);
          hCtx.lineTo(-hl * 0.75, 0);
          hCtx.lineTo(0, -hw2);
          hCtx.closePath();
          hCtx.fill();
          hCtx.restore();
        }
        hCtx.restore();
      }

      // 4. Warm lantern glow under Eientei's eaves
      var lp = imgPt(LANTERN_U, LANTERN_V);
      var pulse = 0.9 + 0.1 * Math.sin(heroClock * 0.0022);
      var lRad = drawH * 0.13 * pulse;
      var lGrad = hCtx.createRadialGradient(lp[0], lp[1], 3, lp[0], lp[1], lRad);
      lGrad.addColorStop(0, 'rgba(255, 214, 136, 0.24)');
      lGrad.addColorStop(0.45, 'rgba(232, 160, 74, 0.07)');
      lGrad.addColorStop(1, 'rgba(232, 160, 74, 0)');
      hCtx.fillStyle = lGrad;
      hCtx.beginPath();
      hCtx.arc(lp[0], lp[1], lRad, 0, Math.PI * 2);
      hCtx.fill();

      // 5. Drifting fireflies in the bamboo mist (slows smoothly during Focus Mode)
      for (var i = 0; i < fireflies.length; i++) {
        var f = fireflies[i];
        f.u += (f.vu + Math.sin(heroClock * 0.0007 + f.phase) * 0.00008) * timeScale;
        f.v += f.vv * timeScale;
        if (f.v < 0.36) {
          f.v = 0.88;
          f.u = 0.44 + Math.random() * 0.48;
        }
        var fp = imgPt(f.u, f.v);
        if (fp[0] < -10 || fp[0] > hw + 10 || fp[1] < -10 || fp[1] > hh + 10) continue;
        var fa = (revealed ? 0.18 : 0.12) + 0.3 * (0.5 + 0.5 * Math.sin(heroClock * 0.0022 + f.phase));
        hCtx.fillStyle = 'rgba(246, 224, 158, ' + fa.toFixed(3) + ')';
        hCtx.beginPath();
        hCtx.arc(fp[0], fp[1], f.r, 0, Math.PI * 2);
        hCtx.fill();
      }

      // 6. Sparse crimson petals drifting lazily in the bamboo breeze
      for (var j = 0; j < petals.length; j++) {
        var pt = petals[j];
        pt.u += (pt.vu + Math.sin(heroClock * 0.001 + pt.phase) * 0.00009) * timeScale;
        pt.v += pt.vv * timeScale;
        pt.rot += pt.vrot * timeScale;
        if (pt.v > 0.94 || pt.u < 0.36) {
          pt.u = 0.62 + Math.random() * 0.34;
          pt.v = 0.22 + Math.random() * 0.26;
        }
        var pp = imgPt(pt.u, pt.v);
        if (pp[0] < -10 || pp[0] > hw + 10 || pp[1] < -10 || pp[1] > hh + 10) continue;
        hCtx.save();
        hCtx.translate(pp[0], pp[1]);
        hCtx.rotate(pt.rot);
        hCtx.fillStyle = 'rgba(202, 68, 68, 0.44)';
        hCtx.beginPath();
        hCtx.ellipse(0, 0, pt.size, pt.size * 0.48, 0, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.restore();
      }

      hRaf = requestAnimationFrame(drawHero);
    }

    if ('IntersectionObserver' in window) {
      var heroObs = new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible && !hRaf) {
          lastT = performance.now();
          hRaf = requestAnimationFrame(drawHero);
        }
      }, { threshold: 0.01 });
      heroObs.observe(hero);
    }

    if (heroImg && !heroImg.complete) {
      heroImg.addEventListener('load', resizeHero, { once: true });
    }
    resizeHero();
    window.addEventListener('resize', resizeHero, { passive: true });
    hRaf = requestAnimationFrame(drawHero);
  } else {
    syncMoonPosition();
    window.addEventListener('resize', syncMoonPosition, { passive: true });
  }
})();
