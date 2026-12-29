/* RynEditor — landing pública
   Interacciones: menú móvil y galería ampliable. */
(function () {
    'use strict';

    /* ---------- Menú móvil ---------- */
    const header = document.querySelector('.site-header');
    const menuBtn = document.querySelector('.menu-btn');
    const nav = document.getElementById('site-nav');

    function setMenu(open) {
        if (!header || !menuBtn) return;
        header.classList.toggle('nav-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    }

    if (menuBtn && nav) {
        menuBtn.addEventListener('click', function () {
            setMenu(!header.classList.contains('nav-open'));
        });

        nav.addEventListener('click', function (event) {
            if (event.target.closest('a')) setMenu(false);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && header.classList.contains('nav-open')) {
                setMenu(false);
                menuBtn.focus();
            }
        });

        document.addEventListener('click', function (event) {
            if (!header.classList.contains('nav-open')) return;
            if (!header.contains(event.target)) setMenu(false);
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 960) setMenu(false);
        });
    }

    /* ---------- Galería (lightbox) ---------- */
    const triggers = Array.from(document.querySelectorAll('.gal-btn'));
    const lightbox = document.getElementById('lightbox');

    if (triggers.length && lightbox && typeof lightbox.showModal === 'function') {
        const lbImg = document.getElementById('lb-img');
        const lbCap = document.getElementById('lb-cap');
        const lbClose = lightbox.querySelector('.lb-close');
        const lbPrev = lightbox.querySelector('.lb-prev');
        const lbNext = lightbox.querySelector('.lb-next');

        let current = 0;
        let lastTrigger = null;

        function show(index) {
            current = (index + triggers.length) % triggers.length;
            const trigger = triggers[current];
            const img = trigger.querySelector('img');
            const title = trigger.dataset.title || '';
            const desc = trigger.dataset.desc || '';

            lbImg.src = trigger.dataset.full || img.src;
            lbImg.alt = img.alt;
            lbCap.textContent = '';

            const strong = document.createElement('strong');
            strong.textContent = title;
            lbCap.appendChild(strong);
            if (desc) {
                lbCap.appendChild(document.createTextNode(' — ' + desc));
            }
        }

        function open(index, trigger) {
            lastTrigger = trigger;
            show(index);
            lightbox.showModal();
            document.body.style.overflow = 'hidden';
            if (lbClose) lbClose.focus();
        }

        function close() {
            if (lightbox.open) lightbox.close();
        }

        triggers.forEach(function (trigger, index) {
            trigger.addEventListener('click', function () {
                open(index, trigger);
            });
        });

        if (lbClose) lbClose.addEventListener('click', close);
        if (lbPrev) lbPrev.addEventListener('click', function () { show(current - 1); });
        if (lbNext) lbNext.addEventListener('click', function () { show(current + 1); });

        lightbox.addEventListener('click', function (event) {
            if (event.target === lightbox) close();
        });

        lightbox.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                show(current - 1);
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                show(current + 1);
            }
        });

        lightbox.addEventListener('close', function () {
            document.body.style.overflow = '';
            lbImg.src = '';
            if (lastTrigger) lastTrigger.focus();
        });
    }
})();
