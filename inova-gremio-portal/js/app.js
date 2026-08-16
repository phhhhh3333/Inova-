/**
 * INOVA - CORE APPLICATION BOOTSTRAP
 * Coordinates Splash Screen 3D, Public Rendering, Auth Modals, Toast Alerts & Event Listeners
 */

const InovaApp = {
  globeEngine: null,
  countdownInterval: null,

  deferredInstallPrompt: null,

  /**
   * Main App Initialization
   */
  async init() {
    // 1. Initialize Database
    await InovaDB.init();

    // 2. Initialize 3D Globe Engine for Splash Screen
    this.initSplashScreen();

    // 3. Initialize Router
    InovaRouter.init();

    // 4. Update Header Authentication State
    this.updateNavAuth();

    // 5. Initialize Cookie Consent Banner & PWA Installation
    this.initCookieBanner();
    this.initPWA();

    // 6. Global event listener for Escape key to close modals
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(modal => {
          modal.classList.remove('active');
        });
      }
    });

    // 7. Render initial home page data
    this.renderHomeData();
    this.startHeroCountdown();
  },

  /**
   * PWA Service Worker & Install Prompt Manager
   */
  initPWA() {
    // 1. Register Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
          .then((reg) => {
            console.log('[PWA] Service Worker registrado com sucesso! Escopo:', reg.scope);
          })
          .catch((err) => {
            console.log('[PWA] Falha ao registrar Service Worker:', err);
          });
      });
    }

    // 2. Capture install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      
      // Show install banner if not dismissed before
      const isDismissed = localStorage.getItem('inova_pwa_dismissed');
      const installBanner = document.getElementById('pwa-install-banner');
      const installNavBtn = document.getElementById('pwa-nav-install-btn');

      if (installBanner && !isDismissed) {
        installBanner.style.display = 'flex';
      }
      if (installNavBtn) {
        installNavBtn.style.display = 'inline-flex';
      }
    });

    // 3. App installed event
    window.addEventListener('appinstalled', () => {
      this.deferredInstallPrompt = null;
      this.toast('App Instalado!', 'O aplicativo INOVA foi adicionado à sua tela inicial.', 'success');
      const installBanner = document.getElementById('pwa-install-banner');
      if (installBanner) installBanner.style.display = 'none';
    });

    // 4. Online / Offline status notification
    window.addEventListener('offline', () => {
      this.toast('Modo Offline', 'Você está sem conexão com a internet. O aplicativo continuará funcionando com os dados salvos em cache.', 'warning');
    });

    window.addEventListener('online', () => {
      this.toast('Conectado', 'Conexão restabelecida com sucesso!', 'success');
    });
  },

  /**
   * Prompt user to install PWA
   */
  async promptInstallApp() {
    if (this.deferredInstallPrompt) {
      this.deferredInstallPrompt.prompt();
      const choice = await this.deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        console.log('[PWA] Usuário aceitou a instalação do app INOVA.');
      }
      this.deferredInstallPrompt = null;
      const installBanner = document.getElementById('pwa-install-banner');
      if (installBanner) installBanner.style.display = 'none';
    } else {
      // Fallback instructions for iOS or desktop
      this.openModal('modal-pwa-instructions');
    }
  },

  dismissInstallBanner() {
    localStorage.setItem('inova_pwa_dismissed', 'true');
    const installBanner = document.getElementById('pwa-install-banner');
    if (installBanner) installBanner.style.display = 'none';
  },

  /**
   * Splash Screen 3D Lifecycle
   */
  initSplashScreen() {
    const splash = document.getElementById('splash-screen');
    const container = document.getElementById('globe-canvas-container');

    if (splash && container && typeof THREE !== 'undefined') {
      try {
        this.globeEngine = new InovaGlobeEngine('globe-canvas-container');
      } catch (err) {
        console.warn('3D Globe initialization notice:', err);
      }

      // Auto-transition to main site after 3.8s
      const splashTimer = setTimeout(() => {
        this.dismissSplash();
      }, 3800);

      // Skip button
      const skipBtn = document.getElementById('splash-skip-btn');
      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          clearTimeout(splashTimer);
          this.dismissSplash();
        });
      }
    } else {
      this.dismissSplash();
    }
  },

  dismissSplash() {
    const splash = document.getElementById('splash-screen');
    if (splash) {
      splash.classList.add('fade-out');
      setTimeout(() => {
        splash.style.display = 'none';
        lucide.createIcons();
      }, 1000);
    }
  },

  replaySplash() {
    const splash = document.getElementById('splash-screen');
    if (splash) {
      splash.style.display = 'flex';
      splash.classList.remove('fade-out');
      setTimeout(() => {
        this.dismissSplash();
      }, 4000);
    }
  },

  /**
   * Header Navigation Auth State
   */
  updateNavAuth() {
    const user = InovaAuth.getCurrentUser();
    const navBtnContainer = document.getElementById('nav-auth-container');
    if (!navBtnContainer) return;

    if (user) {
      if (user.role === 'ROLE_STUDENT') {
        navBtnContainer.innerHTML = `
          <button class="btn btn-gold btn-sm" onclick="InovaRouter.navigate('aluno')">
            <i data-lucide="user-check"></i> <span class="btn-portal-text">Área do Aluno (${user.name.split(' ')[0]})</span>
          </button>
        `;
      } else {
        navBtnContainer.innerHTML = `
          <button class="btn btn-gold btn-sm" onclick="InovaRouter.navigate('admin')">
            <i data-lucide="shield"></i> <span class="btn-portal-text">Painel Gestão</span>
          </button>
        `;
      }
    } else {
      navBtnContainer.innerHTML = `
        <button class="btn btn-gold btn-sm" onclick="InovaApp.openLoginModal('student')">
          <i data-lucide="log-in"></i> <span class="btn-portal-text">Entrar no Portal</span>
        </button>
      `;
    }
    lucide.createIcons();
  },

  /**
   * Open & Close Modals
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      lucide.createIcons();
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
    }
  },

  /**
   * Dual Login Modal
   */
  openLoginModal(defaultTab = 'student') {
    this.switchLoginTab(defaultTab);
    this.openModal('modal-auth-login');
  },

  switchLoginTab(tab) {
    const studentTabBtn = document.getElementById('tab-btn-student');
    const adminTabBtn = document.getElementById('tab-btn-admin');
    const studentForm = document.getElementById('form-student-login');
    const adminForm = document.getElementById('form-admin-login');

    if (tab === 'student') {
      studentTabBtn?.classList.add('active');
      adminTabBtn?.classList.remove('active');
      if (studentForm) studentForm.style.display = 'block';
      if (adminForm) adminForm.style.display = 'none';
    } else {
      adminTabBtn?.classList.add('active');
      studentTabBtn?.classList.remove('active');
      if (studentForm) studentForm.style.display = 'none';
      if (adminForm) adminForm.style.display = 'block';
    }
  },

  /**
   * Handle Student Login Submit
   */
  async handleStudentLogin(e) {
    e.preventDefault();
    const ra = document.getElementById('login-student-ra')?.value;
    const birth = document.getElementById('login-student-birth')?.value;

    const result = await InovaAuth.loginStudent(ra, birth);

    if (result.success) {
      this.closeModal('modal-auth-login');
      this.updateNavAuth();
      this.toast('Bem-vindo(a)!', result.message, 'success');
      InovaRouter.navigate('aluno');
    } else {
      this.toast('Acesso Não Autorizado', result.message, 'danger');
    }
  },

  /**
   * Handle Admin Login Submit
   */
  async handleAdminLogin(e) {
    e.preventDefault();
    const id = document.getElementById('login-admin-id')?.value;
    const pass = document.getElementById('login-admin-pass')?.value;

    const result = await InovaAuth.loginAdmin(id, pass);

    if (result.success) {
      this.closeModal('modal-auth-login');
      this.updateNavAuth();
      this.toast('Autenticado', result.message, 'success');
      InovaRouter.navigate('admin');
    } else {
      this.toast('Falha na Autenticação', result.message, 'danger');
    }
  },

  /**
   * Quick fill test credentials for seamless testing
   */
  fillStudentDemo(ra, birth) {
    const raInput = document.getElementById('login-student-ra');
    const birthInput = document.getElementById('login-student-birth');
    if (raInput && birthInput) {
      raInput.value = ra;
      birthInput.value = birth;
    }
  },

  fillAdminDemo(id, pass) {
    const idInput = document.getElementById('login-admin-id');
    const passInput = document.getElementById('login-admin-pass');
    if (idInput && passInput) {
      idInput.value = id;
      passInput.value = pass;
    }
  },

  /**
   * Toast Alerts Engine
   */
  toast(title, message, type = 'gold') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toastEl = document.createElement('div');
    toastEl.className = `toast toast-${type}`;
    
    let iconName = 'bell';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'danger') iconName = 'alert-octagon';
    if (type === 'warning') iconName = 'alert-triangle';

    toastEl.innerHTML = `
      <div class="toast-icon">
        <i data-lucide="${iconName}"></i>
      </div>
      <div class="toast-content">
        <h4>${InovaSecurity.escapeHTML(title)}</h4>
        <p>${InovaSecurity.escapeHTML(message)}</p>
      </div>
    `;

    container.appendChild(toastEl);
    lucide.createIcons();

    setTimeout(() => {
      toastEl.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      toastEl.style.opacity = '0';
      toastEl.style.transform = 'translateX(100%)';
      setTimeout(() => toastEl.remove(), 400);
    }, 4500);
  },

  /**
   * Countdown for upcoming major event
   */
  startHeroCountdown() {
    const targetDate = new Date('2026-08-21T14:00:00').getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      const daysEl = document.getElementById('countdown-days');
      const hoursEl = document.getElementById('countdown-hours');
      const minsEl = document.getElementById('countdown-mins');
      const secsEl = document.getElementById('countdown-secs');

      if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

      if (difference <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minsEl.textContent = String(minutes).padStart(2, '0');
      secsEl.textContent = String(seconds).padStart(2, '0');
    };

    updateTimer();
    this.countdownInterval = setInterval(updateTimer, 1000);
  },

  /**
   * Render Home Page dynamic components
   */
  renderHomeData() {
    // 1. Featured Projects Carousel / Grid
    const projectsContainer = document.getElementById('home-featured-projects');
    if (projectsContainer) {
      const projects = InovaDB.getProjects().slice(0, 3);
      projectsContainer.innerHTML = projects.map(p => `
        <div class="glass-card gold-hover" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="height: 190px; border-radius: var(--radius-md); overflow: hidden; margin-bottom: 1.25rem; position: relative;">
              <img src="${p.coverImage}" alt="${p.title}" style="width: 100%; height: 100%; object-fit: cover;">
              <span class="badge badge-gold" style="position: absolute; top: 12px; left: 12px;">${p.status}</span>
            </div>
            <span class="badge badge-blue" style="font-size: 0.72rem;">${p.category}</span>
            <h3 style="font-size: 1.2rem; margin: 0.5rem 0 0.4rem 0;">${p.title}</h3>
            <p class="text-secondary" style="font-size: 0.88rem; line-height: 1.5; margin-bottom: 1.25rem;">${p.description}</p>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 0.35rem;">
              <span class="text-muted">Progresso</span>
              <strong class="text-gold">${p.progress}%</strong>
            </div>
            <div style="height: 6px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden; margin-bottom: 1rem;">
              <div style="height: 100%; width: ${p.progress}%; background: var(--gold-gradient);"></div>
            </div>
            <button class="btn btn-glass btn-sm" style="width: 100%;" onclick="InovaRouter.navigate('projetos')">
              Ver Detalhes do Projeto <i data-lucide="arrow-right"></i>
            </button>
          </div>
        </div>
      `).join('');
    }

    // 2. Latest News
    const newsContainer = document.getElementById('home-latest-news');
    if (newsContainer) {
      const news = InovaDB.getNews().slice(0, 3);
      newsContainer.innerHTML = news.map(n => `
        <div class="glass-card gold-hover" style="cursor: pointer;" onclick="InovaApp.openArticleModal('${n.id}')">
          <div style="height: 180px; border-radius: var(--radius-md); overflow: hidden; margin-bottom: 1.25rem;">
            <img src="${n.coverImage}" alt="${n.title}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
            <span class="badge badge-gold" style="font-size: 0.72rem;">${n.category}</span>
            <span style="font-size: 0.78rem; color: var(--text-dim);">${n.readTime} de leitura</span>
          </div>
          <h3 style="font-size: 1.15rem; margin-bottom: 0.5rem; line-height: 1.35;">${n.title}</h3>
          <p class="text-secondary" style="font-size: 0.85rem; line-height: 1.5; margin-bottom: 1rem;">${n.excerpt}</p>
          <div style="display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--text-dim); border-top: 1px solid var(--border-glass); padding-top: 0.75rem;">
            <span>${n.author}</span>
            <span>${n.date}</span>
          </div>
        </div>
      `).join('');
    }

    // 3. Urgent Announcement Banner
    const annContainer = document.getElementById('home-urgent-banner');
    if (annContainer) {
      const urgent = InovaDB.getAnnouncements().find(a => a.priority === 'URGENTE');
      if (urgent) {
        annContainer.innerHTML = `
          <div style="background: linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(12, 22, 47, 0.8)); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: var(--radius-lg); padding: 1rem 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
            <div style="display: flex; align-items: center; gap: 0.85rem;">
              <span class="badge badge-danger">COMUNICADO URGENTE</span>
              <strong style="font-size: 0.95rem;">${urgent.title}</strong>
            </div>
            <button class="btn btn-glass btn-sm" onclick="InovaRouter.navigate('comunicados')">
              Ler Aviso Completo <i data-lucide="chevron-right"></i>
            </button>
          </div>
        `;
      } else {
        annContainer.innerHTML = '';
      }
    }
  },

  /**
   * Render Projects Page with Filter
   */
  renderProjectsPage(filterCategory = 'all') {
    const container = document.getElementById('projects-grid-page');
    if (!container) return;

    let projects = InovaDB.getProjects();
    if (filterCategory !== 'all') {
      projects = projects.filter(p => p.category.toLowerCase().includes(filterCategory.toLowerCase()));
    }

    container.innerHTML = projects.map(p => `
      <div class="glass-card gold-hover" style="display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="height: 200px; border-radius: var(--radius-md); overflow: hidden; margin-bottom: 1.25rem; position: relative;">
            <img src="${p.coverImage}" alt="${p.title}" style="width: 100%; height: 100%; object-fit: cover;">
            <span class="badge badge-gold" style="position: absolute; top: 12px; left: 12px;">${p.status}</span>
          </div>
          <span class="badge badge-blue" style="font-size: 0.72rem;">${p.category}</span>
          <h3 style="font-size: 1.25rem; margin: 0.6rem 0 0.4rem 0;">${p.title}</h3>
          <p class="text-secondary" style="font-size: 0.9rem; line-height: 1.5; margin-bottom: 1.25rem;">${p.description}</p>
        </div>
        <div style="border-top: 1px solid var(--border-glass); padding-top: 1rem; margin-top: 1rem;">
          <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 0.35rem;">
            <span class="text-muted">Orçamento: <strong>${p.budget}</strong></span>
            <strong class="text-gold">${p.progress}%</strong>
          </div>
          <div style="height: 6px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden; margin-bottom: 1rem;">
            <div style="height: 100%; width: ${p.progress}%; background: var(--gold-gradient);"></div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.78rem; color: var(--text-dim);">
            <span>${p.lead}</span>
            <span>Atualizado: ${p.updatedAt}</span>
          </div>
        </div>
      </div>
    `).join('');

    lucide.createIcons();
  },

  /**
   * Render News Page
   */
  renderNewsPage(filterCategory = 'all') {
    const container = document.getElementById('news-grid-page');
    if (!container) return;

    let news = InovaDB.getNews();
    if (filterCategory !== 'all') {
      news = news.filter(n => n.category.toLowerCase().includes(filterCategory.toLowerCase()));
    }

    container.innerHTML = news.map(n => `
      <div class="glass-card gold-hover" style="cursor: pointer; display: flex; flex-direction: column; justify-content: space-between;" onclick="InovaApp.openArticleModal('${n.id}')">
        <div>
          <div style="height: 200px; border-radius: var(--radius-md); overflow: hidden; margin-bottom: 1.25rem;">
            <img src="${n.coverImage}" alt="${n.title}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
            <span class="badge badge-gold" style="font-size: 0.72rem;">${n.category}</span>
            <span style="font-size: 0.78rem; color: var(--text-dim);">${n.readTime}</span>
          </div>
          <h3 style="font-size: 1.25rem; margin-bottom: 0.5rem; line-height: 1.35;">${n.title}</h3>
          <p class="text-secondary" style="font-size: 0.88rem; line-height: 1.5; margin-bottom: 1rem;">${n.excerpt}</p>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-dim); border-top: 1px solid var(--border-glass); padding-top: 0.75rem;">
          <span>Por <strong>${n.author}</strong></span>
          <span>${n.date}</span>
        </div>
      </div>
    `).join('');

    lucide.createIcons();
  },

  openArticleModal(newsId) {
    const article = InovaDB.getNews().find(n => n.id === newsId);
    if (!article) return;

    const modalContent = document.getElementById('article-modal-content');
    if (!modalContent) return;

    modalContent.innerHTML = `
      <div style="position: relative; height: 260px; border-radius: var(--radius-xl) var(--radius-xl) 0 0; overflow: hidden;">
        <img src="${article.coverImage}" alt="${article.title}" style="width: 100%; height: 100%; object-fit: cover;">
        <button class="modal-close" onclick="InovaApp.closeModal('modal-article-view')" style="position: absolute; top: 16px; right: 16px; background: rgba(0,0,0,0.6); color: white;">
          <i data-lucide="x"></i>
        </button>
      </div>
      <div style="padding: 2rem;">
        <div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.75rem;">
          <span class="badge badge-gold">${article.category}</span>
          <span class="text-dim" style="font-size: 0.82rem;">${article.date} • ${article.readTime} de leitura</span>
        </div>
        <h2 style="font-size: 1.85rem; margin-bottom: 1rem; line-height: 1.25;">${article.title}</h2>
        <div style="font-size: 1.05rem; color: var(--text-secondary); font-style: italic; margin-bottom: 1.5rem; border-left: 3px solid var(--gold-400); padding-left: 1rem;">
          ${article.excerpt}
        </div>
        <div style="font-size: 0.98rem; line-height: 1.8; color: var(--text-primary); white-space: pre-line; margin-bottom: 2rem;">
          ${article.content}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-glass); padding-top: 1.25rem;">
          <span style="font-size: 0.85rem; color: var(--text-muted);">Autor: <strong>${article.author}</strong></span>
          <button class="btn btn-gold btn-sm" onclick="navigator.clipboard.writeText(window.location.href); InovaApp.toast('Copiado', 'Link da matéria copiado!', 'success');">
            <i data-lucide="share-2"></i> Compartilhar
          </button>
        </div>
      </div>
    `;

    lucide.createIcons();
    this.openModal('modal-article-view');
  },

  /**
   * Render Calendar & Events
   */
  renderCalendarPage() {
    const container = document.getElementById('events-calendar-list');
    if (!container) return;

    const events = InovaDB.getEvents();

    container.innerHTML = events.map(e => `
      <div class="glass-card gold-hover" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;">
        <div style="display: flex; align-items: center; gap: 1.5rem;">
          <div style="background: rgba(212, 175, 55, 0.12); border: 1px solid var(--border-gold-subtle); border-radius: var(--radius-md); padding: 0.75rem 1.25rem; text-align: center; min-width: 90px;">
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--gold-300);">${e.date.split('-')[2]}</div>
            <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">AGO/SET</div>
          </div>
          <div>
            <span class="badge badge-gold" style="font-size: 0.72rem;">${e.category}</span>
            <h3 style="font-size: 1.2rem; margin: 0.35rem 0;">${e.title}</h3>
            <p class="text-secondary" style="font-size: 0.85rem; display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="map-pin" style="width: 14px; color: var(--gold-400);"></i> ${e.location} • 
              <i data-lucide="clock" style="width: 14px; color: var(--blue-soft-400);"></i> ${e.time}
            </p>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 1rem;">
          <div style="text-align: right;">
            <div style="font-size: 0.85rem; font-weight: 700; color: var(--gold-400);">${e.rsvps} inscritos</div>
            <div style="font-size: 0.75rem; color: var(--text-dim);">Capacidade: ${e.capacity}</div>
          </div>
          <button class="btn btn-gold btn-sm" onclick="InovaApp.rsvpEvent('${e.id}')">
            <i data-lucide="ticket"></i> Confirmar Presença
          </button>
        </div>
      </div>
    `).join('');

    lucide.createIcons();
  },

  rsvpEvent(eventId) {
    const user = InovaAuth.getCurrentUser();
    if (!user) {
      this.toast('Acesso Necessário', 'Faça login com seu RA para confirmar presença no evento.', 'warning');
      this.openLoginModal('student');
      return;
    }

    const events = InovaDB.getEvents();
    const eventItem = events.find(e => e.id === eventId);
    if (eventItem) {
      eventItem.rsvps = (eventItem.rsvps || 0) + 1;
      InovaDB.set(InovaDB.KEYS.EVENTS, events);
      this.toast('Presença Confirmada!', `Você foi inscrito com sucesso em '${eventItem.title}'!`, 'success');
      this.renderCalendarPage();
    }
  },

  /**
   * Render Gallery
   */
  renderGalleryPage() {
    const container = document.getElementById('gallery-grid-container');
    if (!container) return;

    const gallery = InovaDB.getGallery();
    container.innerHTML = gallery.map(g => `
      <div class="glass-card gold-hover" style="padding: 0.75rem; cursor: pointer;" onclick="InovaApp.openGalleryLightbox('${g.cover}', '${g.title}')">
        <div style="height: 240px; border-radius: var(--radius-md); overflow: hidden; position: relative;">
          <img src="${g.cover}" alt="${g.title}" style="width: 100%; height: 100%; object-fit: cover;">
          <div style="position: absolute; inset: 0; background: linear-gradient(to top, rgba(5,10,25,0.85) 0%, transparent 60%); display: flex; flex-direction: column; justify-content: flex-end; padding: 1.25rem;">
            <span class="badge badge-gold" style="width: fit-content; font-size: 0.7rem; margin-bottom: 0.35rem;">${g.category}</span>
            <h4 style="font-size: 1.1rem; color: white;">${g.title}</h4>
            <span style="font-size: 0.75rem; color: var(--gold-300);">${g.photosCount} fotos • ${g.date}</span>
          </div>
        </div>
      </div>
    `).join('');

    lucide.createIcons();
  },

  openGalleryLightbox(src, title) {
    const lightboxModal = document.getElementById('modal-lightbox');
    const imgEl = document.getElementById('lightbox-image');
    const titleEl = document.getElementById('lightbox-title');
    if (imgEl && titleEl) {
      imgEl.src = src;
      titleEl.textContent = title;
      this.openModal('modal-lightbox');
    }
  },

  /**
   * Render Announcements Page
   */
  renderAnnouncementsPage() {
    const container = document.getElementById('announcements-list-page');
    if (!container) return;

    const announcements = InovaDB.getAnnouncements();
    container.innerHTML = announcements.map(a => `
      <div class="glass-card ${a.priority === 'URGENTE' ? 'gold-hover' : ''}">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem;">
          <span class="badge ${a.priority === 'URGENTE' ? 'badge-danger' : 'badge-gold'}">${a.priority}</span>
          <span class="text-dim" style="font-size: 0.82rem;">${a.date} • ${a.author}</span>
        </div>
        <h3 style="font-size: 1.25rem; margin-bottom: 0.6rem;">${a.title}</h3>
        <p class="text-secondary" style="font-size: 0.95rem; line-height: 1.6;">${a.content}</p>
      </div>
    `).join('');

    lucide.createIcons();
  },

  /**
   * Handle Public Contact / Ouvidoria Form
   */
  handleContactSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('contact-name')?.value;
    const email = document.getElementById('contact-email')?.value;
    const subject = document.getElementById('contact-subject')?.value;
    const message = document.getElementById('contact-message')?.value;

    InovaSecurity.logAudit({
      actor: name || 'Visitante',
      role: 'PUBLIC',
      action: 'CONTATO_PUBLICO',
      category: 'Ouvidoria',
      details: `Mensagem pública enviada por ${email}: ${subject}`
    });

    this.toast('Mensagem Enviada', 'Agradecemos seu contato! A diretoria do Grêmio responderá em breve.', 'success');
    e.target.reset();
  },

  /**
   * Cookie Consent Banner (LGPD)
   */
  initCookieBanner() {
    const consent = localStorage.getItem('inova_cookie_consent');
    const banner = document.getElementById('cookie-consent-banner');
    if (!consent && banner) {
      banner.style.display = 'flex';
    }
  },

  acceptCookies() {
    localStorage.setItem('inova_cookie_consent', 'accepted');
    const banner = document.getElementById('cookie-consent-banner');
    if (banner) banner.style.display = 'none';
    this.toast('Privacidade & LGPD', 'Suas preferências de privacidade foram salvas.', 'info');
  }
};

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  InovaApp.init();
});

window.InovaApp = InovaApp;
