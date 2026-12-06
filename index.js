function initIntroScreen() {
    const INTRO_STORAGE_KEY = 'paul_portfolio_intro_seen';
    const loader = document.getElementById('loader');
    if (!loader) return true;

    const title = loader.querySelector('.loader-title');
    const grow = loader.querySelector('.loader-grow');

    const prefersReducedMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    let alreadySeen = false;
    try {
        alreadySeen = sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
    } catch {
        // Ignore storage errors in restricted environments
    }

    function markIntroSeen() {
        try {
            sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
        } catch {
            // Ignore storage errors in restricted environments
        }
    }

    function finishIntro() {
        loader.style.display = 'none';
        loader.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    if (alreadySeen || prefersReducedMotion || !title || !grow) {
        markIntroSeen();
        finishIntro();
        return true;
    }

    markIntroSeen();
    document.body.style.overflow = 'hidden';

    const safetyUnlockTimer = setTimeout(finishIntro, 3200);

    if (window.gsap) {
        title.style.display = 'block';

        gsap.from(title, {
            duration: 1.2,
            delay: 0.1,
            opacity: 0,
            y: 48,
            filter: 'blur(8px)',
            ease: 'power4.out'
        });

        gsap.to(grow, {
            duration: 1.5,
            delay: 1.1,
            scale: 8,
            ease: 'power2.inOut'
        });

        gsap.to(loader, {
            duration: 1.2,
            delay: 1.3,
            opacity: 0,
            ease: 'power3.inOut',
            onComplete: () => {
                clearTimeout(safetyUnlockTimer);
                finishIntro();
            }
        });
    } else {
        title.style.display = 'block';
        title.style.transition = 'all 1.1s cubic-bezier(0.22, 1, 0.36, 1)';
        title.style.opacity = '0';
        title.style.transform = 'translateY(40px)';
        title.style.filter = 'blur(8px)';

        requestAnimationFrame(() => {
            title.style.opacity = '1';
            title.style.transform = 'translateY(0)';
            title.style.filter = 'blur(0)';
        });

        setTimeout(() => {
            grow.style.transition = 'transform 1.5s cubic-bezier(0.45, 0, 0.55, 1)';
            grow.style.transform = 'scale(8)';

            loader.style.transition = 'opacity 1.1s ease';
            loader.style.opacity = '0';

            setTimeout(() => {
                clearTimeout(safetyUnlockTimer);
                finishIntro();
            }, 1100);
        }, 1100);
    }

    return false;
}

function initHeroEntrance(skipIntroDelay = false) {
    const hero = document.getElementById('home');
    if (!hero) return;

    const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const navbar = document.querySelector('.navbar');
    const headerMeta = document.querySelector('.header-meta');
    const menuToggle = document.getElementById('menuToggle');
    const imgWrapper = hero.querySelector('.hero-img-wrapper');
    const badge = hero.querySelector('.hero-badge');
    const accentLine = hero.querySelector('.hero-accent-line');
    const editorialHeading = hero.querySelector('.hero-editorial');
    const buttons = Array.from(hero.querySelectorAll('.btn-container .btn'));
    const backChars = Array.from(hero.querySelectorAll('.hero-wordmark-back .wordmark-char'));
    const frontChars = Array.from(hero.querySelectorAll('.hero-wordmark-front .wordmark-char'));
    const verticalCols = Array.from(hero.querySelectorAll('.hero-right-vertical .vertical-col'));

    const editorialWords = [];
    if (editorialHeading) {
        const plainText = editorialHeading.textContent.replace(/\s+/g, ' ').trim();
        editorialHeading.setAttribute('aria-label', plainText);

        const spans = Array.from(editorialHeading.querySelectorAll('.copy-strong, .copy-muted'));
        spans.forEach((span) => {
            span.setAttribute('aria-hidden', 'true');
            const words = span.textContent.trim().split(/\s+/).filter(Boolean);
            span.textContent = '';

            words.forEach((word, idx) => {
                if (idx > 0) {
                    span.appendChild(document.createTextNode(' '));
                }
                const mask = document.createElement('span');
                mask.className = 'hero-word-mask';

                const wordEl = document.createElement('span');
                wordEl.className = 'hero-word';
                wordEl.textContent = word;

                mask.appendChild(wordEl);
                span.appendChild(mask);
                editorialWords.push(wordEl);
            });
        });
    }

    const isMobileMenu =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(max-width: 768px)').matches;
    const headerControls = isMobileMenu
        ? [menuToggle].filter(Boolean)
        : [navbar, headerMeta].filter(Boolean);
    const charCount = Math.max(backChars.length, frontChars.length);

    function clearAnimatedStyles() {
        const targets = [
            ...headerControls,
            imgWrapper,
            badge,
            accentLine,
            ...buttons,
            ...verticalCols,
            ...editorialWords,
            ...backChars,
            ...frontChars
        ].filter(Boolean);

        targets.forEach((el) => {
            el.style.removeProperty('opacity');
            el.style.removeProperty('transform');
            el.style.removeProperty('filter');
            el.style.removeProperty('clip-path');
            el.style.removeProperty('transition');
        });
    }

    if (window.gsap) {
        if (headerControls.length) gsap.set(headerControls, { y: -28, opacity: 0 });
        if (imgWrapper) gsap.set(imgWrapper, { y: 34, scale: 1.04, opacity: 0, filter: 'blur(10px)' });
        if (badge) gsap.set(badge, { y: 16, opacity: 0 });
        if (accentLine) gsap.set(accentLine, { scaleX: 0, opacity: 0 });
        if (editorialWords.length) gsap.set(editorialWords, { yPercent: 115 });
        if (buttons.length) gsap.set(buttons, { y: 16, opacity: 0 });
        if (backChars.length) gsap.set(backChars, { yPercent: 115 });
        if (frontChars.length) gsap.set(frontChars, { yPercent: 115 });
        if (verticalCols.length) {
            gsap.set(verticalCols, { clipPath: 'inset(0% 0% 100% 0%)', y: -10, opacity: 0 });
        }

        const tl = gsap.timeline({
            delay: skipIntroDelay ? 0.08 : 1.42,
            onComplete: () => {
                gsap.set(
                    [
                        ...headerControls,
                        imgWrapper,
                        badge,
                        accentLine,
                        ...buttons,
                        ...verticalCols,
                        ...editorialWords,
                        ...backChars,
                        ...frontChars
                    ].filter(Boolean),
                    { clearProps: 'transform,opacity,filter,clipPath' }
                );
            }
        });

        // Stage 1: Centered cutout portrait appears first
        if (imgWrapper) {
            tl.to(imgWrapper, {
                y: 0,
                scale: 1,
                opacity: 1,
                filter: 'blur(0px)',
                duration: 0.9,
                ease: 'power3.out'
            });
        }

        // Stage 2: Top pill navbar and controls drop down cleanly
        if (headerControls.length) {
            tl.to(
                headerControls,
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.55,
                    stagger: 0.08,
                    ease: 'power3.out'
                },
                imgWrapper ? '-=0.48' : 0
            );
        }

        // Stage 3: Giant PAUL wordmark rises character-by-character behind/over torso in lockstep
        tl.addLabel('wordmark', imgWrapper ? '-=0.35' : 0);
        for (let i = 0; i < charCount; i++) {
            const pair = [backChars[i], frontChars[i]].filter(Boolean);
            if (pair.length) {
                tl.to(
                    pair,
                    {
                        yPercent: 0,
                        duration: 0.72,
                        ease: 'power3.out'
                    },
                    `wordmark+=${(i * 0.11).toFixed(2)}`
                );
            }
        }

        // Stage 4: Left badge, horizontal rule, editorial words, and action buttons
        if (badge) {
            tl.to(
                badge,
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.45,
                    ease: 'power3.out'
                },
                'wordmark+=0.18'
            );
        }

        if (accentLine) {
            tl.to(
                accentLine,
                {
                    scaleX: 1,
                    opacity: 1,
                    duration: 0.42,
                    ease: 'power3.out'
                },
                badge ? '-=0.24' : 'wordmark+=0.22'
            );
        }

        if (editorialWords.length) {
            tl.to(
                editorialWords,
                {
                    yPercent: 0,
                    duration: 0.52,
                    stagger: 0.042,
                    ease: 'power3.out'
                },
                '-=0.22'
            );
        }

        if (buttons.length) {
            tl.to(
                buttons,
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.48,
                    stagger: 0.08,
                    ease: 'power3.out'
                },
                '-=0.28'
            );
        }

        // Stage 5: Right vertical typography wipes cleanly top-to-bottom
        if (verticalCols.length) {
            tl.to(
                verticalCols,
                {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    y: 0,
                    opacity: 1,
                    duration: 0.8,
                    stagger: 0.14,
                    ease: 'power2.out'
                },
                'wordmark+=0.34'
            );
        }

        // Safety fail-safe in case backgrounded tab throttles timers
        setTimeout(() => {
            if (tl.isActive()) {
                tl.progress(1);
            }
            clearAnimatedStyles();
        }, 5000);
        return;
    }

    // CSS-only fallback when GSAP is unavailable
    const fadeNodes = [...headerControls, imgWrapper, badge, accentLine, ...buttons, ...verticalCols].filter(Boolean);
    fadeNodes.forEach((el) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(14px)';
    });

    setTimeout(() => {
        fadeNodes.forEach((el, idx) => {
            el.style.transition = `opacity 0.55s ease ${idx * 55}ms, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 55}ms`;
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        });

        setTimeout(clearAnimatedStyles, 1600);
    }, skipIntroDelay ? 60 : 1400);
}

