/**
 * INOVA - NAVIGATION & ROUTER CONTROLLER
 * Single Page Navigation, History Hash Sync, Mobile Menu & Global Search Engine
 */

const InovaRouter = {
  currentPage: 'home',

  init() {
    window.addEventListener('hashchange', () => {
      this.handleHashChange();
    });
    this.handleHashChange();

    // Setup scroll header effects
    window.addEventListener('scroll', () => {
      const header = document.querySelector('.site-header');
      if (header) {
        if (window.scrollY > 40) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      }
    });
  },

  handleHashChange() {
    let hash = window.location.hash.replace('#', '').trim() || 'home';
    
    // Check auth guards for protected routes
    if (hash === 'aluno') {
      const user = InovaAuth.getCurrentUser();
      if (!user || user.role !== 'ROLE_STUDENT') {
        InovaApp.openLoginModal('student');
        hash = 'home';
      }
    } else if (hash === 'admin') {
      const user = InovaAuth.getCurrentUser();
      if (!user || (user.role !== 'ROLE_ADMIN' && user.role !== 'ROLE_MASTER')) {
        InovaApp.openLoginModal('admin');
        hash = 'home';
      }
    }

    this.navigate(hash, false);
  },

  navigate(pageId, updateHash = true) {
    this.currentPage = pageId;

    if (updateHash) {
      window.location.hash = '#' + pageId;
    }

    // Hide all view pages
    document.querySelectorAll('.view-page').forEach(page => {
      page.style.display = 'none';
    });

    // Show target page
    const targetPage = document.getElementById(`view-${pageId}`);
    if (targetPage) {
      targetPage.style.display = 'block';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Update active nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('data-target') === pageId) {
        link.classList.add('active');
      }
    });

    // Close mobile menu if open
    const mobileMenu = document.querySelector('.nav-menu');
    if (mobileMenu) mobileMenu.classList.remove('open');

    // Page-specific render triggers
    if (pageId === 'aluno') {
      InovaStudentPortal.render();
    } else if (pageId === 'admin') {
      InovaAdminPortal.render();
    } else if (pageId === 'home') {
      InovaApp.renderHomeData();
    } else if (pageId === 'projetos') {
      InovaApp.renderProjectsPage();
    } else if (pageId === 'jornal') {
      InovaApp.renderNewsPage();
    } else if (pageId === 'eventos' || pageId === 'calendario') {
      InovaApp.renderCalendarPage();
    } else if (pageId === 'galeria') {
      InovaApp.renderGalleryPage();
    } else if (pageId === 'comunicados') {
      InovaApp.renderAnnouncementsPage();
    }

    lucide.createIcons();
  },

  toggleMobileMenu() {
    const menu = document.querySelector('.nav-menu');
    if (menu) menu.classList.toggle('open');
  },

  /**
   * Global Search Modal
   */
  openSearch() {
    InovaApp.openModal('modal-search');
    setTimeout(() => {
      document.getElementById('global-search-input')?.focus();
    }, 100);
  },

  executeSearch(query) {
    const clean = query.trim().toLowerCase();
    const resultsContainer = document.getElementById('search-results-list');
    if (!resultsContainer) return;

    if (!clean || clean.length < 2) {
      resultsContainer.innerHTML = `
        <div class="text-center text-muted" style="padding: 2rem;">
          <p>Digite ao menos 2 caracteres para buscar no portal.</p>
        </div>
      `;
      return;
    }

    const projects = InovaDB.getProjects().filter(p => 
      p.title.toLowerCase().includes(clean) || 
      p.description.toLowerCase().includes(clean) || 
      p.category.toLowerCase().includes(clean)
    );

    const news = InovaDB.getNews().filter(n => 
      n.title.toLowerCase().includes(clean) || 
      n.content.toLowerCase().includes(clean) || 
      n.category.toLowerCase().includes(clean)
    );

    const events = InovaDB.getEvents().filter(e => 
      e.title.toLowerCase().includes(clean) || 
      e.location.toLowerCase().includes(clean)
    );

    const total = projects.length + news.length + events.length;

    if (total === 0) {
      resultsContainer.innerHTML = `
        <div class="text-center text-muted" style="padding: 2rem;">
          <p>Nenhum resultado encontrado para "<strong>${InovaSecurity.escapeHTML(query)}</strong>".</p>
        </div>
      `;
      return;
    }

    let html = `<div style="display: flex; flex-direction: column; gap: 0.75rem;">`;

    // Projects
    projects.forEach(p => {
      html += `
        <div class="glass-card" style="padding: 1rem; cursor: pointer;" onclick="InovaApp.closeModal('modal-search'); InovaRouter.navigate('projetos');">
          <span class="badge badge-blue">Projeto • ${p.category}</span>
          <h4 style="margin: 0.3rem 0; font-size: 1rem;">${p.title}</h4>
          <p class="text-muted" style="font-size: 0.82rem;">${p.description.substring(0, 100)}...</p>
        </div>
      `;
    });

    // News
    news.forEach(n => {
      html += `
        <div class="glass-card" style="padding: 1rem; cursor: pointer;" onclick="InovaApp.closeModal('modal-search'); InovaApp.openArticleModal('${n.id}');">
          <span class="badge badge-gold">Jornal • ${n.category}</span>
          <h4 style="margin: 0.3rem 0; font-size: 1rem;">${n.title}</h4>
          <p class="text-muted" style="font-size: 0.82rem;">${n.excerpt}</p>
        </div>
      `;
    });

    // Events
    events.forEach(e => {
      html += `
        <div class="glass-card" style="padding: 1rem; cursor: pointer;" onclick="InovaApp.closeModal('modal-search'); InovaRouter.navigate('eventos');">
          <span class="badge badge-gold">Evento • ${e.date}</span>
          <h4 style="margin: 0.3rem 0; font-size: 1rem;">${e.title}</h4>
          <p class="text-muted" style="font-size: 0.82rem;">${e.location} - ${e.time}</p>
        </div>
      `;
    });

    html += `</div>`;
    resultsContainer.innerHTML = html;
    lucide.createIcons();
  }
};

window.InovaRouter = InovaRouter;
