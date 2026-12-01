/* ================================
   PORTFOLIO INTERACTIVO
   - Index: visor destacado (#showcase-root)
   - Proyectos: rejilla con filtros (#projects-grid-root)
   - Modal compartido con vista escritorio / móvil navegable
   Requiere js/projects-data.js
   ================================ */
(function () {
    const PROJECTS = window.PROJECTS || [];
    const IMG_BASE = new URL('../Imagenes/proyectos/live/', document.currentScript.src).href;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const IMG_VERSION = '20261119'; // cambiar al actualizar capturas para saltarse la caché
    const img = (p, kind) => `${IMG_BASE}${p.id}-${kind}.${p.previewExtension || 'webp'}?v=${IMG_VERSION}`;
    const host = (url) => (url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') || 'Vista local';
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const defaultMode = () => (window.matchMedia('(max-width: 640px)').matches ? 'mobile' : 'desktop');
    const typeLabel = (p) => (p.type === 'software' ? 'Software' : 'Web');
    const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M9 7h8v8"/></svg>';
    const ICON_DESKTOP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>';
    const ICON_MOBILE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';

    /* ---------- Visor navegable (escritorio / móvil) ---------- */
    function viewerHTML(p, mode) {
        const isM = mode === 'mobile';
        return `
        <div class="pv-device ${isM ? 'pv-phone' : 'pv-browser'}">
            ${isM ? '<div class="pv-notch" aria-hidden="true"></div>' : `
            <div class="pv-chrome" aria-hidden="true">
                <span class="pv-dots"><i></i><i></i><i></i></span>
                <span class="pv-url"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>${esc(p.previewLabel || host(p.url))}</span>
            </div>`}
            <div class="pv-screen" tabindex="0" role="region" aria-label="Vista ${isM ? 'móvil' : 'de escritorio'} del proyecto ${esc(p.name)}. Desplázate para explorar la vista.">
                <img src="${img(p, mode)}" alt="${esc(p.previewAlt || p.name)}" loading="lazy" decoding="async">
            </div>
            <div class="pv-hint" aria-hidden="true"><span>Desliza para explorar</span></div>
        </div>`;
    }

    // Autodesplazamiento suave hasta que el usuario interactúa
    function autoScroll(screen) {
        if (reduceMotion || !screen) return () => {};
        let raf, stopped = false, dir = 1, pauseUntil = performance.now() + 1400, last = performance.now();
        const stop = () => { stopped = true; cancelAnimationFrame(raf); screen.closest('.pv-device')?.classList.add('is-touched'); };
        ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((ev) => screen.addEventListener(ev, stop, { passive: true, once: true }));
        const tick = (t) => {
            if (stopped) return;
            const dt = Math.min(64, t - last); last = t;
            const max = screen.scrollHeight - screen.clientHeight;
            if (max > 0 && t > pauseUntil) {
                screen.scrollTop += dir * dt * 0.06 * (screen.clientHeight / 400);
                if (screen.scrollTop >= max - 1) { dir = -1; pauseUntil = t + 1600; }
                else if (screen.scrollTop <= 0 && dir < 0) { dir = 1; pauseUntil = t + 1600; }
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return stop;
    }

    function toggleHTML(mode) {
        return `
        <div class="pv-toggle" role="group" aria-label="Tipo de vista">
            <button type="button" data-mode="desktop" aria-pressed="${mode === 'desktop'}">${ICON_DESKTOP}<span>Escritorio</span></button>
            <button type="button" data-mode="mobile" aria-pressed="${mode === 'mobile'}">${ICON_MOBILE}<span>Móvil</span></button>
        </div>`;
    }

    function linkHTML(p, cls) {
        if (!p.url) return '';
        return `<a class="${cls}" href="${p.url}" target="_blank" rel="noopener noreferrer">${esc(p.linkLabel || 'Visitar web')} ${ARROW}</a>`;
    }

    function tagsHTML(p) {
        return p.stack.map((t) => `<span class="pv-tag">${esc(t)}</span>`).join('');
    }

    function metaHTML(p) {
        return `<span class="pv-type pv-type-${p.type}">${typeLabel(p)}</span>${p.status ? `<span class="pv-status">${esc(p.status)}</span>` : ''}<span class="pv-year">${esc(p.year)}</span>`;
    }

    /* ---------- Modal compartido ---------- */
    let modal, modalStop = () => {}, lastFocus = null;
    function ensureModal() {
        if (modal) return modal;
        modal = document.createElement('div');
        modal.className = 'pv-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'pv-modal-title');
        modal.innerHTML = '<div class="pv-modal-backdrop" data-close></div><div class="pv-modal-panel"><button class="pv-modal-close" type="button" aria-label="Cerrar" data-close><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg></button><div class="pv-modal-body"></div></div>';
        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });
        return modal;
    }

    function openModal(id, mode = defaultMode()) {
        const p = PROJECTS.find((x) => x.id === id);
        if (!p) return;
        ensureModal();
        lastFocus = document.activeElement;
        const body = modal.querySelector('.pv-modal-body');
        body.innerHTML = `
            <div class="pv-modal-stage" data-mode="${mode}">
                <div class="pv-stage-bar">${toggleHTML(mode)}<span class="pv-stage-tip">Haz scroll dentro de la pantalla</span></div>
                <div class="pv-stage-view">${viewerHTML(p, mode)}</div>
            </div>
            <div class="pv-modal-info">
                <div class="pv-meta">${metaHTML(p)}</div>
                <h3 id="pv-modal-title" class="pv-modal-title">${esc(p.name)}</h3>
                <p class="pv-modal-desc">${esc(p.description)}</p>
                <h4>Qué hice</h4>
                <ul>${p.role.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
                <h4>Destacado</h4>
                <ul>${p.highlights.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
                <h4>Tecnologías</h4>
                <div class="pv-tags">${tagsHTML(p)}</div>
                <div class="pv-modal-actions">${linkHTML(p, 'pv-btn pv-btn-primary')}</div>
            </div>`;
        const stage = body.querySelector('.pv-modal-stage');
        const mount = (m) => {
            modalStop();
            stage.dataset.mode = m;
            stage.querySelector('.pv-stage-view').innerHTML = viewerHTML(p, m);
            stage.querySelectorAll('.pv-toggle button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
            modalStop = autoScroll(stage.querySelector('.pv-screen'));
        };
        stage.querySelector('.pv-toggle').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) mount(b.dataset.mode); });
        modalStop = autoScroll(stage.querySelector('.pv-screen'));

        document.documentElement.classList.add('no-scroll');
        modal.classList.add('is-open');
        modal.querySelector('.pv-modal-panel').scrollTop = 0;
        requestAnimationFrame(() => modal.querySelector('.pv-modal-close').focus());
    }

    function closeModal() {
        modalStop();
        modal.classList.remove('is-open');
        document.documentElement.classList.remove('no-scroll');
        if (lastFocus) lastFocus.focus({ preventScroll: true });
    }

    /* ---------- Index: visor destacado ---------- */
    function initShowcase(root) {
        const list = PROJECTS.filter((p) => p.featured);
        let current = list[0], mode = defaultMode(), stop = () => {};
        root.innerHTML = `
        <div class="sc-layout">
            <div class="sc-list" role="tablist" aria-label="Proyectos destacados">
                ${list.map((p, i) => `
                <button class="sc-item" role="tab" id="sc-tab-${p.id}" aria-controls="sc-panel" aria-selected="${i === 0}" data-id="${p.id}">
                    <img src="${img(p, 'cover')}" alt="" loading="lazy" decoding="async">
                    <span class="sc-item-text"><span class="sc-item-name">${esc(p.name)}</span><span class="sc-item-kind">${typeLabel(p)}${p.status ? ' · ' + esc(p.status) : ''}</span></span>
                </button>`).join('')}
            </div>
            <div class="sc-panel" id="sc-panel" role="tabpanel">
                <div class="sc-stage" data-mode="desktop">
                    <div class="pv-stage-bar">${toggleHTML(mode)}<span class="pv-stage-tip">Haz scroll dentro de la pantalla</span></div>
                    <div class="pv-stage-view"></div>
                </div>
                <div class="sc-info">
                    <div class="sc-info-main">
                        <div class="pv-meta"></div>
                        <h3 class="sc-title"></h3>
                        <p class="sc-desc"></p>
                        <div class="pv-tags"></div>
                    </div>
                    <div class="sc-actions"></div>
                </div>
            </div>
        </div>`;
        const stage = root.querySelector('.sc-stage');
        const view = stage.querySelector('.pv-stage-view');
        const render = () => {
            stop();
            stage.dataset.mode = mode;
            view.innerHTML = viewerHTML(current, mode);
            stage.querySelectorAll('.pv-toggle button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
            root.querySelector('.sc-panel').setAttribute('aria-labelledby', `sc-tab-${current.id}`);
            root.querySelector('.sc-info .pv-meta').innerHTML = metaHTML(current);
            root.querySelector('.sc-title').textContent = current.name;
            root.querySelector('.sc-desc').textContent = current.short;
            root.querySelector('.sc-info .pv-tags').innerHTML = tagsHTML(current);
            root.querySelector('.sc-actions').innerHTML = `${linkHTML(current, 'pv-btn pv-btn-primary')}<button type="button" class="pv-btn pv-btn-ghost" data-open="${current.id}">Ver ficha</button>`;
            stop = autoScroll(view.querySelector('.pv-screen'));
        };
        root.querySelector('.sc-list').addEventListener('click', (e) => {
            const b = e.target.closest('.sc-item');
            if (!b || b.dataset.id === current.id) return;
            current = list.find((p) => p.id === b.dataset.id);
            root.querySelectorAll('.sc-item').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
            const ls = b.parentElement;
            if (ls.scrollWidth > ls.clientWidth) ls.scrollTo({ left: b.offsetLeft - (ls.clientWidth - b.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
            render();
        });
        root.querySelector('.sc-list').addEventListener('keydown', (e) => {
            if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
            const tabs = [...root.querySelectorAll('.sc-item')];
            const i = tabs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault();
            const n = tabs[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
            n.focus(); n.click();
        });
        stage.querySelector('.pv-toggle').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.mode !== mode) { mode = b.dataset.mode; render(); } });
        root.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) openModal(b.dataset.open, mode); });
        // Arrancar el visor solo cuando la sección entra en pantalla
        const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) { render(); io.disconnect(); } }, { rootMargin: '200px' });
        io.observe(root);
    }

    /* ---------- Proyectos: rejilla con filtros ---------- */
    function initGrid(root) {
        const FILTERS = [['all', 'Todos'], ['web', 'Webs'], ['software', 'Software y apps'], ['demo', 'Demos'], ['react', 'React'], ['vanilla', 'HTML / CSS / JS']];
        root.innerHTML = `
            <div class="pg-filters" role="group" aria-label="Filtrar proyectos">
                ${FILTERS.map(([k, l], i) => `<button type="button" class="pg-filter" data-filter="${k}" aria-pressed="${i === 0}">${l}<span class="pg-count"></span></button>`).join('')}
            </div>
            <div class="pg-grid">
                ${PROJECTS.map((p) => `
                <article class="pg-card" data-id="${p.id}" data-tags="${[p.type, ...p.filters].join(' ')}">
                    <button type="button" class="pg-shot" data-open="${p.id}" aria-label="Explorar ${esc(p.name)}">
                        <span class="pg-chrome" aria-hidden="true"><span class="pv-dots"><i></i><i></i><i></i></span><span class="pg-url">${esc(p.previewLabel || host(p.url))}</span></span>
                        <span class="pg-window"><img src="${img(p, 'cover')}" data-full="${img(p, 'desktop')}" alt="${esc(p.previewAlt || ('Captura de ' + p.name))}" loading="lazy" decoding="async"></span>
                        <span class="pg-explore" aria-hidden="true">${ICON_DESKTOP} ${p.type === 'software' ? 'Explorar el software' : 'Explorar la web'}</span>
                    </button>
                    <div class="pg-body">
                        <div class="pv-meta">${metaHTML(p)}</div>
                        <h3 class="pg-title">${esc(p.name)}</h3>
                        <p class="pg-desc">${esc(p.short)}</p>
                        <div class="pv-tags">${tagsHTML(p)}</div>
                        <div class="pg-actions">
                            <button type="button" class="pv-btn pv-btn-ghost" data-open="${p.id}">Ver ficha</button>
                            <button type="button" class="pv-btn pv-btn-ghost" data-open="${p.id}" data-mode="mobile">${ICON_MOBILE} En móvil</button>
                            ${linkHTML(p, 'pv-btn pv-btn-link')}
                        </div>
                    </div>
                </article>`).join('')}
            </div>`;

        const cards = [...root.querySelectorAll('.pg-card')];
        root.querySelectorAll('.pg-filter').forEach((b) => {
            const k = b.dataset.filter;
            b.querySelector('.pg-count').textContent = k === 'all' ? cards.length : cards.filter((c) => c.dataset.tags.split(' ').includes(k)).length;
        });
        root.querySelector('.pg-filters').addEventListener('click', (e) => {
            const b = e.target.closest('.pg-filter');
            if (!b) return;
            root.querySelectorAll('.pg-filter').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
            const k = b.dataset.filter;
            cards.forEach((c) => { c.hidden = !(k === 'all' || c.dataset.tags.split(' ').includes(k)); });
        });
        root.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) openModal(b.dataset.open, b.dataset.mode || defaultMode()); });

        // Hover en escritorio: la captura recorre la página completa
        if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
            cards.forEach((card) => {
                const win = card.querySelector('.pg-window');
                const im = win.querySelector('img');
                card.querySelector('.pg-shot').addEventListener('pointerenter', () => {
                    if (im.dataset.full) { im.src = im.dataset.full; delete im.dataset.full; }
                    const go = () => {
                        const dist = Math.max(0, im.offsetHeight - win.clientHeight);
                        im.style.transitionDuration = `${Math.min(9, Math.max(2, dist / 450))}s`;
                        im.style.transform = `translateY(-${dist}px)`;
                    };
                    im.complete ? go() : im.addEventListener('load', go, { once: true });
                });
                card.querySelector('.pg-shot').addEventListener('pointerleave', () => {
                    im.style.transitionDuration = '1s';
                    im.style.transform = 'translateY(0)';
                });
            });
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const sc = document.getElementById('showcase-root');
        if (sc) initShowcase(sc);
        const grid = document.getElementById('projects-grid-root');
        if (grid) initGrid(grid);
    });
})();