function initProjectPreviews() {
    const cards = document.querySelectorAll('.project-card');
    if (!cards.length) return;

    const CYCLE_MS = 3200;
    const reducedMotionQuery = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : { matches: false };
    const controllers = [];

    cards.forEach((card, cardIdx) => {
        const screens = card.querySelectorAll('.mockup-screen');
        const dots = card.querySelectorAll('.screen-dot');
        const tabs = card.querySelectorAll('.screen-tab');
        const urlText = card.querySelector('.mockup-url-text');

        if (screens.length < 2) return;

        let currentIndex = 0;
        let timerId = null;
        let staggerId = null;
        let urlTimerId = null;
        let isHovered = false;
        let isVisible = true;

        function showScreen(nextIndex) {
            currentIndex = (nextIndex % screens.length + screens.length) % screens.length;

            screens.forEach((screen, i) => {
                screen.classList.toggle('is-active', i === currentIndex);
            });

            dots.forEach((dot, i) => {
                const isActive = i === currentIndex;
                dot.classList.toggle('is-active', isActive);
                dot.setAttribute('aria-pressed', String(isActive));
            });

            tabs.forEach((tab, i) => {
                const isActive = i === currentIndex;
                tab.classList.toggle('is-active', isActive);
                tab.setAttribute('aria-pressed', String(isActive));
            });

            const nextUrl = screens[currentIndex].dataset.url;
            if (urlText && nextUrl) {
                clearTimeout(urlTimerId);
                if (reducedMotionQuery.matches) {
                    urlText.textContent = nextUrl;
                    urlText.style.opacity = '1';
                } else {
                    urlText.style.opacity = '0.35';
                    urlTimerId = setTimeout(() => {
                        urlText.textContent = nextUrl;
                        urlText.style.opacity = '1';
                    }, 120);
                }
            }
        }

        function stopCycle() {
            clearTimeout(staggerId);
            clearInterval(timerId);
            timerId = null;
        }

        function startCycle(withStagger = false) {
            stopCycle();
            if (reducedMotionQuery.matches || isHovered || !isVisible || document.hidden) return;

            const beginInterval = () => {
                if (reducedMotionQuery.matches || isHovered || !isVisible || document.hidden) return;
                timerId = setInterval(() => {
                    showScreen(currentIndex + 1);
                }, CYCLE_MS);
            };

            if (withStagger && cardIdx > 0) {
                staggerId = setTimeout(beginInterval, cardIdx * 750);
            } else {
                beginInterval();
            }
        }

        dots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                showScreen(idx);
                startCycle(false);
            });
        });

        tabs.forEach((tab, idx) => {
            tab.addEventListener('click', () => {
                showScreen(idx);
                startCycle(false);
            });
        });

        card.addEventListener('mouseenter', () => {
            isHovered = true;
            stopCycle();
        });

        card.addEventListener('mouseleave', () => {
            isHovered = false;
            startCycle(false);
        });

        card.addEventListener('focusin', () => {
            isHovered = true;
            stopCycle();
        });

        card.addEventListener('focusout', (e) => {
            if (!card.contains(e.relatedTarget)) {
                isHovered = false;
                startCycle(false);
            }
        });

        controllers.push({
            card,
            setVisible: (visible) => {
                isVisible = visible;
                if (visible) {
                    startCycle(false);
                } else {
                    stopCycle();
                }
            },
            syncVisibility: () => {
                if (document.hidden || reducedMotionQuery.matches) {
                    stopCycle();
                } else {
                    startCycle(false);
                }
            }
        });

        startCycle(true);
    });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                const ctrl = controllers.find((c) => c.card === entry.target);
                if (ctrl) {
                    ctrl.setVisible(entry.isIntersecting);
                }
            });
        }, { threshold: 0.15 });

        controllers.forEach((ctrl) => observer.observe(ctrl.card));
    }

    document.addEventListener('visibilitychange', () => {
        controllers.forEach((ctrl) => ctrl.syncVisibility());
    });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
        reducedMotionQuery.addEventListener('change', () => {
            controllers.forEach((ctrl) => ctrl.syncVisibility());
        });
    }
}

