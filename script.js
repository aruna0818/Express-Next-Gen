document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '917871444665';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Scroll progress bar
  const scrollProgress = document.getElementById('scrollProgress');
  const updateScrollProgress = () => {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Lenis Smooth Scroll + GSAP ScrollTrigger integration
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  const scrollToTarget = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -74 });
    } else {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  // Smooth anchor navigation
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href && href.length > 1 && document.querySelector(href)) {
        e.preventDefault();
        scrollToTarget(href);
      }
    });
  });

  // GSAP Round 2 Motion: Hero entrance & Scroll-triggered section reveals
  if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    gsap.from('.hero-badge, .hero h1, .hero-desc, .hero-actions, .hero-meta', {
      y: 24,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    const revealGroups = [
      { selector: '.trust-item', trigger: '.trust-strip' },
      { selector: '.service-card', trigger: '.services-grid' },
      { selector: '.gallery-card', trigger: '.gallery-grid' },
      { selector: '.review-card', trigger: '.reviews-grid' },
      { selector: '.feature-item', trigger: '.why-grid' },
      { selector: '.faq-item', trigger: '.faq-list' },
    ];

    revealGroups.forEach(({ selector, trigger }) => {
      const els = document.querySelectorAll(selector);
      if (!els.length || typeof ScrollTrigger === 'undefined') return;
      gsap.from(els, {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger,
          start: 'top 84%',
          once: true,
        },
      });
    });
  }

  // Three.js Interactive Hero 3D Particle & Speed-Grid Canvas
  const initHeroThree = () => {
    const canvas = document.getElementById('heroThreeCanvas');
    if (!canvas || typeof THREE === 'undefined' || prefersReducedMotion) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      canvas.setAttribute('data-three-ready', 'true');
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, canvas.clientWidth / Math.max(canvas.clientHeight, 1), 0.1, 100);
    camera.position.set(0, 1.4, 7.5);

    const resize = () => {
      const width = canvas.parentElement ? canvas.parentElement.clientWidth : window.innerWidth;
      const height = canvas.parentElement ? canvas.parentElement.clientHeight : window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // Subtle neon-green automotive horizon grid
    const grid = new THREE.GridHelper(32, 32, 0x6eeb1e, 0x1b3a16);
    grid.position.y = -2.2;
    grid.material.opacity = 0.25;
    grid.material.transparent = true;
    scene.add(grid);

    // Floating diagnostic light particles
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x6eeb1e,
      size: 0.075,
      transparent: true,
      opacity: 0.72,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let targetX = 0;
    let targetY = 0;
    window.addEventListener(
      'mousemove',
      (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 0.9;
        targetY = (e.clientY / window.innerHeight - 0.5) * 0.45;
      },
      { passive: true }
    );

    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      points.rotation.y = t * 0.04;
      grid.position.z = (t * 0.8) % 1;
      camera.position.x += (targetX - camera.position.x) * 0.04;
      camera.position.y += (1.4 - targetY - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();
  };
  initHeroThree();

  // Interactive 3D Parallax Tilt on Hero Spotlight Photo
  const heroSpotlight = document.getElementById('heroSpotlight');
  const spotlightFrame = heroSpotlight ? heroSpotlight.querySelector('.hero-spotlight-frame') : null;
  if (heroSpotlight && spotlightFrame && !prefersReducedMotion) {
    heroSpotlight.addEventListener('mousemove', (e) => {
      const rect = heroSpotlight.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      spotlightFrame.style.transform = `perspective(1000px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    });
    heroSpotlight.addEventListener('mouseleave', () => {
      spotlightFrame.style.transform = '';
    });
  }

  // Hero Stage Switcher (Video-inspired giant watermark + stage swap)
  const HERO_STAGES = [
    {
      watermark: 'NEXTGEN',
      tag: 'Multi Brand Car Service Center • Thoraipakkam, Chennai',
      title: 'Precision Care for Every Car.<br /><span class="accent">Built for Performance.</span>',
      desc: 'From periodic general service and computerized engine diagnostics to denting, painting, AC repair, electrical works, and foam water wash — trusted car care in Mettukuppam & OMR.',
      img: 'assets/hero-car.jpg',
      haloColor: 'rgba(110, 235, 30, 0.48)',
      hex: 0x6eeb1e,
      service: 'General Service',
    },
    {
      watermark: 'PAINTING',
      tag: 'Stage 02 • Dent Removal & Color-Matched Booth Painting',
      title: 'Factory-Finish Paint.<br /><span class="accent">Zero Dent Trace.</span>',
      desc: 'Computerized color-matching, scratch & bumper repair, dent pulling, and high-gloss clear coat restoration for all car brands.',
      img: 'assets/car-diagram.jpg',
      haloColor: 'rgba(56, 189, 248, 0.5)',
      hex: 0x38bdf8,
      service: 'Tinker & Painting',
    },
    {
      watermark: 'AC CARE',
      tag: 'Stage 03 • Gas Refill & Cooling Coil Sanitization',
      title: 'Ice-Cold Cabin.<br /><span class="accent">Beat Chennai Heat.</span>',
      desc: 'Complete AC gas refilling, pressure leak testing, compressor check, and odor-free cabin filter cleaning for peak cooling.',
      img: 'assets/workshop-interior.jpg',
      haloColor: 'rgba(34, 211, 238, 0.5)',
      hex: 0x22d3ee,
      service: 'AC Service',
    },
    {
      watermark: 'DIAGNOSTIC',
      tag: 'Stage 04 • Computerized OBD-II Engine Scanning',
      title: 'Spot Every Fault.<br /><span class="accent">Fix It Right First Time.</span>',
      desc: 'Full ECU fault-code scanning, sensor calibration, battery & electrical troubleshooting, and injector/ignition tuning.',
      img: 'assets/workshop-bay.jpg',
      haloColor: 'rgba(110, 235, 30, 0.55)',
      hex: 0x6eeb1e,
      service: 'Engine Diagnostic',
    },
    {
      watermark: 'FOAM WASH',
      tag: 'Stage 05 • High-Pressure Wash & Underbody Care',
      title: 'Deep Foam Clean.<br /><span class="accent">Inside & Underbody.</span>',
      desc: 'High-pressure snow foam exterior wash, hydraulic lift underbody mud wash, interior vacuuming, and tyre polish.',
      img: 'assets/workshop-wash.jpg',
      haloColor: 'rgba(74, 222, 128, 0.52)',
      hex: 0x4ade80,
      service: 'Water Wash',
    },
  ];

  const heroWatermark = document.getElementById('heroWatermark');
  const heroTag = document.getElementById('heroTag');
  const heroTitle = document.getElementById('heroTitle');
  const heroDesc = document.getElementById('heroDesc');
  const heroStageImg = document.getElementById('heroStageImg');
  const heroHalo = document.getElementById('heroHalo');

  document.querySelectorAll('#heroStageDock .dock-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-stage'));
      const stage = HERO_STAGES[idx];
      if (!stage) return;

      document.querySelectorAll('#heroStageDock .dock-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      if (heroWatermark) heroWatermark.textContent = stage.watermark;
      if (heroTag) heroTag.textContent = stage.tag;
      if (heroTitle) heroTitle.innerHTML = stage.title;
      if (heroDesc) heroDesc.textContent = stage.desc;
      if (heroStageImg) heroStageImg.src = stage.img;
      if (heroHalo) heroHalo.style.borderColor = stage.haloColor;

      if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
        gsap.fromTo(
          '#heroTitle, #heroDesc, #heroWatermark',
          { y: 14, opacity: 0.25 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' }
        );
      }
    });
  });

  // Service Category Filter Pills
  document.querySelectorAll('#serviceFilters .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.getAttribute('data-filter');
      document.querySelectorAll('#serviceFilters .filter-pill').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');

      document.querySelectorAll('.services-grid .service-card').forEach((card) => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // 3D Perspective Hover Tilt on Service & Gallery Cards
  if (!prefersReducedMotion) {
    document.querySelectorAll('.service-card, .gallery-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Mobile menu toggle
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Set default date to today (or Monday if today is Sunday)
  const dateInput = document.getElementById('preferredDate');
  if (dateInput) {
    const today = new Date();
    const minStr = today.toISOString().split('T')[0];
    dateInput.min = minStr;

    const defaultDate = new Date(today);
    if (defaultDate.getDay() === 0) {
      defaultDate.setDate(defaultDate.getDate() + 1);
    }
    dateInput.value = defaultDate.toISOString().split('T')[0];
  }

  // Interactive Car Service Diagram (Hotspots + Arrow Callouts)
  const CAR_ZONES = {
    engine: {
      badge: 'ZONE 01 • UNDER THE HOOD',
      title: 'General Service & Engine Diagnostic',
      desc: 'Complete periodic maintenance and computerized OBD-II scanning to keep your engine smooth, responsive, and fuel-efficient.',
      items: [
        'Engine oil & OEM filter replacement',
        'OBD-II ECU fault code & sensor scan',
        'Coolant, brake fluid & 40-point checkup',
      ],
      service: 'General Service',
    },
    electrical: {
      badge: 'ZONE 02 • HEADLIGHTS & WIRING',
      title: 'Electrical Works & Battery Care',
      desc: 'Accurate diagnostics and repair for batteries, alternators, starter motors, headlights, and electronic sensors.',
      items: [
        'Battery health test & replacement',
        'Headlight, fog lamp & wiring fixes',
        'Alternator, starter & power window repair',
      ],
      service: 'Electrical Works',
    },
    ac: {
      badge: 'ZONE 03 • CABIN & COOLING',
      title: 'AC Service & Climate Control',
      desc: 'Stay cool in Chennai traffic with complete AC gas refilling, leak testing, and cooling coil sanitization.',
      items: [
        'AC gas refill & pressure leak check',
        'Cooling coil & condenser cleaning',
        'Blower motor & cabin filter care',
      ],
      service: 'AC Service',
    },
    body: {
      badge: 'ZONE 04 • BODY & PAINT',
      title: 'Tinker & Computerized Painting',
      desc: 'Restore your car’s factory shine with precision dent pulling, bumper repair, and color-matched booth painting.',
      items: [
        'Dent removal & panel alignment',
        'Scratch & bumper scuff repair',
        'Computerized color-matched paint & clear coat',
      ],
      service: 'Tinker & Painting',
    },
    wash: {
      badge: 'ZONE 05 • WHEELS & EXTERIOR',
      title: 'Foam Water Wash & Underbody Care',
      desc: 'High-pressure snow foam wash, underbody mud removal, interior vacuuming, and tyre dressing.',
      items: [
        'High-pressure snow foam exterior wash',
        'Underbody & wheel-arch mud wash',
        'Interior vacuum & dashboard/tyre polish',
      ],
      service: 'Water Wash',
    },
  };

  const zoneBadge = document.getElementById('zoneBadge');
  const zoneTitle = document.getElementById('zoneTitle');
  const zoneDesc = document.getElementById('zoneDesc');
  const zoneList = document.getElementById('zoneList');
  const zoneBookBtn = document.getElementById('zoneBookBtn');

  const selectZone = (zoneKey) => {
    const data = CAR_ZONES[zoneKey];
    if (!data) return;

    document.querySelectorAll('[data-zone]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-zone') === zoneKey);
    });

    if (zoneBadge) zoneBadge.textContent = data.badge;
    if (zoneTitle) zoneTitle.textContent = data.title;
    if (zoneDesc) zoneDesc.textContent = data.desc;
    if (zoneList) {
      zoneList.innerHTML = data.items.map((item) => `<li>${item}</li>`).join('');
    }
    if (zoneBookBtn) {
      zoneBookBtn.setAttribute('data-service', data.service);
      zoneBookBtn.textContent = `Book ${data.service} →`;
    }
  };

  document.querySelectorAll('.hotspot-dot, .arrow-tag, .zone-tab').forEach((el) => {
    el.addEventListener('click', () => {
      selectZone(el.getAttribute('data-zone'));
    });
  });

  if (zoneBookBtn) {
    zoneBookBtn.addEventListener('click', () => {
      const serviceName = zoneBookBtn.getAttribute('data-service');
      const checkboxes = document.querySelectorAll('#serviceCheckboxes input[type="checkbox"]');
      checkboxes.forEach((cb) => {
        if (cb.value === serviceName) cb.checked = true;
      });
      scrollToTarget('#booking');
    });
  }

  // Pre-select service when clicking "Book <Service>" card buttons
  document.querySelectorAll('.service-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceName = btn.getAttribute('data-service');
      const checkboxes = document.querySelectorAll('#serviceCheckboxes input[type="checkbox"]');
      checkboxes.forEach((cb) => {
        if (cb.value === serviceName) {
          cb.checked = true;
        }
      });
      scrollToTarget('#booking');
    });
  });

  // FAQ Accordion
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      const icon = btn.querySelector('.faq-icon');
      if (icon) icon.textContent = isOpen ? '−' : '+';
    });
  });

  // WhatsApp Booking Form submission
  const bookingForm = document.getElementById('bookingForm');
  const feedbackEl = document.getElementById('formFeedback');

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      feedbackEl.textContent = '';
      feedbackEl.className = 'form-feedback';

      const name = document.getElementById('customerName').value.trim();
      const phone = document.getElementById('customerPhone').value.trim();
      const carModel = document.getElementById('carModel').value.trim();
      const fuelType = document.getElementById('fuelType').value;
      const preferredDate = document.getElementById('preferredDate').value;
      const timeSlot = document.getElementById('timeSlot').value;
      const pickupOption = document.getElementById('pickupOption').value;
      const notes = document.getElementById('notes').value.trim();

      const selectedServices = Array.from(
        document.querySelectorAll('#serviceCheckboxes input[type="checkbox"]:checked')
      ).map((cb) => cb.value);

      if (!name || !phone || !carModel) {
        feedbackEl.textContent = 'Please enter your name, mobile number, and car brand/model.';
        feedbackEl.classList.add('error');
        return;
      }

      if (selectedServices.length === 0) {
        feedbackEl.textContent = 'Please select at least one service.';
        feedbackEl.classList.add('error');
        return;
      }

      if (preferredDate) {
        const chosen = new Date(`${preferredDate}T00:00:00`);
        if (chosen.getDay() === 0) {
          feedbackEl.textContent = 'Workshop is closed on Sundays. Please choose Monday–Saturday.';
          feedbackEl.classList.add('error');
          return;
        }
      }

      const lines = [
        '*New Service Booking - Express NextGen Motors*',
        `• *Name:* ${name}`,
        `• *Mobile:* ${phone}`,
        `• *Car:* ${carModel} (${fuelType})`,
        `• *Service(s):* ${selectedServices.join(', ')}`,
        `• *Preferred Date:* ${preferredDate || 'Flexible'}`,
        `• *Time Slot:* ${timeSlot}`,
        `• *Pickup & Drop:* ${pickupOption}`,
      ];

      if (notes) {
        lines.push(`• *Notes:* ${notes}`);
      }

      const message = encodeURIComponent(lines.join('\n'));
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

      feedbackEl.textContent = 'Opening WhatsApp with your booking details...';
      feedbackEl.classList.add('success');

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }
});
