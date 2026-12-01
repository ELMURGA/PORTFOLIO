/* ================================
   TECNOLOGÍAS - acordeón por áreas
   Para añadir una herramienta, basta con una línea en TECH_GROUPS.
   ================================ */
(function () {
    const root = document.getElementById('tech-root');
    if (!root) return;

    const base = root.dataset.base || 'Imagenes/tech/';
    const DEV = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/';
    const SIMPLE = 'https://cdn.jsdelivr.net/npm/simple-icons@14.0.0/icons/';
    const LOBE = 'https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@1.107.0/icons/';

    const local = (name, file, url) => ({ name, url, icon: base + file + '.svg' });
    const dev = (name, slug, url) => ({ name, url, icon: DEV + slug + '/' + slug + '-original.svg' });
    const ai = (name, file, url) => ({ name, url, icon: LOBE + file + '.svg' });
    // Iconos de un solo color: se tiñen con el color de la marca
    const mono = (name, slug, color, url) => ({ name, url, color, icon: SIMPLE + slug + '.svg' });

    const TECH_GROUPS = [
        {
            id: 'diseno', title: 'Diseño', items: [
                local('Figma', 'figma', 'https://help.figma.com/hc/en-us'),
                local('Canva', 'canva', 'https://www.canva.com/help/')
            ]
        },
        {
            id: 'frontend', title: 'Frontend', items: [
                local('HTML5', 'html5', 'https://developer.mozilla.org/es/docs/Web/HTML'),
                local('CSS3', 'css3', 'https://developer.mozilla.org/es/docs/Web/CSS'),
                local('JavaScript', 'javascript', 'https://developer.mozilla.org/es/docs/Web/JavaScript'),
                dev('TypeScript', 'typescript', 'https://www.typescriptlang.org/docs/'),
                local('React', 'react', 'https://react.dev/'),
                dev('Next.js', 'nextjs', 'https://nextjs.org/docs'),
                dev('Vue.js', 'vuejs', 'https://vuejs.org/guide/introduction.html'),
                dev('Angular', 'angular', 'https://angular.dev/'),
                dev('Tailwind CSS', 'tailwindcss', 'https://tailwindcss.com/docs'),
                local('Sass', 'sass', 'https://sass-lang.com/documentation'),
                dev('Bootstrap', 'bootstrap', 'https://getbootstrap.com/docs/'),
                dev('Vite', 'vitejs', 'https://vite.dev/guide/'),
                dev('Three.js', 'threejs', 'https://threejs.org/docs/')
            ]
        },
        {
            id: 'backend', title: 'Backend', items: [
                dev('Node.js', 'nodejs', 'https://nodejs.org/docs/latest/api/'),
                dev('PHP', 'php', 'https://www.php.net/docs.php'),
                dev('Java', 'java', 'https://docs.oracle.com/en/java/'),
                local('API REST', 'api-rest', 'https://developer.mozilla.org/es/docs/Glossary/REST'),
                local('Resend', 'resend', 'https://resend.com/docs'),
                mono('Stripe', 'stripe', '#635bff', 'https://docs.stripe.com/')
            ]
        },
        {
            id: 'datos', title: 'Datos y contenido', items: [
                local('SQL', 'sql', 'https://developer.mozilla.org/es/docs/Glossary/SQL'),
                dev('MySQL', 'mysql', 'https://dev.mysql.com/doc/'),
                local('Supabase', 'supabase', 'https://supabase.com/docs'),
                dev('PostgreSQL', 'postgresql', 'https://www.postgresql.org/docs/'),
                local('Sanity', 'sanity', 'https://www.sanity.io/docs'),
                { name: 'WordPress', url: 'https://developer.wordpress.org/', icon: DEV + 'wordpress/wordpress-plain.svg' }
            ]
        },
        {
            id: 'apps', title: 'Aplicaciones', items: [
                dev('Swift', 'swift', 'https://www.swift.org/documentation/'),
                mono('PWA', 'pwa', '#5a0fc8', 'https://web.dev/explore/progressive-web-apps')
            ]
        },
        {
            id: 'infra', title: 'Infraestructura y flujo de trabajo', items: [
                local('Vercel', 'vercel', 'https://vercel.com/docs'),
                local('Git', 'git', 'https://git-scm.com/doc'),
                dev('GitHub', 'github', 'https://docs.github.com/'),
                dev('GitHub Actions', 'githubactions', 'https://docs.github.com/actions'),
                dev('Docker', 'docker', 'https://docs.docker.com/'),
                mono('Hetzner', 'hetzner', '#d50c2d', 'https://docs.hetzner.com/')
            ]
        },
        {
            id: 'ia', title: 'Automatización e IA', items: [
                mono('n8n', 'n8n', '#ea4b71', 'https://docs.n8n.io/'),
                ai('Claude', 'claude-color', 'https://platform.claude.com/docs'),
                ai('Claude Code', 'claudecode-color', 'https://code.claude.com/docs'),
                ai('ChatGPT', 'openai', 'https://help.openai.com/'),
                ai('Codex', 'codex-color', 'https://developers.openai.com/codex'),
                ai('Gemini', 'gemini-color', 'https://ai.google.dev/gemini-api/docs'),
                ai('Ollama', 'ollama', 'https://docs.ollama.com/'),
                ai('Qwen', 'qwen-color', 'https://qwen.readthedocs.io/'),
                mono('GitHub Copilot', 'githubcopilot', '#111113', 'https://docs.github.com/copilot')
            ]
        }
    ];

    const iconHTML = (item) => item.color
        ? `<span class="tech-mark" aria-hidden="true" style="--icon:url('${item.icon}');--brand:${item.color}"></span>`
        : `<img src="${item.icon}" alt="" width="30" height="30" loading="lazy">`;

    root.innerHTML = TECH_GROUPS.map((group, i) => `
        <li class="tech-row">
            <h3>
                <button type="button" class="tech-head" id="tech-btn-${group.id}"
                    aria-expanded="false" aria-controls="tech-panel-${group.id}">
                    <span class="tech-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
                    <span class="tech-title">${group.title}</span>
                    <span class="tech-count" aria-hidden="true">${group.items.length}</span>
                    <span class="tech-toggle" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                    </span>
                </button>
            </h3>
            <div class="tech-panel" id="tech-panel-${group.id}" role="region" aria-labelledby="tech-btn-${group.id}">
                <div class="tech-panel__inner" inert>
                    <ul class="tech-tray">
                        ${group.items.map((item) => `
                        <li>
                            <a class="tech-tile" href="${item.url}" target="_blank" rel="noopener noreferrer"
                                aria-label="${item.name}: documentación (se abre en otra pestaña)">
                                ${iconHTML(item)}
                                <span class="tech-tip" aria-hidden="true">${item.name}</span>
                            </a>
                        </li>`).join('')}
                    </ul>
                </div>
            </div>
        </li>`).join('');

    const rows = Array.from(root.querySelectorAll('.tech-row'));

    function setOpen(row, open) {
        clearTimeout(row.settleTimer);
        row.classList.remove('is-settled');
        row.classList.toggle('is-open', open);
        row.querySelector('.tech-head').setAttribute('aria-expanded', String(open));
        row.querySelector('.tech-panel__inner').inert = !open;
        // El recorte se quita al terminar la animación para que se vea el nombre sobre cada icono
        if (open) row.settleTimer = setTimeout(() => row.classList.add('is-settled'), 380);
    }

    rows.forEach((row) => {
        row.querySelector('.tech-head').addEventListener('click', () => {
            const willOpen = !row.classList.contains('is-open');
            rows.forEach((other) => setOpen(other, other === row && willOpen));
        });
    });

    setOpen(rows[0], true);
})();