function initCertificateCarousel() {
    const certificateCard = document.querySelector('.certificate-card');
    const certificates = document.querySelector('.certificate-card .certificates');
    const originalItems = document.querySelectorAll('.certificate-card .certificates .item');
    const dots = document.querySelectorAll('.certificate-card .dots li');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');

    const lightbox = document.getElementById('certLightbox');
    const lightboxImg = document.getElementById('certLightboxImg');
    const lightboxCaption = document.getElementById('certLightboxCaption');
    const lightboxClose = document.getElementById('certLightboxClose');

    if (!certificates || originalItems.length === 0) return;

    const CERT_SLIDE_TRANSITION = 'left 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
    const AUTO_SLIDE_MS = 3000;
    const SAFETY_SNAP_MS = 620;

    const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const numOriginals = originalItems.length;
    let active = 0;
    let isSliding = false;
    let isHovered = false;
    let isInViewport = true;
    let isLightboxOpen = false;
    let lastTriggerEl = null;
    let didSwipe = false;
    let refreshSlider = null;
    let safetyTimeout = null;

    // Clone 2 items at start and 2 items at end for seamless continuous looping
    const cloneCount = 2;
    const firstClones = [];
    const lastClones = [];

    for (let i = 0; i < cloneCount; i++) {
        const firstClone = originalItems[i % numOriginals].cloneNode(true);
        firstClone.classList.add('clone-item');
        firstClones.push(firstClone);

        const lastIndex = (numOriginals - 1 - i + numOriginals) % numOriginals;
        const lastClone = originalItems[lastIndex].cloneNode(true);
        lastClone.classList.add('clone-item');
        lastClones.unshift(lastClone);
    }

    lastClones.forEach(clone => certificates.prepend(clone));
    firstClones.forEach(clone => certificates.append(clone));

    const allItems = certificates.querySelectorAll('.item');
    const offset = cloneCount;

    allItems.forEach((item) => {
        const img = item.querySelector('img');
        if (!item.hasAttribute('tabindex')) {
            item.setAttribute('tabindex', '0');
        }
        if (!item.hasAttribute('role')) {
            item.setAttribute('role', 'button');
        }
        if (img && img.alt && !item.hasAttribute('aria-label')) {
            item.setAttribute('aria-label', `View certificate: ${img.alt}`);
        }
    });

    function updateDots() {
        const realActive = (active % numOriginals + numOriginals) % numOriginals;
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === realActive);
        });
    }

    function updateActiveItems() {
        const realActive = (active % numOriginals + numOriginals) % numOriginals;
        allItems.forEach((item, idx) => {
            const logicalIdx = ((idx - offset) % numOriginals + numOriginals) % numOriginals;
            item.classList.toggle('is-active', logicalIdx === realActive);
        });
    }

    function setSliderPosition(smooth = true) {
        const targetItem = allItems[offset + active];
        if (!certificateCard || !targetItem) return;

        const useSmooth = smooth && !prefersReducedMotion;

        if (!useSmooth) {
            certificates.classList.add('is-snapping');
            certificates.style.transition = 'none';
        } else {
            certificates.style.transition = CERT_SLIDE_TRANSITION;
        }

        const cardWidth = certificateCard.offsetWidth;
        const imgWidth = targetItem.offsetWidth;
        const imgLeft = targetItem.offsetLeft;

        certificates.style.left = -(imgLeft - (cardWidth / 2) + (imgWidth / 2)) + 'px';

        if (!useSmooth) {
            certificates.offsetHeight; // Force reflow
            certificates.classList.remove('is-snapping');
            certificates.style.transition = prefersReducedMotion ? 'none' : CERT_SLIDE_TRANSITION;
        }
    }

    function slideNext() {
        if (isSliding) return;
        if (prefersReducedMotion) {
            active++;
            updateDots();
            updateActiveItems();
            setSliderPosition(false);
            checkInfiniteSnap();
            return;
        }
        isSliding = true;
        active++;
        updateDots();
        updateActiveItems();
        setSliderPosition(true);

        clearTimeout(safetyTimeout);
        safetyTimeout = setTimeout(() => {
            checkInfiniteSnap();
        }, SAFETY_SNAP_MS);
    }

    function slidePrev() {
        if (isSliding) return;
        if (prefersReducedMotion) {
            active--;
            updateDots();
            updateActiveItems();
            setSliderPosition(false);
            checkInfiniteSnap();
            return;
        }
        isSliding = true;
        active--;
        updateDots();
        updateActiveItems();
        setSliderPosition(true);

        clearTimeout(safetyTimeout);
        safetyTimeout = setTimeout(() => {
            checkInfiniteSnap();
        }, SAFETY_SNAP_MS);
    }

    function checkInfiniteSnap() {
        if (active >= numOriginals) {
            certificates.classList.add('is-snapping');
            certificates.style.transition = 'none';
            active = active - numOriginals;
            setSliderPosition(false);
            updateActiveItems();
            certificates.offsetHeight;
            certificates.classList.remove('is-snapping');
            certificates.style.transition = prefersReducedMotion ? 'none' : CERT_SLIDE_TRANSITION;
        } else if (active < 0) {
            certificates.classList.add('is-snapping');
            certificates.style.transition = 'none';
            active = active + numOriginals;
            setSliderPosition(false);
            updateActiveItems();
            certificates.offsetHeight;
            certificates.classList.remove('is-snapping');
            certificates.style.transition = prefersReducedMotion ? 'none' : CERT_SLIDE_TRANSITION;
        }
        isSliding = false;
    }

    certificates.addEventListener('transitionend', (e) => {
        if (e.target !== certificates || e.propertyName !== 'left') return;
        clearTimeout(safetyTimeout);
        checkInfiniteSnap();
    });

    function stopAutoSlide() {
        clearInterval(refreshSlider);
        refreshSlider = null;
    }

    function startAutoSlide() {
        stopAutoSlide();
        if (prefersReducedMotion || isLightboxOpen || isHovered || !isInViewport || document.hidden) return;
        refreshSlider = setInterval(() => {
            slideNext();
        }, AUTO_SLIDE_MS);
    }

    function openLightbox(itemEl) {
        if (!lightbox || !lightboxImg) return;
        const img = itemEl.querySelector('img');
        if (!img) return;

        lastTriggerEl = itemEl;
        isLightboxOpen = true;
        stopAutoSlide();

        lightboxImg.src = img.getAttribute('src') || img.src;
        lightboxImg.alt = img.alt || 'Certificate preview';
        if (lightboxCaption) {
            lightboxCaption.textContent = img.alt || '';
        }

        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        if (lightboxClose) {
            lightboxClose.focus({ preventScroll: true });
        }
    }

    function closeLightbox() {
        if (!lightbox || !isLightboxOpen) return;

        isLightboxOpen = false;
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';

        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
            lastTriggerEl.focus({ preventScroll: true });
        }
        lastTriggerEl = null;

        startAutoSlide();
    }

    certificates.addEventListener('click', (e) => {
        if (didSwipe) {
            didSwipe = false;
            return;
        }
        const clickedItem = e.target.closest('.item');
        if (!clickedItem || !certificates.contains(clickedItem)) return;
        openLightbox(clickedItem);
    });

    certificates.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const focusedItem = e.target.closest('.item');
        if (!focusedItem || !certificates.contains(focusedItem)) return;
        e.preventDefault();
        openLightbox(focusedItem);
    });

    if (lightboxClose) {
        lightboxClose.addEventListener('click', () => {
            closeLightbox();
        });
    }

    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (!isLightboxOpen) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            closeLightbox();
        } else if (e.key === 'Tab' && lightboxClose) {
            e.preventDefault();
            lightboxClose.focus({ preventScroll: true });
        }
    });

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            slideNext();
            startAutoSlide();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            slidePrev();
            startAutoSlide();
        });
    }

    dots.forEach((li, key) => {
        li.addEventListener('click', () => {
            if (isSliding) return;
            active = key;
            updateDots();
            updateActiveItems();
            setSliderPosition(!prefersReducedMotion);
            startAutoSlide();
        });
    });

    certificateCard.addEventListener('mouseenter', () => {
        isHovered = true;
        stopAutoSlide();
    });

    certificateCard.addEventListener('mouseleave', () => {
        isHovered = false;
        if (!isLightboxOpen) {
            startAutoSlide();
        }
    });

    certificateCard.addEventListener('scroll', () => {
        if (certificateCard.scrollLeft !== 0) {
            certificateCard.scrollLeft = 0;
        }
    });

    certificateCard.addEventListener('focusin', (e) => {
        isHovered = true;
        stopAutoSlide();
        if (certificateCard.scrollLeft !== 0) {
            certificateCard.scrollLeft = 0;
        }
        const focusedItem = e.target.closest('.item');
        if (focusedItem && certificates.contains(focusedItem)) {
            const idx = Array.from(allItems).indexOf(focusedItem);
            if (idx !== -1 && idx - offset !== active) {
                active = idx - offset;
                updateDots();
                updateActiveItems();
                setSliderPosition(false);
            }
        }
    });

    certificateCard.addEventListener('focusout', (e) => {
        if (!certificateCard.contains(e.relatedTarget)) {
            isHovered = false;
            if (!isLightboxOpen) {
                checkInfiniteSnap();
                startAutoSlide();
            }
        }
    });

    let touchStartX = 0;
    let touchEndX = 0;

    certificateCard.addEventListener('touchstart', (e) => {
        didSwipe = false;
        touchStartX = e.changedTouches[0].screenX;
        isHovered = true;
        stopAutoSlide();
    }, { passive: true });

    certificateCard.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        isHovered = false;
        handleSwipe();
        if (!isLightboxOpen) {
            startAutoSlide();
        }
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 40;
        if (Math.abs(touchEndX - touchStartX) > 14) {
            didSwipe = true;
        }
        if (touchEndX < touchStartX - swipeThreshold) {
            slideNext();
        } else if (touchEndX > touchStartX + swipeThreshold) {
            slidePrev();
        }
    }

    function handleResize() {
        setSliderPosition(false);
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('load', () => {
        setSliderPosition(false);
        startAutoSlide();
    });

    if ('IntersectionObserver' in window) {
        const cardObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.target === certificateCard) {
                        isInViewport = entry.isIntersecting;
                        if (isInViewport && !isLightboxOpen) {
                            startAutoSlide();
                        } else {
                            stopAutoSlide();
                        }
                    }
                });
            },
            { threshold: 0.15 }
        );
        cardObserver.observe(certificateCard);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopAutoSlide();
        } else if (!isLightboxOpen) {
            startAutoSlide();
        }
    });

    certificates.querySelectorAll('img').forEach(img => {
        if (!img.complete) {
            img.addEventListener('load', () => setSliderPosition(false));
        }
    });

    setSliderPosition(false);
    updateDots();
    updateActiveItems();
    startAutoSlide();
}

