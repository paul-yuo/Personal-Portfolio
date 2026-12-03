function initIntroScreen() {
    const loader = document.getElementById('loader');
    const title = document.querySelector('#loader .loader-title');
    const grow = document.querySelector('#loader .loader-grow');
    if (!loader || !title || !grow) return;

    document.body.style.overflow = 'hidden';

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
                loader.style.display = 'none';
                document.body.style.overflow = '';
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
                loader.style.display = 'none';
                document.body.style.overflow = '';
            }, 1100);
        }, 1100);
    }
}

function initProjectPreviews() {
    const cards = document.querySelectorAll('.project-card');
    if (!cards.length) return;

    const CYCLE_MS = 3200;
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
                urlText.style.opacity = '0.35';
                urlTimerId = setTimeout(() => {
                    urlText.textContent = nextUrl;
                    urlText.style.opacity = '1';
                }, 120);
            }
        }

        function stopCycle() {
            clearTimeout(staggerId);
            clearInterval(timerId);
            timerId = null;
        }

        function startCycle(withStagger = false) {
            stopCycle();
            if (isHovered || !isVisible || document.hidden) return;

            const beginInterval = () => {
                if (isHovered || !isVisible || document.hidden) return;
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
                if (document.hidden) {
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
}

function initCertificateCarousel() {
    const certificateCard = document.querySelector('.certificate-card');
    const certificates = document.querySelector('.certificate-card .certificates');
    const originalItems = document.querySelectorAll('.certificate-card .certificates .item');
    const dots = document.querySelectorAll('.certificate-card .dots li');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');

    if (!certificates || originalItems.length === 0) return;

    const CERT_SLIDE_TRANSITION = 'left 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
    const AUTO_SLIDE_MS = 3000;
    const SAFETY_SNAP_MS = 620;

    const numOriginals = originalItems.length;
    let active = 0;
    let isSliding = false;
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

    function updateDots() {
        const realActive = (active % numOriginals + numOriginals) % numOriginals;
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === realActive);
        });
    }

    function setSliderPosition(smooth = true) {
        const targetItem = allItems[offset + active];
        if (!certificateCard || !targetItem) return;

        if (!smooth) {
            certificates.style.transition = 'none';
        } else {
            certificates.style.transition = CERT_SLIDE_TRANSITION;
        }

        const cardWidth = certificateCard.offsetWidth;
        const imgWidth = targetItem.offsetWidth;
        const imgLeft = targetItem.offsetLeft;

        certificates.style.left = -(imgLeft - (cardWidth / 2) + (imgWidth / 2)) + 'px';

        if (!smooth) {
            certificates.offsetHeight; // Force reflow
            certificates.style.transition = CERT_SLIDE_TRANSITION;
        }
    }

    function slideNext() {
        if (isSliding) return;
        isSliding = true;
        active++;
        updateDots();
        setSliderPosition(true);

        clearTimeout(safetyTimeout);
        safetyTimeout = setTimeout(() => {
            checkInfiniteSnap();
        }, SAFETY_SNAP_MS);
    }

    function slidePrev() {
        if (isSliding) return;
        isSliding = true;
        active--;
        updateDots();
        setSliderPosition(true);

        clearTimeout(safetyTimeout);
        safetyTimeout = setTimeout(() => {
            checkInfiniteSnap();
        }, SAFETY_SNAP_MS);
    }

    function checkInfiniteSnap() {
        if (active >= numOriginals) {
            certificates.style.transition = 'none';
            active = active - numOriginals;
            setSliderPosition(false);
            certificates.offsetHeight;
            certificates.style.transition = CERT_SLIDE_TRANSITION;
        } else if (active < 0) {
            certificates.style.transition = 'none';
            active = active + numOriginals;
            setSliderPosition(false);
            certificates.offsetHeight;
            certificates.style.transition = CERT_SLIDE_TRANSITION;
        }
        isSliding = false;
    }

    certificates.addEventListener('transitionend', (e) => {
        if (e.target !== certificates || e.propertyName !== 'left') return;
        clearTimeout(safetyTimeout);
        checkInfiniteSnap();
    });

    function startAutoSlide() {
        clearInterval(refreshSlider);
        refreshSlider = setInterval(() => {
            slideNext();
        }, AUTO_SLIDE_MS);
    }

    function stopAutoSlide() {
        clearInterval(refreshSlider);
    }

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
            setSliderPosition(true);
            startAutoSlide();
        });
    });

    certificateCard.addEventListener('mouseenter', stopAutoSlide);
    certificateCard.addEventListener('mouseleave', startAutoSlide);

    let touchStartX = 0;
    let touchEndX = 0;

    certificateCard.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        stopAutoSlide();
    }, { passive: true });

    certificateCard.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
        startAutoSlide();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 40;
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

    certificates.querySelectorAll('img').forEach(img => {
        if (!img.complete) {
            img.addEventListener('load', () => setSliderPosition(false));
        }
    });

    setSliderPosition(false);
    updateDots();
    startAutoSlide();
}

function initThemeToggle() {
    const toggleBtn = document.getElementById('themeToggle');
    if (!toggleBtn) return;

    const STORAGE_KEY = 'paul_portfolio_theme';

    function syncButtonState(theme) {
        const isDark = theme === 'dark';
        toggleBtn.setAttribute('aria-checked', String(isDark));
        toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }

    const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    syncButtonState(currentTheme);

    toggleBtn.addEventListener('click', () => {
        const activeTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const nextTheme = activeTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', nextTheme);
        syncButtonState(nextTheme);

        try {
            localStorage.setItem(STORAGE_KEY, nextTheme);
        } catch {
            // Ignore storage errors in restricted environments
        }
    });
}

function initActiveNav() {
    const navLinks = Array.from(document.querySelectorAll('.navbar ul li a[href^="#"]'));
    if (!navLinks.length) return;

    const sectionIds = ['about', 'projects', 'experience', 'contact'];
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

        const firstSection = sections[0];
        if (window.scrollY < 140 && firstSection && firstSection.getBoundingClientRect().top > window.innerHeight * 0.55) {
            setActive(null);
            return;
        }

        const focusY = window.innerHeight * 0.38;
        let current = null;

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

document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initIntroScreen();
    initProjectPreviews();
    initActiveNav();
    initScrollReveal();
    initCopyEmail();
    initCertificateCarousel();
});
