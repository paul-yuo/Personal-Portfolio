function initMinimalIntro() {
    const loader = document.getElementById('loader');
    const title = document.querySelector('#loader .loader-title');
    const grow = document.querySelector('#loader .loader-grow');
    if (!loader || !title || !grow) return;

    // Prevent scrolling while the intro sequence plays
    document.body.style.overflow = 'hidden';

    if (window.gsap) {
        title.style.display = 'block';

        gsap.from(title, {
            duration: 1.1,
            delay: 0.05,
            opacity: 0,
            y: 36,
            filter: 'blur(8px)',
            ease: 'power3.out'
        });

        gsap.to(grow, {
            duration: 1.2,
            delay: 0.65,
            scale: 4,
            opacity: 0,
            ease: 'power2.inOut'
        });

        gsap.to(loader, {
            duration: 0.9,
            delay: 1.1,
            opacity: 0,
            ease: 'power3.inOut',
            onComplete: () => {
                loader.style.display = 'none';
                document.body.style.overflow = '';
            }
        });
    } else {
        // Fallback if GSAP is unavailable
        title.style.display = 'block';
        title.style.transition = 'all 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
        title.style.opacity = '0';
        title.style.transform = 'translateY(30px)';

        requestAnimationFrame(() => {
            title.style.opacity = '1';
            title.style.transform = 'translateY(0)';
        });

        setTimeout(() => {
            loader.style.transition = 'opacity 0.8s ease';
            loader.style.opacity = '0';

            setTimeout(() => {
                loader.style.display = 'none';
                document.body.style.overflow = '';
            }, 800);
        }, 900);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Run minimal white intro screen animation
    initMinimalIntro();

    const certificateCard = document.querySelector('.certificate-card');
    const certificates = document.querySelector('.certificate-card .certificates');
    const originalItems = document.querySelectorAll('.certificate-card .certificates .item');
    const dots = document.querySelectorAll('.certificate-card .dots li');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');

    if (!certificates || originalItems.length === 0) return;

    const numOriginals = originalItems.length;
    let active = 0; // 0 to numOriginals - 1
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

    // Prepend clones of the end, append clones of the start
    lastClones.forEach(clone => certificates.prepend(clone));
    firstClones.forEach(clone => certificates.append(clone));

    // Re-query all items including clones
    let allItems = certificates.querySelectorAll('.item');
    const offset = cloneCount; // active 0 maps to index 'offset' in allItems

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
            certificates.style.transition = 'left 0.7s cubic-bezier(0.25, 1, 0.5, 1)';
        }

        const cardWidth = certificateCard.offsetWidth;
        const imgWidth = targetItem.offsetWidth;
        const imgLeft = targetItem.offsetLeft;

        certificates.style.left = -(imgLeft - (cardWidth / 2) + (imgWidth / 2)) + 'px';

        if (!smooth) {
            certificates.offsetHeight; // Force reflow
            certificates.style.transition = 'left 0.7s cubic-bezier(0.25, 1, 0.5, 1)';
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
        }, 850);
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
        }, 850);
    }

    function checkInfiniteSnap() {
        if (active >= numOriginals) {
            // Reached right clones, silently snap back to real start item
            certificates.style.transition = 'none';
            active = active - numOriginals;
            setSliderPosition(false);
            certificates.offsetHeight; // Force reflow
            certificates.style.transition = 'left 0.7s cubic-bezier(0.25, 1, 0.5, 1)';
        } else if (active < 0) {
            // Reached left clones, silently snap back to real end item
            certificates.style.transition = 'none';
            active = active + numOriginals;
            setSliderPosition(false);
            certificates.offsetHeight; // Force reflow
            certificates.style.transition = 'left 0.7s cubic-bezier(0.25, 1, 0.5, 1)';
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
        }, 3500);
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

    // Pause auto slide on hover for easier interaction
    certificateCard.addEventListener('mouseenter', stopAutoSlide);
    certificateCard.addEventListener('mouseleave', startAutoSlide);

    // Touch swipe support for mobile devices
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

    // Handle image load in case images are still loading
    certificates.querySelectorAll('img').forEach(img => {
        if (!img.complete) {
            img.addEventListener('load', () => setSliderPosition(false));
        }
    });

    // Initial position without transition
    setSliderPosition(false);
    updateDots();
    startAutoSlide();
});