function initMobileSidebar() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('mobileSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (!menuToggle || !sidebar || !overlay) return;

    const navLinks = sidebar.querySelectorAll('.navbar a');
    const contactCta = sidebar.querySelector('.header-cta-btn');
    const mobileQuery =
        typeof window.matchMedia === 'function'
            ? window.matchMedia('(max-width: 768px)')
            : null;

    function setSidebarOpen(open) {
        const isOpen = Boolean(open);
        menuToggle.classList.toggle('is-open', isOpen);
        sidebar.classList.toggle('is-open', isOpen);
        overlay.classList.toggle('is-open', isOpen);
        document.documentElement.classList.toggle('sidebar-open', isOpen);
        document.body.classList.toggle('sidebar-open', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        overlay.setAttribute('aria-hidden', String(!isOpen));
    }

    menuToggle.addEventListener('click', () => {
        setSidebarOpen(!sidebar.classList.contains('is-open'));
    });

    overlay.addEventListener('click', () => {
        setSidebarOpen(false);
    });

    const closeOnMobileSelect = () => {
        if (!mobileQuery || mobileQuery.matches) {
            setSidebarOpen(false);
        }
    };

    navLinks.forEach((link) => {
        link.addEventListener('click', closeOnMobileSelect);
    });

    if (contactCta) {
        contactCta.addEventListener('click', closeOnMobileSelect);
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
            setSidebarOpen(false);
            menuToggle.focus();
        }
    });

    if (mobileQuery) {
        const handleViewportChange = (e) => {
            if (!e.matches) {
                setSidebarOpen(false);
            }
        };

        if (typeof mobileQuery.addEventListener === 'function') {
            mobileQuery.addEventListener('change', handleViewportChange);
        } else if (typeof mobileQuery.addListener === 'function') {
            mobileQuery.addListener(handleViewportChange);
        }
    }
}

