/**
 * INOVA - ADMIN DASHBOARD & CONTENT MANAGEMENT SYSTEM
 * Complete management of Projects, News, Events, Announcements, Polls, Ouvidoria Tickets, Users & Security Audit Logs
 */

const InovaAdminPortal = {
  currentTab: 'dashboard',
  accessChart: null,
  devicesChart: null,

  /**
   * Render Admin Portal
   */
  render() {
    const admin = InovaAuth.getCurrentUser();
    const container = document.getElementById('admin-portal-view');
    if (!container) return;

    if (!admin || (admin.role !== 'ROLE_ADMIN' && admin.role !== 'ROLE_MASTER')) {
      container.innerHTML = `
        <div class="glass-card text-center" style="max-width: 540px; margin: 4rem auto;">
          <div style="font-size: 3rem; color: var(--gold-400); margin-bottom: 1rem;">🛡️</div>
          <h2 style="margin-bottom: 0.5rem;">Acesso Administrativo Restrito</h2>
          <p class="text-secondary" style="margin-bottom: 1.5rem;">Este painel é de uso exclusivo da diretoria do Grêmio INOVA e coordenação escolar.</p>
          <button class="btn btn-gold" onclick="InovaApp.openLoginModal('admin')">
            <i data-lucide="shield-check"></i> Fazer Login Administrativo
          </button>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    container.innerHTML = `
      <div class="container section-padding" style="padding-top: 2rem;">
        <!-- Admin Top Bar -->
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem;">
          <div>
            <span class="badge badge-gold"><i data-lucide="shield-check"></i> Painel de Gestão & Administração</span>
            <h1 style="font-size: 2rem; margin-top: 0.35rem;">Gestão Oficial <span class="text-gold">INOVA</span></h1>
            <p class="text-secondary">${admin.name} • ${admin.position || 'Administrador'}</p>
          </div>
          <div style="display: flex; gap: 0.75rem;">
            <button class="btn btn-glass" onclick="InovaApp.navigate('home')">
              <i data-lucide="external-link"></i> Ver Portal Público
            </button>
            <button class="btn btn-danger" onclick="InovaAuth.logout()">
              <i data-lucide="log-out"></i> Encerrar Sessão
            </button>
          </div>
        </div>

        <!-- Admin Layout -->
        <div class="admin-layout">
          <!-- Sidebar Nav -->
          <div class="admin-sidebar">
            <div class="admin-role-badge">
              <i data-lucide="lock" style="width: 16px;"></i> ${admin.role === 'ROLE_MASTER' ? 'Acesso Master TI' : 'Diretoria Executiva'}
            </div>

            <ul class="admin-nav-list">
              <li class="admin-nav-item ${this.currentTab === 'dashboard' ? 'active' : ''}">
                <button onclick="InovaAdminPortal.switchTab('dashboard')">
                  <i data-lucide="bar-chart-3"></i> Dashboard & Métricas
                </button>
              </li>
              <li class="admin-nav-item ${this.currentTab === 'projects' ? 'active' : ''}">
                <button onclick="InovaAdminPortal.switchTab('projects')">
                  <i data-lucide="folder-kanban"></i> Gestão de Projetos
                </button>
              </li>
              <li class="admin-nav-item ${this.currentTab === 'news' ? 'active' : ''}">
                <button onclick="InovaAdminPortal.switchTab('news')">
                  <i data-lucide="newspaper"></i> Jornal & Notícias
                </button>
              </li>
              <li class="admin-nav-item ${this.currentTab === 'events' ? 'active' : ''}">
                <button onclick="InovaAdminPortal.switchTab('events')">
                  <i data-lucide="calendar"></i> Eventos & Calendário
                </button>
              </li>
              <li class="admin-nav-item ${this.currentTab === 'announcements' ? 'active' : ''}">
                <button onclick="InovaAdminPortal.switchTab('announcements')">
                  <i data-lucide="megaphone"></i> Comunicados Oficiais
                </button>
              </li>
              <li class="admin-nav-item ${this.currentTab === 'polls' ? 'active' : ''}">
                <button onclick="InovaAdminPortal.switchTab('polls')">
                  <i data-lucide="vote"></i> Enquetes & Votações
                </button>
              </li>
              <li class="admin-nav-item ${this.currentTab === 'tickets' ? 'active' : ''}">
                <button onclick="InovaAdminPortal.switchTab('tickets')">
                  <i data-lucide="message-square"></i> Ouvidoria & Chamados
                </button>
              </li>
              <li class="admin-nav-item ${this.currentTab === 'users' ? 'active' : ''}">
                <button onclick="InovaAdminPortal.switchTab('users')">
                  <i data-lucide="users"></i> Alunos & RAs
                </button>
              </li>
              <li class="admin-nav-item ${this.currentTab === 'audit' ? 'active' : ''}">
                <button onclick="InovaAdminPortal.switchTab('audit')">
                  <i data-lucide="shield-alert"></i> Auditoria de Segurança
                </button>
              </li>
            </ul>
          </div>

          <!-- Content Tab Area -->
          <div class="admin-content-area" id="admin-tab-content">
            ${this.renderTabContent()}
          </div>
        </div>
      </div>

      <!-- General Admin Action Modal -->
      <div id="modal-admin-form" class="modal-overlay">
        <div class="modal-content" id="modal-admin-form-content">
          <!-- Dynamic Content -->
        </div>
      </div>
    `;

    lucide.createIcons();

    if (this.currentTab === 'dashboard') {
      this.initCharts();
    }
  },

  switchTab(tabName) {
    this.currentTab = tabName;
    const content = document.getElementById('admin-tab-content');
    if (content) {
      content.innerHTML = this.renderTabContent();
      lucide.createIcons();
    }
    // Update active nav
    document.querySelectorAll('.admin-nav-item').forEach(item => item.classList.remove('active'));
    event?.currentTarget?.parentElement?.classList.add('active');

    if (tabName === 'dashboard') {
      setTimeout(() => this.initCharts(), 100);
    }
  },

  renderTabContent() {
    switch (this.currentTab) {
      case 'projects':
        return this.renderProjectsTab();
      case 'news':
        return this.renderNewsTab();
      case 'events':
        return this.renderEventsTab();
      case 'announcements':
        return this.renderAnnouncementsTab();
      case 'polls':
        return this.renderPollsTab();
      case 'tickets':
        return this.renderTicketsTab();
      case 'users':
        return this.renderUsersTab();
      case 'audit':
        return this.renderAuditTab();
      case 'dashboard':
      default:
        return this.renderDashboardTab();
    }
  },

  /**
   * Tab 1: Dashboard with KPI & Charts
   */
  renderDashboardTab() {
    const students = InovaDB.getStudents();
    const projects = InovaDB.getProjects();
    const news = InovaDB.getNews();
    const tickets = InovaDB.getTickets();
    const pendingTickets = tickets.filter(t => t.status === 'Pendente');

    return `
      <div>
        <!-- KPI Metrics -->
        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-icon-wrap"><i data-lucide="users"></i></div>
            <div>
              <div class="metric-val">${students.length * 280}+</div>
              <div class="metric-label">Alunos Ativos</div>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-icon-wrap blue"><i data-lucide="folder-kanban"></i></div>
            <div>
              <div class="metric-val">${projects.length}</div>
              <div class="metric-label">Projetos em Gestão</div>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-icon-wrap green"><i data-lucide="newspaper"></i></div>
            <div>
              <div class="metric-val">${news.length}</div>
              <div class="metric-label">Matérias Publicadas</div>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-icon-wrap" style="background: rgba(239, 68, 68, 0.12); color: #fca5a5; border-color: rgba(239, 68, 68, 0.3);">
              <i data-lucide="message-square"></i>
            </div>
            <div>
              <div class="metric-val">${pendingTickets.length}</div>
              <div class="metric-label">Chamados Pendentes</div>
            </div>
          </div>
        </div>

        <!-- Analytics Charts -->
        <div class="charts-grid">
          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title"><i data-lucide="trending-up"></i> Acessos ao Portal (Últimos 7 Dias)</h3>
              <span class="badge badge-gold">+34% vs Semana Anterior</span>
            </div>
            <div class="chart-canvas-wrap">
              <canvas id="chart-access-canvas"></canvas>
            </div>
          </div>

          <div class="chart-card">
            <div class="chart-header">
              <h3 class="chart-title"><i data-lucide="smartphone"></i> Dispositivos de Acesso</h3>
            </div>
            <div class="chart-canvas-wrap">
              <canvas id="chart-devices-canvas"></canvas>
            </div>
          </div>
        </div>

        <!-- Recent Audit Activities -->
        <div class="glass-card">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
            <h3 style="font-size: 1.15rem; font-weight: 700; display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="history" style="color: var(--gold-400);"></i> Atividades Recentes do Sistema
            </h3>
            <button class="btn btn-glass btn-sm" onclick="InovaAdminPortal.switchTab('audit')">Ver Todos os Logs</button>
          </div>
          <div class="table-responsive">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Horário</th>
                  <th>Usuário / Ator</th>
                  <th>Ação</th>
                  <th>Categoria</th>
                  <th>Detalhes</th>
                </tr>
              </thead>
              <tbody>
                ${InovaDB.getAuditLogs().slice(0, 5).map(log => `
                  <tr>
                    <td style="font-family: monospace; font-size: 0.8rem;">${log.formattedTime}</td>
                    <td><strong>${log.actor}</strong> <span class="badge badge-blue" style="font-size: 0.65rem;">${log.role}</span></td>
                    <td><span class="audit-log-badge audit-update">${log.action}</span></td>
                    <td>${log.category}</td>
                    <td>${log.details}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Initialize Chart.js
   */
  initCharts() {
    const accessCtx = document.getElementById('chart-access-canvas')?.getContext('2d');
    const devicesCtx = document.getElementById('chart-devices-canvas')?.getContext('2d');

    if (accessCtx && typeof Chart !== 'undefined') {
      if (this.accessChart) this.accessChart.destroy();

      this.accessChart = new Chart(accessCtx, {
        type: 'line',
        data: {
          labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
          datasets: [{
            label: 'Visitantes Únicos',
            data: [420, 580, 720, 890, 1140, 940, 680],
            borderColor: '#d4af37',
            backgroundColor: 'rgba(212, 175, 55, 0.12)',
            fill: true,
            tension: 0.35,
            pointBackgroundColor: '#f3c642',
            pointRadius: 4
          }, {
            label: 'Alunos Autenticados',
            data: [210, 340, 480, 610, 780, 520, 310],
            borderColor: '#38bdf8',
            backgroundColor: 'transparent',
            borderDash: [5, 5],
            tension: 0.35,
            pointRadius: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#cbd5e1', font: { family: 'Outfit' } } }
          },
          scales: {
            x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
            y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } }
          }
        }
      });
    }

    if (devicesCtx && typeof Chart !== 'undefined') {
      if (this.devicesChart) this.devicesChart.destroy();

      this.devicesChart = new Chart(devicesCtx, {
        type: 'doughnut',
        data: {
          labels: ['Mobile (Android/iOS)', 'Desktop', 'Tablets'],
          datasets: [{
            data: [68, 27, 5],
            backgroundColor: ['#d4af37', '#38bdf8', '#10b981'],
            borderColor: '#070d1d',
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { color: '#cbd5e1', font: { family: 'Outfit' } } }
          }
        }
      });
    }
  },

  /**
   * Tab 2: Projects Management
   */
  renderProjectsTab() {
    const projects = InovaDB.getProjects();

    return `
      <div>
        <div class="admin-table-controls">
          <div>
            <h2 style="font-size: 1.5rem;">Gestão de Projetos do Grêmio</h2>
            <p class="text-secondary" style="font-size: 0.9rem;">Cadastre, edite status e acompanhe o orçamento das iniciativas estudantis.</p>
          </div>
          <button class="btn btn-gold" onclick="InovaAdminPortal.openProjectModal()">
            <i data-lucide="plus-circle"></i> Novo Projeto
          </button>
        </div>

        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Título do Projeto</th>
                <th>Categoria</th>
                <th>Status</th>
                <th>Progresso</th>
                <th>Orçamento</th>
                <th>Diretoria Resp.</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${projects.map(p => `
                <tr>
                  <td><strong>${p.title}</strong></td>
                  <td><span class="badge badge-blue">${p.category}</span></td>
                  <td>
                    <span class="badge ${p.status === 'Concluído' ? 'badge-success' : (p.status === 'Em Execução' ? 'badge-gold' : 'badge-warning')}">
                      ${p.status}
                    </span>
                  </td>
                  <td>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                      <div style="width: 60px; height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                        <div style="width: ${p.progress}%; height: 100%; background: var(--gold-gradient);"></div>
                      </div>
                      <span style="font-size: 0.78rem;">${p.progress}%</span>
                    </div>
                  </td>
                  <td>${p.budget}</td>
                  <td>${p.lead}</td>
                  <td>
                    <div class="table-actions">
                      <button class="action-btn" onclick="InovaAdminPortal.openProjectModal('${p.id}')">
                        <i data-lucide="edit-3"></i>
                      </button>
                      <button class="action-btn btn-delete" onclick="InovaAdminPortal.deleteProject('${p.id}')">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  openProjectModal(projectId = null) {
    const project = projectId ? InovaDB.getProjects().find(p => p.id === projectId) : null;
    const modalContent = document.getElementById('modal-admin-form-content');
    if (!modalContent) return;

    modalContent.innerHTML = `
      <div class="modal-header">
        <h3 style="display: flex; align-items: center; gap: 0.5rem;">
          <i data-lucide="folder-plus" style="color: var(--gold-400);"></i> ${project ? 'Editar Projeto' : 'Novo Projeto Estudantil'}
        </h3>
        <button class="modal-close" onclick="InovaApp.closeModal('modal-admin-form')"><i data-lucide="x"></i></button>
      </div>
      <form onsubmit="InovaAdminPortal.saveProjectForm(event, '${projectId || ''}')">
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Título do Projeto</label>
            <input type="text" id="form-proj-title" class="form-input" value="${project ? project.title : ''}" required>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Categoria</label>
              <select id="form-proj-category" class="form-select">
                <option value="Infraestrutura & Lazer" ${project?.category === 'Infraestrutura & Lazer' ? 'selected' : ''}>Infraestrutura & Lazer</option>
                <option value="Esportes & Integração" ${project?.category === 'Esportes & Integração' ? 'selected' : ''}>Esportes & Integração</option>
                <option value="Ciência & Tecnologia" ${project?.category === 'Ciência & Tecnologia' ? 'selected' : ''}>Ciência & Tecnologia</option>
                <option value="Cultura & Arte" ${project?.category === 'Cultura & Arte' ? 'selected' : ''}>Cultura & Arte</option>
                <option value="Cidadania & Política Estudantil" ${project?.category === 'Cidadania & Política Estudantil' ? 'selected' : ''}>Cidadania & Política</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Status</label>
              <select id="form-proj-status" class="form-select">
                <option value="Planejado" ${project?.status === 'Planejado' ? 'selected' : ''}>Planejado</option>
                <option value="Em Execução" ${project?.status === 'Em Execução' ? 'selected' : ''}>Em Execução</option>
                <option value="Concluído" ${project?.status === 'Concluído' ? 'selected' : ''}>Concluído</option>
              </select>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Progresso (%)</label>
              <input type="number" id="form-proj-progress" class="form-input" min="0" max="100" value="${project ? project.progress : 10}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Orçamento Previsto (R$)</label>
              <input type="text" id="form-proj-budget" class="form-input" value="${project ? project.budget : 'R$ 1.500,00'}" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Diretoria Responsável</label>
            <input type="text" id="form-proj-lead" class="form-input" value="${project ? project.lead : 'Diretoria de Ação Estudantil'}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Descrição dos Objetivos</label>
            <textarea id="form-proj-desc" class="form-textarea" rows="3" required>${project ? project.description : ''}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">URL da Imagem de Capa</label>
            <input type="url" id="form-proj-img" class="form-input" value="${project ? project.coverImage : 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60'}">
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-glass" onclick="InovaApp.closeModal('modal-admin-form')">Cancelar</button>
          <button type="submit" class="btn btn-gold"><i data-lucide="check"></i> Salvar Projeto</button>
        </div>
      </form>
    `;
    lucide.createIcons();
    InovaApp.openModal('modal-admin-form');
  },

  saveProjectForm(e, projectId) {
    e.preventDefault();
    const data = {
      id: projectId || undefined,
      title: document.getElementById('form-proj-title').value,
      category: document.getElementById('form-proj-category').value,
      status: document.getElementById('form-proj-status').value,
      progress: parseInt(document.getElementById('form-proj-progress').value, 10),
      budget: document.getElementById('form-proj-budget').value,
      lead: document.getElementById('form-proj-lead').value,
      description: document.getElementById('form-proj-desc').value,
      coverImage: document.getElementById('form-proj-img').value
    };

    InovaDB.saveProject(data);
    InovaApp.closeModal('modal-admin-form');
    InovaApp.toast('Sucesso', 'Projeto salvo no banco de dados!', 'success');
    this.render();
  },

  deleteProject(id) {
    if (confirm('Tem certeza que deseja excluir este projeto?')) {
      InovaDB.deleteProject(id);
      InovaApp.toast('Excluído', 'Projeto removido com sucesso.', 'info');
      this.render();
    }
  },

  /**
   * Tab 3: News & Jornal Escolar
   */
  renderNewsTab() {
    const news = InovaDB.getNews();

    return `
      <div>
        <div class="admin-table-controls">
          <div>
            <h2 style="font-size: 1.5rem;">Jornal Escolar & Notícias</h2>
            <p class="text-secondary" style="font-size: 0.9rem;">Publique reportagens, artigos de opinião e guias pedagógicos.</p>
          </div>
          <button class="btn btn-gold" onclick="InovaAdminPortal.openNewsModal()">
            <i data-lucide="plus-circle"></i> Nova Matéria
          </button>
        </div>

        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Título da Matéria</th>
                <th>Categoria</th>
                <th>Autor</th>
                <th>Data</th>
                <th>Tempo Leitura</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${news.map(n => `
                <tr>
                  <td><strong>${n.title}</strong></td>
                  <td><span class="badge badge-gold">${n.category}</span></td>
                  <td>${n.author}</td>
                  <td>${n.date}</td>
                  <td>${n.readTime}</td>
                  <td>
                    <div class="table-actions">
                      <button class="action-btn" onclick="InovaAdminPortal.openNewsModal('${n.id}')">
                        <i data-lucide="edit-3"></i>
                      </button>
                      <button class="action-btn btn-delete" onclick="InovaAdminPortal.deleteNews('${n.id}')">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  openNewsModal(newsId = null) {
    const item = newsId ? InovaDB.getNews().find(n => n.id === newsId) : null;
    const modalContent = document.getElementById('modal-admin-form-content');
    if (!modalContent) return;

    modalContent.innerHTML = `
      <div class="modal-header">
        <h3 style="display: flex; align-items: center; gap: 0.5rem;">
          <i data-lucide="newspaper" style="color: var(--gold-400);"></i> ${item ? 'Editar Notícia' : 'Nova Matéria do Jornal'}
        </h3>
        <button class="modal-close" onclick="InovaApp.closeModal('modal-admin-form')"><i data-lucide="x"></i></button>
      </div>
      <form onsubmit="InovaAdminPortal.saveNewsForm(event, '${newsId || ''}')">
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Título da Notícia</label>
            <input type="text" id="form-news-title" class="form-input" value="${item ? item.title : ''}" required>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Categoria</label>
              <select id="form-news-category" class="form-select">
                <option value="Institucional" ${item?.category === 'Institucional' ? 'selected' : ''}>Institucional</option>
                <option value="Acadêmico & Dicas" ${item?.category === 'Acadêmico & Dicas' ? 'selected' : ''}>Acadêmico & Dicas</option>
                <option value="Esportes" ${item?.category === 'Esportes' ? 'selected' : ''}>Esportes</option>
                <option value="Tecnologia" ${item?.category === 'Tecnologia' ? 'selected' : ''}>Tecnologia</option>
                <option value="Cultura & Arte" ${item?.category === 'Cultura & Arte' ? 'selected' : ''}>Cultura & Arte</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Autor / Redação</label>
              <input type="text" id="form-news-author" class="form-input" value="${item ? item.author : 'Redação INOVA'}" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Resumo / Subtítulo</label>
            <textarea id="form-news-excerpt" class="form-textarea" rows="2" required>${item ? item.excerpt : ''}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Conteúdo Completo do Artigo</label>
            <textarea id="form-news-content" class="form-textarea" rows="5" required>${item ? item.content : ''}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">URL da Foto de Capa</label>
            <input type="url" id="form-news-img" class="form-input" value="${item ? item.coverImage : 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=60'}">
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-glass" onclick="InovaApp.closeModal('modal-admin-form')">Cancelar</button>
          <button type="submit" class="btn btn-gold"><i data-lucide="check"></i> Publicar Matéria</button>
        </div>
      </form>
    `;
    lucide.createIcons();
    InovaApp.openModal('modal-admin-form');
  },

  saveNewsForm(e, newsId) {
    e.preventDefault();
    const data = {
      id: newsId || undefined,
      title: document.getElementById('form-news-title').value,
      category: document.getElementById('form-news-category').value,
      author: document.getElementById('form-news-author').value,
      excerpt: document.getElementById('form-news-excerpt').value,
      content: document.getElementById('form-news-content').value,
      readTime: '4 min',
      coverImage: document.getElementById('form-news-img').value,
      tags: ['Grêmio', 'Notícias', 'Estudantes']
    };

    InovaDB.saveNews(data);
    InovaApp.closeModal('modal-admin-form');
    InovaApp.toast('Sucesso', 'Notícia publicada com sucesso no Jornal!', 'success');
    this.render();
  },

  deleteNews(id) {
    if (confirm('Tem certeza que deseja excluir esta notícia?')) {
      InovaDB.deleteNews(id);
      InovaApp.toast('Excluído', 'Notícia removida.', 'info');
      this.render();
    }
  },

  /**
   * Tab 4: Events & Calendar
   */
  renderEventsTab() {
    const events = InovaDB.getEvents();

    return `
      <div>
        <div class="admin-table-controls">
          <div>
            <h2 style="font-size: 1.5rem;">Eventos & Calendário Escolar</h2>
            <p class="text-secondary" style="font-size: 0.9rem;">Organize datas comemorativas, competições e assembleias.</p>
          </div>
          <button class="btn btn-gold" onclick="InovaAdminPortal.openEventModal()">
            <i data-lucide="plus-circle"></i> Novo Evento
          </button>
        </div>

        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Nome do Evento</th>
                <th>Data & Horário</th>
                <th>Local</th>
                <th>Categoria</th>
                <th>Inscritos / Capacidade</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${events.map(e => `
                <tr>
                  <td><strong>${e.title}</strong></td>
                  <td>${e.date} (${e.time})</td>
                  <td>${e.location}</td>
                  <td><span class="badge badge-gold">${e.category}</span></td>
                  <td>${e.rsvps} / ${e.capacity}</td>
                  <td>
                    <div class="table-actions">
                      <button class="action-btn btn-delete" onclick="InovaAdminPortal.deleteEvent('${e.id}')">
                        <i data-lucide="trash-2"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  openEventModal() {
    const modalContent = document.getElementById('modal-admin-form-content');
    if (!modalContent) return;

    modalContent.innerHTML = `
      <div class="modal-header">
        <h3 style="display: flex; align-items: center; gap: 0.5rem;">
          <i data-lucide="calendar-plus" style="color: var(--gold-400);"></i> Novo Evento Escolar
        </h3>
        <button class="modal-close" onclick="InovaApp.closeModal('modal-admin-form')"><i data-lucide="x"></i></button>
      </div>
      <form onsubmit="InovaAdminPortal.saveEventForm(event)">
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Título do Evento</label>
            <input type="text" id="form-evt-title" class="form-input" required>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Data</label>
              <input type="date" id="form-evt-date" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label">Horário</label>
              <input type="text" id="form-evt-time" class="form-input" placeholder="Ex.: 14:00 - 18:00" required>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Local na Escola</label>
              <input type="text" id="form-evt-location" class="form-input" placeholder="Ex.: Ginásio Poliesportivo" required>
            </div>
            <div class="form-group">
              <label class="form-label">Capacidade Máxima</label>
              <input type="number" id="form-evt-cap" class="form-input" value="300" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Descrição do Evento</label>
            <textarea id="form-evt-desc" class="form-textarea" rows="3" required></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-glass" onclick="InovaApp.closeModal('modal-admin-form')">Cancelar</button>
          <button type="submit" class="btn btn-gold"><i data-lucide="check"></i> Criar Evento</button>
        </div>
      </form>
    `;
    lucide.createIcons();
    InovaApp.openModal('modal-admin-form');
  },

  saveEventForm(e) {
    e.preventDefault();
    const data = {
      title: document.getElementById('form-evt-title').value,
      date: document.getElementById('form-evt-date').value,
      time: document.getElementById('form-evt-time').value,
      location: document.getElementById('form-evt-location').value,
      category: 'Geral',
      capacity: parseInt(document.getElementById('form-evt-cap').value, 10),
      rsvps: 0,
      description: document.getElementById('form-evt-desc').value,
      highlight: true
    };
    InovaDB.saveEvent(data);
    InovaApp.closeModal('modal-admin-form');
    InovaApp.toast('Sucesso', 'Evento cadastrado no calendário!', 'success');
    this.render();
  },

  deleteEvent(id) {
    if (confirm('Deseja cancelar este evento?')) {
      InovaDB.deleteEvent(id);
      InovaApp.toast('Removido', 'Evento excluído.', 'info');
      this.render();
    }
  },

  /**
   * Tab 5: Announcements
   */
  renderAnnouncementsTab() {
    const announcements = InovaDB.getAnnouncements();

    return `
      <div>
        <div class="admin-table-controls">
          <div>
            <h2 style="font-size: 1.5rem;">Comunicados Oficiais</h2>
            <p class="text-secondary" style="font-size: 0.9rem;">Emita avisos urgentes que aparecem com destaque no topo do portal.</p>
          </div>
          <button class="btn btn-gold" onclick="InovaAdminPortal.openAnnouncementModal()">
            <i data-lucide="plus-circle"></i> Novo Comunicado
          </button>
        </div>

        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Prioridade</th>
                <th>Título</th>
                <th>Data</th>
                <th>Responsável</th>
                <th>Conteúdo</th>
              </tr>
            </thead>
            <tbody>
              ${announcements.map(a => `
                <tr>
                  <td><span class="badge ${a.priority === 'URGENTE' ? 'badge-danger' : 'badge-gold'}">${a.priority}</span></td>
                  <td><strong>${a.title}</strong></td>
                  <td>${a.date}</td>
                  <td>${a.author}</td>
                  <td style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${a.content}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  openAnnouncementModal() {
    const modalContent = document.getElementById('modal-admin-form-content');
    if (!modalContent) return;

    modalContent.innerHTML = `
      <div class="modal-header">
        <h3 style="display: flex; align-items: center; gap: 0.5rem;">
          <i data-lucide="megaphone" style="color: var(--gold-400);"></i> Emitir Comunicado Oficial
        </h3>
        <button class="modal-close" onclick="InovaApp.closeModal('modal-admin-form')"><i data-lucide="x"></i></button>
      </div>
      <form onsubmit="InovaAdminPortal.saveAnnouncementForm(event)">
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Título do Comunicado</label>
            <input type="text" id="form-ann-title" class="form-input" required>
          </div>
          <div class="form-group">
            <label class="form-label">Nível de Prioridade</label>
            <select id="form-ann-priority" class="form-select">
              <option value="URGENTE">🔴 Urgente (Destaque Vermelho no Topo)</option>
              <option value="AVISO">🟡 Aviso Geral</option>
              <option value="INFORMATIVO">🔵 Informativo</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Texto do Comunicado</label>
            <textarea id="form-ann-content" class="form-textarea" rows="4" required></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-glass" onclick="InovaApp.closeModal('modal-admin-form')">Cancelar</button>
          <button type="submit" class="btn btn-gold"><i data-lucide="send"></i> Publicar Comunicado</button>
        </div>
      </form>
    `;
    lucide.createIcons();
    InovaApp.openModal('modal-admin-form');
  },

  saveAnnouncementForm(e) {
    e.preventDefault();
    const list = InovaDB.getAnnouncements();
    const newAnn = {
      id: 'com-' + Date.now(),
      title: document.getElementById('form-ann-title').value,
      priority: document.getElementById('form-ann-priority').value,
      date: new Intl.DateTimeFormat('pt-BR').format(new Date()),
      author: 'Presidência INOVA',
      content: document.getElementById('form-ann-content').value
    };

    list.unshift(newAnn);
    InovaDB.set(InovaDB.KEYS.ANNOUNCEMENTS, list);
    InovaApp.closeModal('modal-admin-form');
    InovaApp.toast('Publicado', 'Comunicado divulgado aos estudantes.', 'success');
    this.render();
  },

  /**
   * Tab 6: Polls Management
   */
  renderPollsTab() {
    const polls = InovaDB.getPolls();

    return `
      <div>
        <div class="admin-table-controls">
          <div>
            <h2 style="font-size: 1.5rem;">Gestão de Enquetes & Votações</h2>
            <p class="text-secondary" style="font-size: 0.9rem;">Crie consultas democráticas para os estudantes participarem com seu RA.</p>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 1.5rem;">
          ${polls.map(p => {
            const total = p.options.reduce((sum, o) => sum + (o.votesCount || 0), 0);
            return `
              <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                  <div>
                    <span class="badge badge-gold">${p.category}</span>
                    <h3 style="font-size: 1.25rem; margin-top: 0.35rem;">${p.title}</h3>
                  </div>
                  <div style="text-align: right;">
                    <div style="font-size: 1.4rem; font-weight: 800; color: var(--gold-400);">${total}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">Votos Totais</div>
                  </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 0.65rem;">
                  ${p.options.map(opt => {
                    const pct = total > 0 ? Math.round((opt.votesCount / total) * 100) : 0;
                    return `
                      <div>
                        <div style="display: flex; justify-content: space-between; font-size: 0.88rem; margin-bottom: 0.25rem;">
                          <span>${opt.text}</span>
                          <strong style="color: var(--gold-400);">${pct}% (${opt.votesCount} votos)</strong>
                        </div>
                        <div style="height: 8px; background: rgba(255,255,255,0.08); border-radius: 4px; overflow: hidden;">
                          <div style="height: 100%; width: ${pct}%; background: var(--gold-gradient);"></div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  /**
   * Tab 7: Ouvidoria & Tickets
   */
  renderTicketsTab() {
    const tickets = InovaDB.getTickets();

    return `
      <div>
        <div class="admin-table-controls">
          <div>
            <h2 style="font-size: 1.5rem;">Central de Ouvidoria dos Estudantes</h2>
            <p class="text-secondary" style="font-size: 0.9rem;">Responda às dúvidas, sugestões e solicitações enviadas pelos alunos.</p>
          </div>
        </div>

        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Aluno (RA)</th>
                <th>Tipo</th>
                <th>Assunto</th>
                <th>Status</th>
                <th>Data</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              ${tickets.map(t => `
                <tr>
                  <td style="font-family: monospace; color: var(--gold-400); font-weight: 700;">${t.id}</td>
                  <td><strong>${t.authorName}</strong><br><small style="color: var(--text-dim);">${t.ra}</small></td>
                  <td><span class="badge badge-blue">${t.category}</span></td>
                  <td><strong>${t.subject}</strong></td>
                  <td>
                    <span class="badge ${t.status === 'Respondido' ? 'badge-success' : 'badge-warning'}">${t.status}</span>
                  </td>
                  <td>${t.createdAt}</td>
                  <td>
                    <button class="btn btn-gold btn-sm" onclick="InovaAdminPortal.openTicketReplyModal('${t.id}')">
                      <i data-lucide="message-circle"></i> Responder
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  openTicketReplyModal(ticketId) {
    const ticket = InovaDB.getTickets().find(t => t.id === ticketId);
    if (!ticket) return;

    const modalContent = document.getElementById('modal-admin-form-content');
    if (!modalContent) return;

    modalContent.innerHTML = `
      <div class="modal-header">
        <h3 style="display: flex; align-items: center; gap: 0.5rem;">
          <i data-lucide="reply" style="color: var(--gold-400);"></i> Responder Chamado ${ticket.id}
        </h3>
        <button class="modal-close" onclick="InovaApp.closeModal('modal-admin-form')"><i data-lucide="x"></i></button>
      </div>
      <form onsubmit="InovaAdminPortal.saveTicketReply(event, '${ticket.id}')">
        <div class="modal-body">
          <div style="background: rgba(8,15,33,0.8); border: 1px solid var(--border-glass); padding: 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.25rem;">
            <p><strong>Aluno:</strong> ${ticket.authorName} (${ticket.ra})</p>
            <p><strong>Tipo:</strong> ${ticket.category} • <strong>Data:</strong> ${ticket.createdAt}</p>
            <p style="margin-top: 0.5rem; color: var(--text-secondary);">"${ticket.message}"</p>
          </div>
          <div class="form-group">
            <label class="form-label">Resposta Oficial da Diretoria do Grêmio</label>
            <textarea id="form-ticket-reply-text" class="form-textarea" rows="4" placeholder="Escreva a resposta clara e acolhedora que será exibida para o aluno..." required>${ticket.response || ''}</textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-glass" onclick="InovaApp.closeModal('modal-admin-form')">Cancelar</button>
          <button type="submit" class="btn btn-gold"><i data-lucide="send"></i> Enviar Resposta ao Aluno</button>
        </div>
      </form>
    `;
    lucide.createIcons();
    InovaApp.openModal('modal-admin-form');
  },

  saveTicketReply(e, ticketId) {
    e.preventDefault();
    const replyText = document.getElementById('form-ticket-reply-text').value;
    const admin = InovaAuth.getCurrentUser();

    InovaDB.replyTicket(ticketId, replyText, admin?.position || 'Diretoria INOVA');
    InovaApp.closeModal('modal-admin-form');
    InovaApp.toast('Enviado', 'Resposta transmitida com sucesso para a Área do Aluno.', 'success');
    this.render();
  },

  /**
   * Tab 8: Users & Students (RAs)
   */
  renderUsersTab() {
    const students = InovaDB.getStudents();
    const admins = InovaDB.getAdmins();

    return `
      <div>
        <div class="admin-table-controls">
          <div>
            <h2 style="font-size: 1.5rem;">Diretório de Alunos & Usuários</h2>
            <p class="text-secondary" style="font-size: 0.9rem;">Base de dados protegida em conformidade com as diretrizes da LGPD.</p>
          </div>
          <button class="btn btn-gold" onclick="InovaAdminPortal.openAddStudentModal()">
            <i data-lucide="user-plus"></i> Cadastrar Aluno
          </button>
        </div>

        <h3 style="font-size: 1.15rem; margin-bottom: 0.85rem; display: flex; align-items: center; gap: 0.4rem;">
          <i data-lucide="graduation-cap" style="color: var(--gold-400);"></i> Alunos Matriculados (${students.length})
        </h3>
        <div class="table-responsive" style="margin-bottom: 2rem;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Nome do Estudante</th>
                <th>Registro do Aluno (RA)</th>
                <th>Data de Nascimento</th>
                <th>Turma / Ano</th>
                <th>Perfil de Acesso</th>
              </tr>
            </thead>
            <tbody>
              ${students.map(s => `
                <tr>
                  <td><strong>${s.name}</strong></td>
                  <td style="font-family: monospace; color: var(--gold-400);">${s.ra}</td>
                  <td>${s.birthDate}</td>
                  <td>${s.classRoom}</td>
                  <td><span class="badge badge-blue">Estudante</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <h3 style="font-size: 1.15rem; margin-bottom: 0.85rem; display: flex; align-items: center; gap: 0.4rem;">
          <i data-lucide="shield" style="color: var(--gold-400);"></i> Administradores e Coordenação
        </h3>
        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Identificador</th>
                <th>Cargo</th>
                <th>Função / Permissões</th>
              </tr>
            </thead>
            <tbody>
              ${admins.map(a => `
                <tr>
                  <td><strong>${a.name}</strong></td>
                  <td style="font-family: monospace;">${a.id}</td>
                  <td>${a.position}</td>
                  <td><span class="badge badge-gold">${a.role}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  openAddStudentModal() {
    const modalContent = document.getElementById('modal-admin-form-content');
    if (!modalContent) return;

    modalContent.innerHTML = `
      <div class="modal-header">
        <h3 style="display: flex; align-items: center; gap: 0.5rem;">
          <i data-lucide="user-plus" style="color: var(--gold-400);"></i> Cadastrar Novo Aluno (RA)
        </h3>
        <button class="modal-close" onclick="InovaApp.closeModal('modal-admin-form')"><i data-lucide="x"></i></button>
      </div>
      <form onsubmit="InovaAdminPortal.saveNewStudent(event)">
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">Nome Completo do Aluno</label>
            <input type="text" id="form-std-name" class="form-input" required>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">RA (Registro do Aluno)</label>
              <input type="text" id="form-std-ra" class="form-input" placeholder="Ex.: 2026.0950-SP" required>
            </div>
            <div class="form-group">
              <label class="form-label">Data de Nascimento (DD/MM/AAAA)</label>
              <input type="text" id="form-std-birth" class="form-input" placeholder="DD/MM/AAAA" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Turma / Série</label>
            <input type="text" id="form-std-class" class="form-input" placeholder="Ex.: 2º Ano B - Ensino Médio" required>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-glass" onclick="InovaApp.closeModal('modal-admin-form')">Cancelar</button>
          <button type="submit" class="btn btn-gold"><i data-lucide="check"></i> Cadastrar Aluno</button>
        </div>
      </form>
    `;
    lucide.createIcons();
    InovaApp.openModal('modal-admin-form');
  },

  saveNewStudent(e) {
    e.preventDefault();
    const students = InovaDB.getStudents();
    const newStudent = {
      ra: document.getElementById('form-std-ra').value.trim(),
      name: document.getElementById('form-std-name').value.trim(),
      birthDate: document.getElementById('form-std-birth').value.trim(),
      classRoom: document.getElementById('form-std-class').value.trim(),
      email: `${document.getElementById('form-std-name').value.trim().toLowerCase().replace(/\s+/g, '.')}@escola.sp.gov.br`,
      role: 'ROLE_STUDENT',
      avatarColor: '#d4af37',
      joinedAt: new Date().toISOString().split('T')[0]
    };

    students.push(newStudent);
    InovaDB.set(InovaDB.KEYS.STUDENTS, students);
    InovaApp.closeModal('modal-admin-form');
    InovaApp.toast('Sucesso', `Aluno ${newStudent.name} cadastrado com RA ${newStudent.ra}!`, 'success');
    this.render();
  },

  /**
   * Tab 9: Security Audit Trail
   */
  renderAuditTab() {
    const logs = InovaDB.getAuditLogs();

    return `
      <div>
        <div class="admin-table-controls">
          <div>
            <h2 style="font-size: 1.5rem;">Trilha de Auditoria & Segurança Cibernética</h2>
            <p class="text-secondary" style="font-size: 0.9rem;">Registro imutável de todas as ações sensíveis, logins, bloqueios e alterações de dados.</p>
          </div>
          <button class="btn btn-glass" onclick="InovaAdminPortal.exportLogs()">
            <i data-lucide="download"></i> Exportar Logs (JSON)
          </button>
        </div>

        <div class="table-responsive">
          <table class="admin-table">
            <thead>
              <tr>
                <th>ID Registro</th>
                <th>Data / Hora</th>
                <th>Usuário / Ator</th>
                <th>Ação Executada</th>
                <th>Categoria</th>
                <th>IP Simulado</th>
                <th>Detalhes da Operação</th>
              </tr>
            </thead>
            <tbody>
              ${logs.map(log => `
                <tr>
                  <td style="font-family: monospace; font-size: 0.78rem; color: var(--gold-400);">${log.id}</td>
                  <td style="font-family: monospace; font-size: 0.8rem;">${log.formattedTime}</td>
                  <td><strong>${log.actor}</strong> <span class="badge badge-blue" style="font-size: 0.65rem;">${log.role}</span></td>
                  <td><span class="audit-log-badge audit-update">${log.action}</span></td>
                  <td>${log.category}</td>
                  <td style="font-family: monospace; font-size: 0.78rem; color: var(--text-dim);">${log.ip}</td>
                  <td>${log.details}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  exportLogs() {
    const logs = InovaDB.getAuditLogs();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `inova_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    InovaApp.toast('Exportado', 'Arquivo de auditoria baixado com sucesso.', 'info');
  }
};

window.InovaAdminPortal = InovaAdminPortal;
