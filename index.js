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

document.addEventListener('DOMContentLoaded', () => {
    initIntroScreen();

    const certificateCard = document.querySelector('.certificate-card');
    const certificates = document.querySelector('.certificate-card .certificates');
    const originalItems = document.querySelectorAll('.certificate-card .certificates .item');
    const dots = document.querySelectorAll('.certificate-card .dots li');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');

    if (!certificates || originalItems.length === 0) return;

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
            certificates.style.transition = 'none';
            active = active - numOriginals;
            setSliderPosition(false);
            certificates.offsetHeight;
            certificates.style.transition = 'left 0.7s cubic-bezier(0.25, 1, 0.5, 1)';
        } else if (active < 0) {
            certificates.style.transition = 'none';
            active = active + numOriginals;
            setSliderPosition(false);
            certificates.offsetHeight;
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
});