function initThemeToggle() {
    const toggleBtn = document.getElementById('themeToggle');
    if (!toggleBtn) return;

    const STORAGE_KEY = 'paul_portfolio_theme';
    let activeTransition = null;

    function syncButtonState(theme) {
        const isDark = theme === 'dark';
        toggleBtn.setAttribute('aria-checked', String(isDark));
        toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        syncButtonState(theme);

        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // Ignore storage errors in restricted environments
        }
    }

    const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    syncButtonState(currentTheme);

    toggleBtn.addEventListener('click', (event) => {
        const activeTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const nextTheme = activeTheme === 'dark' ? 'light' : 'dark';

        const prefersReducedMotion =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (typeof document.startViewTransition !== 'function' || prefersReducedMotion) {
            applyTheme(nextTheme);
            return;
        }

        if (activeTransition && typeof activeTransition.skipTransition === 'function') {
            activeTransition.skipTransition();
        }

        const rect = toggleBtn.getBoundingClientRect();
        const originX =
            event && typeof event.clientX === 'number' && event.clientX > 0
                ? event.clientX
                : rect.left + rect.width / 2;
        const originY =
            event && typeof event.clientY === 'number' && event.clientY > 0
                ? event.clientY
                : rect.top + rect.height / 2;

        const maxX = Math.max(originX, window.innerWidth - originX);
        const maxY = Math.max(originY, window.innerHeight - originY);
        const endRadius = Math.hypot(maxX, maxY);

        const transition = document.startViewTransition(() => {
            document.documentElement.classList.add('is-theme-transitioning');
            applyTheme(nextTheme);
        });

        activeTransition = transition;

        transition.ready
            .then(() => {
                document.documentElement.animate(
                    {
                        clipPath: [
                            `circle(0px at ${originX}px ${originY}px)`,
                            `circle(${endRadius}px at ${originX}px ${originY}px)`
                        ]
                    },
                    {
                        duration: 620,
                        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                        pseudoElement: '::view-transition-new(root)'
                    }
                );
            })
            .catch(() => {
                // Fallback safely if View Transition animation is interrupted
            });

        transition.finished
            .catch(() => {})
            .finally(() => {
                document.documentElement.classList.remove('is-theme-transitioning');
                if (activeTransition === transition) {
                    activeTransition = null;
                }
            });
    });
}

