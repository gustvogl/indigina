const searchIndex = [
  { title: 'Início', url: 'index.html', type: 'Página', description: 'Página inicial do site.' },
  { title: 'Lendas', url: 'lendas.html', type: 'Página', description: 'Lista completa de narrativas.' },
  { title: 'Povos', url: 'povos.html', type: 'Página', description: 'Povos e conjuntos culturais apresentados no site.' },
  { title: 'Sobre', url: 'sobre.html', type: 'Página', description: 'Proposta editorial e referências.' },
  { title: 'Contato', url: 'contato.html', type: 'Página', description: 'Envie uma mensagem.' },
  { title: 'A Lenda da Mandioca', url: 'lenda-mandioca.html', type: 'Lenda', description: 'Tradição Tupi.' },
  { title: 'O Curupira', url: 'lenda-curupira.html', type: 'Lenda', description: 'Tradição Tupi-Guarani.' },
  { title: 'A Origem do Arco-Íris', url: 'lenda-arco-iris.html', type: 'Lenda', description: 'Narrativa do Alto Xingu.' },
  { title: 'A Lenda da Iara', url: 'lenda-iara.html', type: 'Lenda', description: 'Folclore Amazônico.' },
  { title: 'A Criação da Noite', url: 'lenda-criacao-da-noite.html', type: 'Lenda', description: 'Narrativa Amazônica.' },
  { title: 'Tupi', url: 'povo-tupi.html', type: 'Povos e culturas', description: 'Conjunto histórico-linguístico.' },
  { title: 'Tupi-Guarani', url: 'povo-tupi-guarani.html', type: 'Povos e culturas', description: 'Família linguística.' },
  { title: 'Kamaiurá', url: 'povo-kamaiura.html', type: 'Povo', description: 'Povo do Alto Xingu.' },
  { title: 'Desana', url: 'povo-desana.html', type: 'Povo', description: 'Povo do Alto Rio Negro.' },
];

function normalizeText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function setCurrentYear() {
  document.querySelectorAll('[data-current-year]').forEach((element) => {
    element.textContent = new Date().getFullYear();
  });
}

function buildMobileMenu() {
  const toggle = document.querySelector('.nav-toggle');
  const sourceLinks = document.querySelectorAll('.nav-links a');
  if (!toggle || !sourceLinks.length) return;

  const menu = document.createElement('div');
  menu.className = 'mobile-menu';
  menu.setAttribute('aria-hidden', 'true');
  menu.innerHTML = `
    <button class="mobile-menu-close" type="button" aria-label="Fechar menu">×</button>
    ${Array.from(sourceLinks)
      .map((link) => `<a href="${link.getAttribute('href')}">${link.textContent}</a>`)
      .join('')}
  `;
  document.body.appendChild(menu);

  const closeButton = menu.querySelector('.mobile-menu-close');
  const menuLinks = menu.querySelectorAll('a');

  const openMenu = () => {
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('overlay-open');
    closeButton.focus();
  };

  const closeMenu = () => {
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('overlay-open');
    toggle.focus();
  };

  toggle.addEventListener('click', openMenu);
  closeButton.addEventListener('click', closeMenu);
  menuLinks.forEach((link) => link.addEventListener('click', closeMenu));
  menu.addEventListener('click', (event) => {
    if (event.target === menu) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
    }
  });
}

function buildSearchOverlay() {
  const trigger = document.querySelector('.nav-search');
  if (!trigger) return;

  const overlay = document.createElement('div');
  overlay.className = 'search-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <button class="search-close" type="button" aria-label="Fechar busca">×</button>
    <label class="sr-only" for="site-search">Buscar no site</label>
    <input id="site-search" type="search" placeholder="Buscar lendas, povos ou páginas..." autocomplete="off" />
    <div class="search-results" aria-live="polite"></div>
  `;
  document.body.appendChild(overlay);

  const input = overlay.querySelector('input');
  const results = overlay.querySelector('.search-results');
  const closeButton = overlay.querySelector('.search-close');

  const renderResults = (query) => {
    const normalizedQuery = normalizeText(query.trim());
    if (!normalizedQuery) {
      results.innerHTML = '<p class="search-result-empty">Digite para pesquisar no site.</p>';
      return;
    }

    const matches = searchIndex.filter((item) => {
      const haystack = normalizeText(`${item.title} ${item.type} ${item.description}`);
      return haystack.includes(normalizedQuery);
    });

    if (!matches.length) {
      results.innerHTML = '<p class="search-result-empty">Nenhum resultado encontrado.</p>';
      return;
    }

    results.innerHTML = matches
      .map(
        (item) => `
          <div class="search-result-item">
            <a href="${item.url}">${item.title}</a>
            <p>${item.type} · ${item.description}</p>
          </div>
        `,
      )
      .join('');
  };

  const openSearch = () => {
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('overlay-open');
    input.value = '';
    renderResults('');
    input.focus();
  };

  const closeSearch = () => {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('overlay-open');
    trigger.focus();
  };

  trigger.addEventListener('click', openSearch);
  closeButton.addEventListener('click', closeSearch);
  input.addEventListener('input', (event) => renderResults(event.target.value));
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      closeSearch();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && overlay.classList.contains('open')) {
      closeSearch();
    }
  });
}

function initLegendFilters() {
  const tabs = document.querySelectorAll('.tab[data-filter]');
  const items = document.querySelectorAll('.lenda-item[data-category]');
  const emptyState = document.querySelector('#lendas-empty');
  if (!tabs.length || !items.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      let visibleCount = 0;

      tabs.forEach((item) => item.classList.remove('active'));
      tab.classList.add('active');

      items.forEach((item) => {
        const shouldShow = filter === 'todas' || item.dataset.category === filter;
        item.classList.toggle('hidden', !shouldShow);
        if (shouldShow) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    });
  });
}

function initContactForms() {
  document.querySelectorAll('.contact-form').forEach((form) => {
    const status = form.querySelector('.form-status');
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!form.reportValidity()) {
        if (status) {
          status.textContent = 'Revise os campos obrigatórios antes de enviar.';
          status.className = 'form-status error';
        }
        return;
      }

      if (status) {
        status.textContent = '✓ Mensagem validada com sucesso!';
        status.className = 'form-status success';
      }
      form.reset();
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setCurrentYear();
  buildMobileMenu();
  buildSearchOverlay();
  initLegendFilters();
  initContactForms();
});
