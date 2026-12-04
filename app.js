(function () {
    'use strict';

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
        document.documentElement.classList.add('js-ready');
    }

    /* ---------------- Header scroll state & mobile drawer ---------------- */
    var header = document.getElementById('site-header');
    var menuToggle = document.getElementById('menu-toggle');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav .nav-link'));

    function syncHeaderScroll() {
        var scrolled = window.scrollY > 36;
        header.classList.toggle('is-scrolled', scrolled);
    }

    window.addEventListener('scroll', syncHeaderScroll, { passive: true });
    syncHeaderScroll();

    function setMenuOpen(open) {
        header.classList.toggle('menu-open', open);
        menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }

    if (menuToggle) {
        menuToggle.addEventListener('click', function () {
            var isOpen = header.classList.contains('menu-open');
            setMenuOpen(!isOpen);
        });
    }

    navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            setMenuOpen(false);
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (header.classList.contains('menu-open')) {
                setMenuOpen(false);
                menuToggle.focus();
            }
            if (lightbox && !lightbox.hidden) {
                closeLightbox();
            }
        }
    });

    /* ---------------- Active section scroll spy ---------------- */
    var sectionIds = ['overview', 'how-to', 'pre-order', 'faq', 'feedback'];
    var trackedSections = sectionIds
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);

    function setActiveNav(id) {
        navLinks.forEach(function (link) {
            if (link.getAttribute('href') === '#' + id) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    if ('IntersectionObserver' in window && trackedSections.length) {
        var navObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        setActiveNav(entry.target.id);
                    }
                });
            },
            { rootMargin: '-32% 0px -58% 0px', threshold: 0 }
        );
        trackedSections.forEach(function (sec) { navObserver.observe(sec); });
    }

    if (location.hash) {
        var initialId = location.hash.slice(1);
        if (sectionIds.indexOf(initialId) !== -1) {
            setActiveNav(initialId);
        }
    } else {
        setActiveNav('overview');
    }

    /* ---------------- 6-step ordering stepper (#how-to) ---------------- */
    var stepTabs = Array.prototype.slice.call(document.querySelectorAll('#how-to-tabs .step-tab'));
    var stepPanels = stepTabs.map(function (tab) {
        return document.getElementById(tab.getAttribute('aria-controls'));
    });
    var stepPrev = document.getElementById('step-prev');
    var stepNext = document.getElementById('step-next');
    var stepProgress = document.getElementById('step-progress');
    var currentStep = 0;

    function showOrderStep(index, focusTab) {
        currentStep = Math.max(0, Math.min(stepTabs.length - 1, index));
        stepTabs.forEach(function (tab, i) {
            var active = i === currentStep;
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
            tab.tabIndex = active ? 0 : -1;
            tab.classList.toggle('is-done', i < currentStep);
            if (stepPanels[i]) {
                stepPanels[i].hidden = !active;
            }
        });
        if (stepPrev) stepPrev.disabled = currentStep === 0;
        if (stepNext) stepNext.disabled = currentStep === stepTabs.length - 1;
        if (stepProgress) {
            stepProgress.style.width = ((currentStep + 1) / stepTabs.length * 100) + '%';
        }
        var rail = document.getElementById('how-to-tabs');
        if (rail && rail.scrollWidth > rail.clientWidth) {
            var activeLi = stepTabs[currentStep].parentNode;
            rail.scrollLeft = activeLi.offsetLeft - rail.offsetLeft - 8;
        }
        if (focusTab && stepTabs[currentStep]) {
            stepTabs[currentStep].focus();
        }
    }

    stepTabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () { showOrderStep(i, false); });
        tab.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                showOrderStep(currentStep + 1, true);
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                showOrderStep(currentStep - 1, true);
            }
        });
    });

    if (stepPrev) {
        stepPrev.addEventListener('click', function () { showOrderStep(currentStep - 1, false); });
    }
    if (stepNext) {
        stepNext.addEventListener('click', function () { showOrderStep(currentStep + 1, false); });
    }
    if (stepTabs.length) {
        showOrderStep(0, false);
    }

    /* ---------------- Paired screenshot toggles (Steps 5 & 6) ---------------- */
    var screenSwitchers = document.querySelectorAll('[data-screen-switcher]');
    screenSwitchers.forEach(function (switcher) {
        var buttons = Array.prototype.slice.call(switcher.querySelectorAll('button'));
        var targetId = switcher.getAttribute('data-screen-switcher');
        var frame = document.getElementById(targetId);
        if (!frame) return;
        var img = frame.querySelector('img');
        var captionEl = document.getElementById(targetId + '-caption');

        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                buttons.forEach(function (b) {
                    b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
                });
                var src = btn.getAttribute('data-src');
                var alt = btn.getAttribute('data-alt');
                var wide = btn.getAttribute('data-wide') === 'true';
                if (img && src) {
                    img.removeAttribute('width');
                    img.removeAttribute('height');
                    img.src = src;
                    img.alt = alt || '';
                }
                frame.setAttribute('data-zoom-src', src || '');
                frame.setAttribute('data-zoom-caption', alt || '');
                frame.classList.toggle('device-frame-wide', wide);
                if (captionEl) {
                    captionEl.textContent = alt || '';
                }
            });
        });
    });

    /* ---------------- Pre-order 5-step walkthrough (#pre-order) ---------------- */
    var preTabs = Array.prototype.slice.call(document.querySelectorAll('#preorder-tabs .preorder-tab'));
    var prePanels = preTabs.map(function (tab) {
        return document.getElementById(tab.getAttribute('aria-controls'));
    });
    var currentPre = 0;

    function showPreStep(index, focusTab) {
        currentPre = Math.max(0, Math.min(preTabs.length - 1, index));
        preTabs.forEach(function (tab, i) {
            var active = i === currentPre;
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
            tab.tabIndex = active ? 0 : -1;
            if (prePanels[i]) {
                prePanels[i].hidden = !active;
            }
        });
        if (focusTab && preTabs[currentPre]) {
            preTabs[currentPre].focus();
        }
    }

    preTabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () { showPreStep(i, false); });
        tab.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                showPreStep(currentPre + 1, true);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                showPreStep(currentPre - 1, true);
            }
        });
    });

    if (preTabs.length) {
        showPreStep(0, false);
    }

    /* ---------------- FAQ live search ---------------- */
    var faqInput = document.getElementById('faq-search');
    var faqClear = document.getElementById('faq-clear');
    var faqItems = Array.prototype.slice.call(document.querySelectorAll('#faq-list .faq-item'));
    var faqEmpty = document.getElementById('faq-empty');

    function filterFaq() {
        var query = (faqInput.value || '').trim().toLowerCase();
        var visibleCount = 0;
        if (faqClear) faqClear.hidden = query.length === 0;

        faqItems.forEach(function (item) {
            var match = !query || item.textContent.toLowerCase().indexOf(query) !== -1;
            item.hidden = !match;
            if (match) visibleCount++;
            if (query && match && visibleCount <= 3) {
                item.open = true;
            } else if (!query) {
                item.open = false;
            }
        });

        if (faqEmpty) faqEmpty.hidden = visibleCount !== 0;
    }

    if (faqInput) {
        faqInput.addEventListener('input', filterFaq);
    }

    if (faqClear) {
        faqClear.addEventListener('click', function () {
            faqInput.value = '';
            filterFaq();
            faqInput.focus();
        });
    }

    /* ---------------- Screenshot lightbox ---------------- */
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxCaption = document.getElementById('lightbox-caption');
    var lightboxClose = document.getElementById('lightbox-close');
    var lastFocused = null;

    function openLightbox(src, caption) {
        if (!lightbox || !src) return;
        lastFocused = document.activeElement;
        lightboxImg.src = src;
        lightboxImg.alt = caption || '';
        lightboxCaption.textContent = caption || '';
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.hidden = true;
        document.body.style.overflow = '';
        if (lastFocused && lastFocused.focus) {
            lastFocused.focus();
        }
    }

    document.addEventListener('click', function (e) {
        var trigger = e.target.closest('[data-zoom-src]');
        if (trigger) {
            openLightbox(
                trigger.getAttribute('data-zoom-src'),
                trigger.getAttribute('data-zoom-caption')
            );
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            var trigger = e.target.closest('[data-zoom-src]');
            if (trigger) {
                e.preventDefault();
                openLightbox(
                    trigger.getAttribute('data-zoom-src'),
                    trigger.getAttribute('data-zoom-caption')
                );
            }
        }
    });

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    if (lightbox) {
        lightbox.addEventListener('click', function (e) {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    /* ---------------- Gentle scroll reveals ---------------- */
    var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!reducedMotion && 'IntersectionObserver' in window && reveals.length) {
        var revealObserver = new IntersectionObserver(
            function (entries, observer) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
        );
        reveals.forEach(function (el) { revealObserver.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
    }

    /* ---------------- Dynamic footer year ---------------- */
    var yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }
})();