function initActiveNav() {
    const navLinks = Array.from(document.querySelectorAll('.navbar ul li a[href^="#"]'));
    if (!navLinks.length) return;

    const sectionIds = ['home', 'about', 'projects', 'experience', 'contact'];
    const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    if (!sections.length) return;

    let activeId = null;
    let rafPending = false;

    function setActive(id) {
        if (activeId === id) return;
        activeId = id;

        navLinks.forEach((link) => {
            const matches = id !== null && link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
            if (matches) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function updateActiveSectionFromScroll() {
        const scrollBottom = window.innerHeight + window.scrollY;
        const docHeight = document.documentElement.scrollHeight;

        if (scrollBottom >= docHeight - 40) {
            setActive('contact');
            return;
        }

        const aboutSection = document.getElementById('about');
        if (window.scrollY < 140 && aboutSection && aboutSection.getBoundingClientRect().top > window.innerHeight * 0.55) {
            setActive('home');
            return;
        }

        const focusY = window.innerHeight * 0.38;
        let current = 'home';

        for (const section of sections) {
            const rect = section.getBoundingClientRect();
            if (rect.top <= focusY) {
                current = section.id;
            }
        }

        setActive(current);
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            () => {
                updateActiveSectionFromScroll();
            },
            {
                rootMargin: '-25% 0px -55% 0px',
                threshold: [0, 0.2, 0.5]
            }
        );

        sections.forEach((section) => observer.observe(section));
    }

    window.addEventListener(
        'scroll',
        () => {
            if (rafPending) return;
            rafPending = true;
            requestAnimationFrame(() => {
                rafPending = false;
                updateActiveSectionFromScroll();
            });
        },
        { passive: true }
    );

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            const targetId = (link.getAttribute('href') || '').slice(1);
            if (targetId) setActive(targetId);
        });
    });

    updateActiveSectionFromScroll();
}

