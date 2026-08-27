document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. Hero Video Autoplay & Seamless Loop
  // ==========================================
  const video = document.getElementById('heroVideo');

  if (video) {
    video.muted = true;
    video.playsInline = true;
    
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.warn('Autoplay prevented by browser:', error);
        const enableVideoOnInteraction = () => {
          video.play();
        };
        document.addEventListener('click', enableVideoOnInteraction, { once: true });
        document.addEventListener('touchstart', enableVideoOnInteraction, { once: true });
      });
    }

    video.addEventListener('ended', () => {
      video.currentTime = 0;
      video.play();
    });
  }

  // ==========================================
  // 2. Mobile Menu Toggle
  // ==========================================
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      mobileToggle.classList.toggle('active');
    });

    const dropdownItems = document.querySelectorAll('.nav-item.has-dropdown');
    dropdownItems.forEach((item) => {
      const link = item.querySelector('.nav-link');
      if (link) {
        link.addEventListener('click', (e) => {
          if (window.innerWidth <= 1080) {
            e.preventDefault();
            item.classList.toggle('active-dropdown');
          }
        });
      }
    });
  }

  // ==========================================
  // 3. Dynamic Scroll Reveal Animations (All Sections)
  // ==========================================
  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ==========================================
  // 4. Dynamic Animated Counter Count-Up (Stats Bars)
  // ==========================================
  const animateCounter = (el, target, isFloat = false, suffix = '') => {
    let start = 0;
    const duration = 1800; // ms
    const startTime = performance.now();

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = start + (target - start) * easeProgress;
      
      if (isFloat) {
        el.textContent = currentVal.toFixed(1) + suffix;
      } else {
        el.textContent = Math.floor(currentVal).toLocaleString() + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
  };

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const stats = entry.target.querySelectorAll('.stat-number');
        stats.forEach(stat => {
          if (stat.dataset.counterDone) return;
          stat.dataset.counterDone = 'true';
          const text = stat.textContent.trim();
          if (text.includes('%')) {
            const val = parseFloat(text);
            animateCounter(stat, val, false, '%');
          } else if (text.includes('★')) {
            const val = parseFloat(text);
            stat.innerHTML = `<span class="count-num">0.0</span> <span class="stat-star">★</span>`;
            const numEl = stat.querySelector('.count-num');
            animateCounter(numEl, val, true, '');
          } else if (text.includes('+')) {
            const val = parseFloat(text.replace(/[^0-9]/g, ''));
            animateCounter(stat, val, false, '+');
          }
        });
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  const statsBar = document.querySelector('.trust-stats-bar');
  if (statsBar) statsObserver.observe(statsBar);

  const teamStatsRow = document.querySelector('.team-stats-row');
  if (teamStatsRow) statsObserver.observe(teamStatsRow);

  // Detect touch devices / tablets / mobile screens to skip desktop-only interactions
  const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches || window.innerWidth <= 1024;

  // ==========================================
  // 5. Throttled 3D Mouse Parallax Tilt for Treatment Cards (Section 3)
  // ==========================================
  if (!isTouchDevice) {
  const treatmentCards = document.querySelectorAll('.treatment-card');
  treatmentCards.forEach(card => {
    let tiltFrame = null;
    card.addEventListener('mousemove', (e) => {
      if (tiltFrame) cancelAnimationFrame(tiltFrame);
      tiltFrame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px) scale3d(1.03, 1.03, 1.03)`;
      });
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      if (tiltFrame) cancelAnimationFrame(tiltFrame);
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0) scale3d(1, 1, 1)';
    });
  });

  // ==========================================
  // 6. Throttled 3D Parallax Tilt for Team Hero Arch Image (Section 4)
  // ==========================================
  const teamArch = document.querySelector('.arch-image-container');
  if (teamArch) {
    let archFrame = null;
    teamArch.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease';
    teamArch.addEventListener('mousemove', (e) => {
      if (archFrame) cancelAnimationFrame(archFrame);
      archFrame = requestAnimationFrame(() => {
        const rect = teamArch.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;
        teamArch.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      });
    }, { passive: true });

    teamArch.addEventListener('mouseleave', () => {
      if (archFrame) cancelAnimationFrame(archFrame);
      teamArch.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  }

  // ==========================================
  // 7. Interactive Hover Unskew & Zoom on Angled Cards (Section 4)
  // ==========================================
  const angledCards = document.querySelectorAll('.angled-card');
  angledCards.forEach(card => {
    card.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease, border-color 0.3s ease';
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'skewX(0deg) translateY(-10px) scale(1.08)';
      card.style.zIndex = '10';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'skewX(-8deg) translateY(0) scale(1)';
      card.style.zIndex = '1';
    });
  });
  } // end isTouchDevice guard for sections 5-7

  // ==========================================
  // 8. Header Glassmorphism & Elevation on Scroll
  // ==========================================
  let scrollFrame = null;
  window.addEventListener('scroll', () => {
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(() => {
      const header = document.querySelector('.header');
      if (header) {
        if (window.scrollY > 40) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      }
    });
  }, { passive: true });

  // ==========================================
  // 9. Smooth Scroll for Anchor Links
  // ==========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }
    });
  });

  // ==========================================
  // 10. Ultra-Fast GPU Hardware Accelerated 3D Tooth Cursor (Zero Lag 60FPS)
  //     ONLY on non-touch desktop devices
  // ==========================================
  if (!isTouchDevice) {
  const toothCursor = document.createElement('div');
  toothCursor.className = 'single-tooth-cursor';
  toothCursor.innerHTML = `<img src="assets/tooth_cursor.png" alt="3D Tooth Cursor">`;
  document.body.appendChild(toothCursor);

  let mouseX = 0, mouseY = 0;
  let cursorFrame = null;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (!cursorFrame) {
      cursorFrame = requestAnimationFrame(() => {
        const scaleHover = toothCursor.classList.contains('hover') ? 'scale(1.25)' : 'scale(1)';
        toothCursor.style.transform = `translate3d(${mouseX - 16}px, ${mouseY - 16}px, 0) ${scaleHover}`;
        toothCursor.classList.add('visible');
        cursorFrame = null;
      });
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    toothCursor.classList.remove('visible');
  });

  // Passive Event Delegation for Hover State (Zero Heavy Iteration Listeners)
  const hoverCheck = (target) => {
    if (!target) return false;
    return target.closest && target.closest('a, button, input, select, textarea, label, .treatment-card, .angled-card, .btn-book, .btn-meet-team, .btn-view-all-treatments, .section-badge-pill, .social-icon');
  };

  document.addEventListener('mouseover', (e) => {
    if (hoverCheck(e.target)) {
      toothCursor.classList.add('hover');
    }
  }, { passive: true });

  document.addEventListener('mouseout', (e) => {
    if (hoverCheck(e.target)) {
      toothCursor.classList.remove('hover');
    }
  }, { passive: true });
  } // end isTouchDevice guard for tooth cursor
});
