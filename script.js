/* ===================================================
   MAA DENTAL CLINIC — Interactive JavaScript
   Handles: Navigation, Reviews Carousel, Scroll Reveal
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. NAVBAR — Scroll Effect & Active Links
  // ==========================================
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('section[id]');

  function handleNavScroll() {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active link highlighting
    let currentSection = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();


  // ==========================================
  // 2. MOBILE NAV — Hamburger Toggle
  // ==========================================
  const hamburger = document.getElementById('nav-hamburger');
  const mobileMenu = document.getElementById('nav-mobile-menu');
  const mobileOverlay = document.getElementById('nav-mobile-overlay');
  let menuOpen = false;

  function toggleMobileMenu() {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('open', menuOpen);
    mobileOverlay.classList.toggle('open', menuOpen);
    
    // Animate hamburger
    const spans = hamburger.querySelectorAll('span');
    if (menuOpen) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      document.body.style.overflow = 'hidden';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity = '1';
      spans[2].style.transform = '';
      document.body.style.overflow = '';
    }
  }

  function closeMobileMenu() {
    if (menuOpen) toggleMobileMenu();
  }

  hamburger.addEventListener('click', toggleMobileMenu);
  mobileOverlay.addEventListener('click', closeMobileMenu);

  // Close mobile menu on link click
  mobileMenu.querySelectorAll('a:not(.btn)').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });


  // ==========================================
  // 3. REVIEWS CAROUSEL
  // ==========================================
  const track = document.getElementById('reviews-track');
  const prevBtn = document.getElementById('review-prev');
  const nextBtn = document.getElementById('review-next');
  const dotsContainer = document.getElementById('reviews-dots');
  const cards = track.querySelectorAll('.review-card');
  
  let currentIndex = 0;
  let cardsPerView = getCardsPerView();
  let totalDots = Math.max(1, cards.length - cardsPerView + 1);
  let autoplayInterval;

  function getCardsPerView() {
    const w = window.innerWidth;
    if (w <= 640) return 1;
    if (w <= 1024) return 2;
    return 3;
  }

  function createDots() {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalDots; i++) {
      const dot = document.createElement('button');
      dot.className = `dot${i === 0 ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Go to review ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateDots() {
    const dots = dotsContainer.querySelectorAll('.dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function goToSlide(index) {
    currentIndex = Math.max(0, Math.min(index, totalDots - 1));
    const cardWidth = cards[0].offsetWidth + 24; // card width + gap
    track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
    updateDots();
  }

  function nextSlide() {
    if (currentIndex < totalDots - 1) {
      goToSlide(currentIndex + 1);
    } else {
      goToSlide(0);
    }
  }

  function prevSlide() {
    if (currentIndex > 0) {
      goToSlide(currentIndex - 1);
    } else {
      goToSlide(totalDots - 1);
    }
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayInterval = setInterval(nextSlide, 5000);
  }

  function stopAutoplay() {
    if (autoplayInterval) clearInterval(autoplayInterval);
  }

  // Init carousel
  createDots();
  startAutoplay();

  prevBtn.addEventListener('click', () => {
    prevSlide();
    stopAutoplay();
    startAutoplay();
  });

  nextBtn.addEventListener('click', () => {
    nextSlide();
    stopAutoplay();
    startAutoplay();
  });

  // Touch / Swipe support
  let touchStartX = 0;
  let touchEndX = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    stopAutoplay();
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    startAutoplay();
  }, { passive: true });

  // Recalculate on resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      cardsPerView = getCardsPerView();
      totalDots = Math.max(1, cards.length - cardsPerView + 1);
      currentIndex = Math.min(currentIndex, totalDots - 1);
      createDots();
      goToSlide(currentIndex);
    }, 200);
  });


  // ==========================================
  // 4. SCROLL REVEAL ANIMATION
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));


  // ==========================================
  // 5. SMOOTH SCROLL for nav links
  // ==========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

});


// ==========================================
// 6. CERTIFICATE LIGHTBOX
// ==========================================
const certData = {
  'cert-registration': {
    src: 'images/cert-registration.png',
    caption: 'Gujarat State Dental Council — Certificate of Registration · Reg. No. A-13435 · Dr. Mihir R. Patel'
  },
  'cert-mds': {
    src: 'images/cert-mds.png',
    caption: 'Gujarat University — Master of Dental Surgery (Periodontology) · AMC Dental College · Conferred January 2022'
  }
};

function openLightbox(certKey) {
  const lb = document.getElementById('cert-lightbox');
  const img = document.getElementById('cert-lightbox-img');
  const caption = document.getElementById('cert-lightbox-caption');
  const data = certData[certKey];
  if (!data || !lb) return;

  img.src = data.src;
  img.alt = data.caption;
  caption.textContent = data.caption;
  lb.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox(e) {
  // Close on backdrop click or explicit call (no event)
  if (e && e.target !== document.getElementById('cert-lightbox')) return;
  const lb = document.getElementById('cert-lightbox');
  if (!lb) return;
  lb.classList.remove('active');
  document.body.style.overflow = '';
}

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});


// ==========================================
// 7. CLINIC GALLERY LIGHTBOX & SLIDESHOW
// ==========================================
const galleryImages = [
  {
    src: 'images/clinic-chair-1.jpg',
    caption: 'Consultation Room — Advanced dental chair unit equipped with interactive digital X-ray display.'
  },
  {
    src: 'images/clinic-chair-2.jpg',
    caption: 'Treatment Room — Secondary advanced chair unit (Everest) optimizing treatment efficiency.'
  },
  {
    src: 'images/implant-equipment.jpg',
    caption: 'Advanced Implantology Equipment — COXO surgical motor unit and premium Osstem TS SA implant kits.'
  },
  {
    src: 'images/surgical-instruments.jpg',
    caption: '100% Sterile Instrumentation — Class-leading surgical cassette setups, bone grafts (Healiguide & Novabone).'
  },
  {
    src: 'images/endodontic-materials.jpg',
    caption: 'Rotary Endodontics & Apex Locator — Advanced Neoendo file systems and rotary motor for precise root canals.'
  }
];

let currentGalleryIndex = 0;

function openGalleryLightbox(index) {
  const lb = document.getElementById('gallery-lightbox');
  const img = document.getElementById('gallery-lightbox-img');
  const caption = document.getElementById('gallery-lightbox-caption');
  if (!lb || !img || !caption) return;

  currentGalleryIndex = index;
  img.src = galleryImages[index].src;
  img.alt = galleryImages[index].caption;
  caption.textContent = galleryImages[index].caption;
  
  lb.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeGalleryLightbox(e) {
  // Close on backdrop click or explicit close button
  if (e && e.target !== document.getElementById('gallery-lightbox') && e.target !== document.getElementById('gallery-lightbox-inner')) return;
  const lb = document.getElementById('gallery-lightbox');
  if (!lb) return;
  lb.classList.remove('active');
  document.body.style.overflow = '';
}

function navigateGallery(direction) {
  currentGalleryIndex = (currentGalleryIndex + direction + galleryImages.length) % galleryImages.length;
  const img = document.getElementById('gallery-lightbox-img');
  const caption = document.getElementById('gallery-lightbox-caption');
  if (img && caption) {
    img.style.opacity = '0';
    setTimeout(() => {
      img.src = galleryImages[currentGalleryIndex].src;
      img.alt = galleryImages[currentGalleryIndex].caption;
      caption.textContent = galleryImages[currentGalleryIndex].caption;
      img.style.opacity = '1';
    }, 150);
  }
}

// Keyboard navigation for both lightboxes
document.addEventListener('keydown', (e) => {
  const certLb = document.getElementById('cert-lightbox');
  const galleryLb = document.getElementById('gallery-lightbox');

  if (certLb && certLb.classList.contains('active')) {
    if (e.key === 'Escape') closeLightbox();
  }

  if (galleryLb && galleryLb.classList.contains('active')) {
    if (e.key === 'ArrowRight') navigateGallery(1);
    if (e.key === 'ArrowLeft') navigateGallery(-1);
    if (e.key === 'Escape') closeGalleryLightbox();
  }
});