function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal-on-scroll');
    if (!targets.length) return;

    const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revealAll = () => {
        targets.forEach((el) => el.classList.add('is-revealed'));
    };

    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
        revealAll();
        return;
    }

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    obs.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.05,
            rootMargin: '0px 0px -24px 0px'
        }
    );

    targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
            el.classList.add('is-revealed');
        } else {
            observer.observe(el);
        }
    });
}

function initExperienceAnimations() {
    const section = document.getElementById('experience');
    if (!section) return;

    const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const sectionIndex = section.querySelector('.section-index');
    const heading = section.querySelector('h2');
    const certCard = section.querySelector('.certificate-card');
    const badgesCard = section.querySelector('.badges-card');
    const badgeItems = Array.from(section.querySelectorAll('.badge-item'));
    const toolCard = section.querySelector('.tool-card');
    const toolItems = Array.from(section.querySelectorAll('.tool-item'));

    const headerEls = [sectionIndex, heading].filter(Boolean);
    const animMap = new Map();

    function setInitialState(el, props) {
        if (!el) return;
        if (window.gsap) {
            gsap.set(el, props);
        } else {
            el.style.opacity = '0';
            el.style.transform = `translateY(${props.y || 18}px)`;
        }
    }

    function clearInline(els) {
        if (window.gsap) {
            gsap.set(els.filter(Boolean), { clearProps: 'transform,opacity' });
        } else {
            els.filter(Boolean).forEach((el) => {
                el.style.removeProperty('opacity');
                el.style.removeProperty('transform');
                el.style.removeProperty('transition');
            });
        }
    }

    function runHeaderShowcaseAnim() {
        const all = [...headerEls, certCard].filter(Boolean);
        if (!all.length) return;

        if (window.gsap) {
            const tl = gsap.timeline({ onComplete: () => clearInline(all) });
            if (headerEls.length) {
                tl.to(headerEls, { y: 0, opacity: 1, duration: 0.58, stagger: 0.08, ease: 'power3.out' });
            }
            if (certCard) {
                tl.to(
                    certCard,
                    { y: 0, scale: 1, opacity: 1, duration: 0.68, ease: 'power3.out' },
                    headerEls.length ? '-=0.34' : 0
                );
            }
        } else {
            all.forEach((el, idx) => {
                el.style.transition = `opacity 0.55s ease ${idx * 70}ms, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 70}ms`;
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            });
            setTimeout(() => clearInline(all), 900);
        }
    }

    function runBadgesAnim() {
        const all = [badgesCard, ...badgeItems].filter(Boolean);
        if (!all.length) return;

        if (window.gsap) {
            const tl = gsap.timeline({ onComplete: () => clearInline(all) });
            if (badgesCard) {
                tl.to(badgesCard, { y: 0, opacity: 1, duration: 0.56, ease: 'power3.out' });
            }
            if (badgeItems.length) {
                tl.to(
                    badgeItems,
                    { y: 0, scale: 1, opacity: 1, duration: 0.5, stagger: 0.09, ease: 'power3.out' },
                    badgesCard ? '-=0.3' : 0
                );
            }
        } else {
            all.forEach((el, idx) => {
                el.style.transition = `opacity 0.5s ease ${idx * 65}ms, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 65}ms`;
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            });
            setTimeout(() => clearInline(all), 900);
        }
    }

    function runToolkitAnim() {
        const all = [toolCard, ...toolItems].filter(Boolean);
        if (!all.length) return;

        if (window.gsap) {
            const tl = gsap.timeline({ onComplete: () => clearInline(all) });
            if (toolCard) {
                tl.to(toolCard, { y: 0, opacity: 1, duration: 0.56, ease: 'power3.out' });
            }
            if (toolItems.length) {
                tl.to(
                    toolItems,
                    { y: 0, scale: 1, opacity: 1, duration: 0.46, stagger: 0.055, ease: 'back.out(1.35)' },
                    toolCard ? '-=0.3' : 0
                );
            }
        } else {
            all.forEach((el, idx) => {
                el.style.transition = `opacity 0.48s ease ${idx * 50}ms, transform 0.48s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 50}ms`;
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            });
            setTimeout(() => clearInline(all), 900);
        }
    }

    const showcaseTarget = certCard || section;
    if (showcaseTarget) {
        if (showcaseTarget.getBoundingClientRect().top >= window.innerHeight * 0.95) {
            headerEls.forEach((el) => setInitialState(el, { y: 20, opacity: 0 }));
            if (certCard) setInitialState(certCard, { y: 28, scale: 0.985, opacity: 0 });
            animMap.set(showcaseTarget, runHeaderShowcaseAnim);
        }
    }

    if (badgesCard) {
        if (badgesCard.getBoundingClientRect().top >= window.innerHeight * 0.95) {
            setInitialState(badgesCard, { y: 24, opacity: 0 });
            badgeItems.forEach((el) => setInitialState(el, { y: 18, scale: 0.96, opacity: 0 }));
            animMap.set(badgesCard, runBadgesAnim);
        }
    }

    if (toolCard) {
        if (toolCard.getBoundingClientRect().top >= window.innerHeight * 0.95) {
            setInitialState(toolCard, { y: 24, opacity: 0 });
            toolItems.forEach((el) => setInitialState(el, { y: 14, scale: 0.92, opacity: 0 }));
            animMap.set(toolCard, runToolkitAnim);
        }
    }

    if (!animMap.size) return;

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const runner = animMap.get(entry.target);
                if (runner) {
                    runner();
                    animMap.delete(entry.target);
                }
                obs.unobserve(entry.target);
            });
        },
        {
            threshold: 0.12,
            rootMargin: '0px 0px -24px 0px'
        }
    );

    animMap.forEach((_, target) => observer.observe(target));
}

