/* ================================
   JAVASCRIPT COMÚN - Compartido entre todas las páginas
   ================================ */

document.addEventListener('DOMContentLoaded', function () {

    const root = document.documentElement;

    // ================================
    // ENLACE ACTIVO SEGÚN LA SECCIÓN VISIBLE (solo enlaces internos "#...")
    // ================================
    const spyLinks = document.querySelectorAll('.site-header__link[href^="#"], .mobile-menu__link[href^="#"]');
    const spySections = [...new Set([...spyLinks].map(l => l.getAttribute('href')))]
        .filter(href => href.length > 1)
        .map(href => document.querySelector(href))
        .filter(Boolean);

    function updateActiveLink() {
        if (!spySections.length) return;
        const marker = window.innerHeight * 0.35;
        let currentHref = '#';
        spySections.forEach(section => {
            if (section.getBoundingClientRect().top <= marker) currentHref = '#' + section.id;
        });
        spyLinks.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === currentHref));
    }

    // ================================
    // HEADER: se oculta al bajar y reaparece al subir.
    // Solo usa clases que animan transform/colores (sin cambiar alturas),
    // por eso no provoca saltos ni "rebotes" en el scroll.
    // ================================
    const header = document.getElementById('main-header');
    const scrollToTopBtn = document.getElementById('scroll-to-top');
    let lastScroll = window.scrollY;
    let ticking = false;

    function onScroll() {
        const current = window.scrollY;

        if (header) {
            header.classList.toggle('is-scrolled', current > 20);

            if (root.classList.contains('no-scroll') || current < 200) {
                header.classList.remove('is-hidden');
            } else if (Math.abs(current - lastScroll) > 6) {
                header.classList.toggle('is-hidden', current > lastScroll);
            }
        }

        if (scrollToTopBtn) {
            scrollToTopBtn.classList.toggle('visible', current > 300);
        }

        updateActiveLink();
        lastScroll = current;
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(onScroll);
        }
    }, { passive: true });
    onScroll();

    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ================================
    // MENÚ MÓVIL
    // ================================
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    function setMenu(open) {
        mobileMenu.classList.toggle('is-open', open);
        mobileMenu.setAttribute('aria-hidden', String(!open));
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
        root.classList.toggle('no-scroll', open);
        if (header) header.classList.remove('is-hidden');
    }

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            setMenu(!mobileMenu.classList.contains('is-open'));
        });

        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => setMenu(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
                setMenu(false);
            }
        });
    }

    // ================================
    // ANIMACIÓN FADE-IN AL HACER SCROLL
    // ================================
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(elem => observer.observe(elem));

    // ================================
    // BOTÓN COPIAR EMAIL (Footer)
    // ================================
    document.querySelectorAll('.footer-bar-copy[data-copy]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            navigator.clipboard.writeText(btn.dataset.copy).then(function () {
                const original = btn.textContent;
                btn.textContent = 'Copiado';
                btn.classList.add('copied');
                setTimeout(function () {
                    btn.textContent = original;
                    btn.classList.remove('copied');
                }, 2000);
            });
        });
    });

});

/* ================================
   ANALÍTICA - acciones que Vercel no ve como páginas
   (eventos personalizados de Vercel Web Analytics; máx. 2 datos por evento)
   ================================ */
(function () {
    function track(name, data) {
        try { if (window.va) window.va('event', { name: name, data: data }); } catch (e) { /* sin analítica */ }
    }
    window.trackEvent = track;

    const pagina = function () { return location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/'; };
    const RED = { 'instagram.com': 'Instagram', 'github.com': 'GitHub', 'linkedin.com': 'LinkedIn' };

    // Captura: así cuenta aunque otro script pare el clic
    document.addEventListener('click', function (e) {
        const el = e.target.closest('a, button');
        if (!el) return;
        const href = el.getAttribute('href') || '';

        if (el.matches('[data-open]')) {
            return track('Ver ficha de proyecto', { proyecto: el.dataset.open, vista: el.dataset.mode || 'normal' });
        }
        if (el.matches('.tech-head')) {
            return track('Tecnologías abiertas', { area: el.querySelector('.tech-title').textContent });
        }
        if (el.matches('.footer-bar-copy')) {
            return track('Contacto', { canal: 'Copiar email', pagina: pagina() });
        }
        if (/\.pdf$/i.test(href)) return track('Descarga CV', { pagina: pagina() });
        if (href.startsWith('mailto:')) return track('Contacto', { canal: 'Email', pagina: pagina() });
        if (href.startsWith('tel:')) return track('Contacto', { canal: 'Teléfono', pagina: pagina() });
        if (/wa\.me|whatsapp/i.test(href)) return track('Contacto', { canal: 'WhatsApp', pagina: pagina() });
        if (el.matches('.site-header__cta, .mobile-menu__cta')) {
            return track('Contacto', { canal: 'Botón Cuéntame tu idea', pagina: pagina() });
        }
        if (/^https?:/i.test(href)) {
            let host;
            try { host = new URL(href).hostname.replace(/^www\./, ''); } catch (err) { return; }
            if (host === location.hostname) return;
            if (el.closest('.pv-btn, [class^="pg-"], [class*=" pg-"]')) {
                return track('Visitar web de proyecto', { web: host + new URL(href).pathname.replace(/\/$/, ''), pagina: pagina() });
            }
            const red = Object.keys(RED).find(function (d) { return host.endsWith(d); });
            if (red) return track('Red social', { red: RED[red], pagina: pagina() });
            if (el.closest('.tech-tile')) return; // documentación de una tecnología
            return track('Visitar web de proyecto', { web: host, pagina: pagina() });
        }
    }, true);

    // Hasta dónde llega cada visitante en la portada (una vez por sección y visita)
    document.addEventListener('DOMContentLoaded', function () {
        if (!('IntersectionObserver' in window)) return;
        const secciones = document.querySelectorAll('section[id]');
        if (!secciones.length) return;
        const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                track('Sección vista', { seccion: en.target.id, pagina: pagina() });
                io.unobserve(en.target);
            });
        }, { threshold: 0.35 });
        secciones.forEach(function (s) { io.observe(s); });
    });
})();