function initCopyEmail() {
    const btn = document.getElementById('copyEmailBtn');
    if (!btn) return;

    const textEl = btn.querySelector('.copy-email-text');
    const trailingIcon = btn.querySelector('.copy-email-trailing');
    const email = btn.dataset.email || (textEl ? textEl.textContent.trim() : '');
    if (!email || !textEl) return;

    const originalText = email;
    let resetTimer = null;

    function fallbackCopy(value) {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        let copied = false;
        try {
            copied = document.execCommand('copy');
        } catch {
            copied = false;
        }
        document.body.removeChild(textarea);
        return copied;
    }

    async function copyToClipboard(value) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            try {
                await navigator.clipboard.writeText(value);
                return true;
            } catch {
                return fallbackCopy(value);
            }
        }
        return fallbackCopy(value);
    }

    btn.addEventListener('click', async () => {
        const ok = await copyToClipboard(email);
        if (!ok) return;

        clearTimeout(resetTimer);
        btn.classList.add('is-copied');
        textEl.textContent = 'Copied to clipboard!';
        if (trailingIcon) {
            trailingIcon.className = 'fa-solid fa-check copy-email-trailing';
        }

        resetTimer = setTimeout(() => {
            btn.classList.remove('is-copied');
            textEl.textContent = originalText;
            if (trailingIcon) {
                trailingIcon.className = 'fa-regular fa-copy copy-email-trailing';
            }
        }, 2000);
    });
}

function initResumeModal() {
    const modal = document.getElementById('resumeModal');
    if (!modal) return;

    const closeBtn = document.getElementById('resumeModalClose');
    const printBtn = document.getElementById('resumePrintBtn');
    const triggers = document.querySelectorAll('#openResumeBtn, [data-open-resume]');
    let lastTriggerEl = null;

    function openModal(trigger) {
        lastTriggerEl = trigger || document.activeElement;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        if (closeBtn) {
            closeBtn.focus({ preventScroll: true });
        }
    }

    function closeModal() {
        if (!modal.classList.contains('is-open')) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
            lastTriggerEl.focus({ preventScroll: true });
        }
        lastTriggerEl = null;
    }

    triggers.forEach((btn) => {
        btn.addEventListener('click', () => openModal(btn));
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    if (printBtn) {
        printBtn.addEventListener('click', () => {
            window.print();
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
            e.preventDefault();
            closeModal();
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileSidebar();
    const introSkipped = initIntroScreen();
    initHeroEntrance(introSkipped);
    initProjectPreviews();
    initActiveNav();
    initScrollReveal();
    initExperienceAnimations();
    initCopyEmail();
    initCertificateCarousel();
    initResumeModal();
});
