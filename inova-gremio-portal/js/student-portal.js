/**
 * INOVA - STUDENT PORTAL CONTROLLER (ÁREA DO ALUNO)
 * Manages Enquetes (Polls), Ouvidoria Tickets, Birthday Confetti & Digital Student Council ID Card
 */

const InovaStudentPortal = {
  currentTab: 'overview',

  /**
   * Render the entire Student Portal view
   */
  render() {
    const student = InovaAuth.getCurrentUser();
    const container = document.getElementById('student-portal-view');
    if (!container) return;

    if (!student || student.role !== 'ROLE_STUDENT') {
      container.innerHTML = `
        <div class="glass-card text-center" style="max-width: 540px; margin: 4rem auto;">
          <div style="font-size: 3rem; color: var(--gold-400); margin-bottom: 1rem;">🔒</div>
          <h2 style="margin-bottom: 0.5rem;">Área Restrita aos Alunos</h2>
          <p class="text-secondary" style="margin-bottom: 1.5rem;">Por favor, realize seu login com RA e Data de Nascimento para acessar seu painel estudantil.</p>
          <button class="btn btn-gold" onclick="InovaApp.openLoginModal('student')">
            <i data-lucide="log-in"></i> Fazer Login do Aluno
          </button>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    // Check birthday and trigger celebration
    if (student.isBirthday) {
      setTimeout(() => this.triggerBirthdayCelebration(student), 400);
    }

    container.innerHTML = `
      <div class="container section-padding" style="padding-top: 2rem;">
        <!-- Student Header -->
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem;">
          <div>
            <span class="badge badge-gold"><i data-lucide="sparkles"></i> Portal Oficial do Aluno</span>
            <h1 style="font-size: 2rem; margin-top: 0.35rem;">Bem-vindo(a), <span class="text-gold">${student.name}</span></h1>
            <p class="text-secondary">${student.classRoom} • Matrícula Ativa</p>
          </div>
          <div style="display: flex; gap: 0.75rem;">
            <button class="btn btn-glass" onclick="InovaApp.openModal('modal-carteirinha')">
              <i data-lucide="credit-card"></i> Carteirinha Digital
            </button>
            <button class="btn btn-danger" onclick="InovaAuth.logout()">
              <i data-lucide="log-out"></i> Sair
            </button>
          </div>
        </div>

        <!-- Birthday Banner if applicable -->
        ${student.isBirthday ? this.getBirthdayBannerHTML(student) : ''}

        <!-- Portal Grid Layout -->
        <div class="student-portal-layout">
          <!-- Sidebar -->
          <div class="student-profile-card">
            <div class="student-avatar-wrap">
              <div class="student-avatar" style="background: ${student.avatarColor}20; color: ${student.avatarColor};">
                ${student.name.charAt(0)}
              </div>
            </div>
            <h3 class="student-name">${student.name}</h3>
            <div class="student-ra-badge">
              <i data-lucide="hash" style="width: 14px;"></i> RA: ${student.ra}
            </div>
            <p class="text-muted" style="font-size: 0.85rem; margin-bottom: 1.25rem;">${student.email}</p>

            <ul class="student-nav-menu">
              <li class="student-nav-item ${this.currentTab === 'overview' ? 'active' : ''}">
                <button onclick="InovaStudentPortal.switchTab('overview')">
                  <i data-lucide="layout-dashboard"></i> Visão Geral & Avisos
                </button>
              </li>
              <li class="student-nav-item ${this.currentTab === 'polls' ? 'active' : ''}">
                <button onclick="InovaStudentPortal.switchTab('polls')">
                  <i data-lucide="vote"></i> Enquetes & Votações
                </button>
              </li>
              <li class="student-nav-item ${this.currentTab === 'tickets' ? 'active' : ''}">
                <button onclick="InovaStudentPortal.switchTab('tickets')">
                  <i data-lucide="message-square"></i> Minhas Dúvidas & Sugestões
                </button>
              </li>
              <li class="student-nav-item ${this.currentTab === 'card' ? 'active' : ''}">
                <button onclick="InovaStudentPortal.switchTab('card')">
                  <i data-lucide="id-card"></i> Carteirinha do Grêmio
                </button>
              </li>
            </ul>
          </div>

          <!-- Main Content Area -->
          <div class="student-content-area" id="student-tab-content">
            ${this.renderTabContent(student)}
          </div>
        </div>
      </div>

      <!-- Digital ID Card Modal -->
      <div id="modal-carteirinha" class="modal-overlay">
        <div class="modal-content" style="max-width: 500px;">
          <div class="modal-header">
            <h3 style="display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="badge-check" style="color: var(--gold-400);"></i> Carteirinha Digital Estudantil
            </h3>
            <button class="modal-close" onclick="InovaApp.closeModal('modal-carteirinha')"><i data-lucide="x"></i></button>
          </div>
          <div class="modal-body" style="padding: 1.5rem 2rem;">
            ${this.getVirtualCardHTML(student)}
          </div>
          <div class="modal-footer">
            <button class="btn btn-gold btn-sm" onclick="window.print()">
              <i data-lucide="printer"></i> Imprimir Carteirinha
            </button>
            <button class="btn btn-glass btn-sm" onclick="InovaApp.closeModal('modal-carteirinha')">Fechar</button>
          </div>
        </div>
      </div>
    `;

    lucide.createIcons();
  },

  switchTab(tabName) {
    this.currentTab = tabName;
    const student = InovaAuth.getCurrentUser();
    const content = document.getElementById('student-tab-content');
    if (content && student) {
      content.innerHTML = this.renderTabContent(student);
      lucide.createIcons();
    }
    // Update active class on nav
    document.querySelectorAll('.student-nav-item').forEach(item => item.classList.remove('active'));
    event?.currentTarget?.parentElement?.classList.add('active');
  },

  renderTabContent(student) {
    switch (this.currentTab) {
      case 'polls':
        return this.renderPollsSection(student);
      case 'tickets':
        return this.renderTicketsSection(student);
      case 'card':
        return this.renderCardSection(student);
      case 'overview':
      default:
        return this.renderOverviewSection(student);
    }
  },

  /**
   * Tab 1: Overview
   */
  renderOverviewSection(student) {
    const announcements = InovaDB.getAnnouncements();
    const events = InovaDB.getEvents().slice(0, 2);
    const polls = InovaDB.getPolls();
    const unvotedPolls = polls.filter(p => !p.votedRas || !p.votedRas.includes(student.ra));

    return `
      <div style="display: flex; flex-direction: column; gap: 1.75rem;">
        <!-- Quick Stats Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
          <div class="glass-card" style="padding: 1.25rem;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span class="text-muted" style="font-size: 0.85rem;">Enquetes Abertas</span>
              <i data-lucide="vote" style="color: var(--gold-400);"></i>
            </div>
            <div style="font-size: 1.8rem; font-weight: 800; margin-top: 0.35rem;">${unvotedPolls.length}</div>
            <span style="font-size: 0.78rem; color: var(--gold-400);">
              ${unvotedPolls.length > 0 ? 'Você possui votações pendentes!' : 'Você já votou em todas!'}
            </span>
          </div>

          <div class="glass-card" style="padding: 1.25rem;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span class="text-muted" style="font-size: 0.85rem;">Próximos Eventos</span>
              <i data-lucide="calendar" style="color: var(--blue-soft-400);"></i>
            </div>
            <div style="font-size: 1.8rem; font-weight: 800; margin-top: 0.35rem;">${events.length}</div>
            <span style="font-size: 0.78rem; color: var(--blue-soft-400);">Inscrições abertas</span>
          </div>

          <div class="glass-card" style="padding: 1.25rem;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span class="text-muted" style="font-size: 0.85rem;">Status do Grêmio</span>
              <i data-lucide="shield-check" style="color: var(--color-success);"></i>
            </div>
            <div style="font-size: 1.8rem; font-weight: 800; margin-top: 0.35rem; color: var(--color-success);">Ativo</div>
            <span style="font-size: 0.78rem; color: var(--text-muted);">Gestão INOVA 2026/2027</span>
          </div>
        </div>

        <!-- Official Announcements for Students -->
        <div class="glass-card">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem;">
            <h3 style="font-size: 1.2rem; display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="megaphone" style="color: var(--gold-400);"></i> Comunicados da Diretoria
            </h3>
            <span class="badge badge-gold">Mural Estudantil</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            ${announcements.map(ann => `
              <div style="background: rgba(8, 15, 33, 0.6); border: 1px solid var(--border-glass); border-radius: var(--radius-md); padding: 1.1rem 1.25rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
                  <span class="badge ${ann.priority === 'URGENTE' ? 'badge-danger' : 'badge-blue'}">${ann.priority}</span>
                  <span style="font-size: 0.78rem; color: var(--text-dim);">${ann.date}</span>
                </div>
                <h4 style="font-size: 1rem; margin-bottom: 0.35rem;">${ann.title}</h4>
                <p class="text-secondary" style="font-size: 0.88rem;">${ann.content}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Tab 2: Enquetes (Polls)
   */
  renderPollsSection(student) {
    const polls = InovaDB.getPolls();

    return `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <div class="glass-card" style="background: linear-gradient(135deg, rgba(12, 22, 47, 0.9), rgba(212, 175, 55, 0.08));">
          <h2 style="font-size: 1.5rem; margin-bottom: 0.4rem;">Democracia Estudantil & Votações</h2>
          <p class="text-secondary">Sua voz define os rumos da nossa escola. Cada aluno tem direito a 1 voto auditável por RA em cada enquete ativa.</p>
        </div>

        <div class="polls-grid">
          ${polls.map(poll => {
            const hasVoted = poll.votedRas && poll.votedRas.includes(student.ra);
            const totalVotes = poll.options.reduce((acc, opt) => acc + (opt.votesCount || 0), 0);

            return `
              <div class="poll-card">
                <div class="poll-header">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span class="badge badge-gold"><i data-lucide="tag"></i> ${poll.category}</span>
                    <span style="font-size: 0.78rem; color: var(--text-dim);">${totalVotes} votos registrados</span>
                  </div>
                  <h3 class="poll-title">${poll.title}</h3>
                  <p class="text-secondary" style="font-size: 0.85rem;">${poll.description}</p>
                </div>

                <div class="poll-options">
                  ${poll.options.map((opt, idx) => {
                    const pct = totalVotes > 0 ? Math.round((opt.votesCount / totalVotes) * 100) : 0;
                    return `
                      <button class="poll-option-btn" 
                              onclick="InovaStudentPortal.vote('${poll.id}', ${idx}, '${student.ra}')"
                              ${hasVoted ? 'disabled style="cursor: default;"' : ''}>
                        <div class="poll-progress-bar" style="width: ${hasVoted ? pct : 0}%;"></div>
                        <span class="poll-option-text">${opt.text}</span>
                        ${hasVoted ? `<span class="poll-option-pct">${pct}% (${opt.votesCount})</span>` : ''}
                      </button>
                    `;
                  }).join('')}
                </div>

                <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 0.5rem; font-size: 0.8rem;">
                  <span class="text-dim"><i data-lucide="clock"></i> Expira em: ${poll.expiresAt}</span>
                  ${hasVoted 
                    ? `<span style="color: var(--color-success); font-weight: 700; display: flex; align-items: center; gap: 0.3rem;"><i data-lucide="check-circle-2"></i> Voto Computado</span>`
                    : `<span style="color: var(--gold-400); font-weight: 600;">Clique para votar</span>`
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  /**
   * Vote in Poll Action
   */
  vote(pollId, optionIndex, studentRa) {
    const result = InovaDB.votePoll(pollId, optionIndex, studentRa);
    if (result.success) {
      InovaApp.toast('Sucesso', result.message, 'success');
      this.triggerConfetti();
      this.render();
    } else {
      InovaApp.toast('Aviso', result.message, 'warning');
    }
  },

  /**
   * Tab 3: Ouvidoria Estudantil & Tickets
   */
  renderTicketsSection(student) {
    const allTickets = InovaDB.getTickets();
    const studentTickets = allTickets.filter(t => t.ra === student.ra);

    return `
      <div style="display: flex; flex-direction: column; gap: 1.75rem;">
        <!-- Submit Ticket Form -->
        <div class="glass-card">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem;">
            <h3 style="font-size: 1.25rem; display: flex; align-items: center; gap: 0.5rem;">
              <i data-lucide="send" style="color: var(--gold-400);"></i> Enviar Dúvida, Sugestão ou Reclamação
            </h3>
            <span class="badge badge-blue">Atendimento Grêmio</span>
          </div>
          <form onsubmit="InovaStudentPortal.handleTicketSubmit(event, '${student.ra}', '${student.name}')">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label class="form-label">Tipo de Manifestação</label>
                <select id="ticket-category" class="form-select" required>
                  <option value="Sugestão">💡 Sugestão para a Escola / Grêmio</option>
                  <option value="Dúvida">❓ Dúvida sobre Projetos ou Eventos</option>
                  <option value="Reclamação">⚠️ Reclamação / Problema Estrutural</option>
                  <option value="Elogio">⭐ Elogio à Gestão</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Assunto</label>
                <input type="text" id="ticket-subject" class="form-input" placeholder="Ex.: Iluminação da quadra de vôlei" required>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Mensagem Detalhada</label>
              <textarea id="ticket-message" class="form-textarea" rows="3" placeholder="Explique sua solicitação com o máximo de detalhes..." required></textarea>
            </div>
            <div style="display: flex; justify-content: flex-end;">
              <button type="submit" class="btn btn-gold">
                <i data-lucide="send"></i> Enviar Manifestação
              </button>
            </div>
          </form>
        </div>

        <!-- Student's Existing Tickets -->
        <div>
          <h3 style="font-size: 1.2rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
            <i data-lucide="history" style="color: var(--blue-soft-400);"></i> Minhas Manifestações Anteriores (${studentTickets.length})
          </h3>
          ${studentTickets.length === 0 ? `
            <div class="glass-card text-center text-muted" style="padding: 2.5rem;">
              <i data-lucide="inbox" style="font-size: 2.5rem; margin-bottom: 0.5rem;"></i>
              <p>Você ainda não enviou nenhuma dúvida ou sugestão.</p>
            </div>
          ` : `
            <div class="tickets-list">
              ${studentTickets.map(t => `
                <div class="ticket-item">
                  <div class="ticket-header">
                    <div>
                      <span class="badge ${t.status === 'Respondido' ? 'badge-success' : (t.status === 'Em Análise' ? 'badge-warning' : 'badge-blue')}">${t.status}</span>
                      <span style="font-family: monospace; font-size: 0.8rem; margin-left: 0.5rem; color: var(--gold-400);">${t.id}</span>
                    </div>
                    <span class="ticket-date">${t.createdAt} • ${t.category}</span>
                  </div>
                  <h4 class="ticket-title">${t.subject}</h4>
                  <p class="ticket-desc">${t.message}</p>
                  ${t.response ? `
                    <div class="ticket-response-box">
                      <h5><i data-lucide="shield-check"></i> Resposta Oficial do Grêmio (${t.respondedBy || 'Diretoria'} - ${t.respondedAt})</h5>
                      <p>${t.response}</p>
                    </div>
                  ` : `
                    <div style="font-size: 0.82rem; color: var(--text-dim); display: flex; align-items: center; gap: 0.4rem;">
                      <i data-lucide="clock" style="width: 14px;"></i> Aguardando análise da diretoria do grêmio
                    </div>
                  `}
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  },

  handleTicketSubmit(e, ra, name) {
    e.preventDefault();
    const category = document.getElementById('ticket-category')?.value;
    const subject = document.getElementById('ticket-subject')?.value;
    const message = document.getElementById('ticket-message')?.value;

    if (!subject || !message) return;

    InovaDB.submitTicket({
      ra,
      authorName: name,
      category,
      subject,
      message
    });

    InovaApp.toast('Sucesso', 'Sua manifestação foi enviada com sucesso ao Grêmio!', 'success');
    this.render();
  },

  /**
   * Tab 4: Virtual Student ID Card
   */
  renderCardSection(student) {
    return `
      <div class="glass-card text-center" style="padding: 2.5rem;">
        <h2 style="font-size: 1.6rem; margin-bottom: 0.5rem;">Carteirinha Digital Oficial</h2>
        <p class="text-secondary" style="max-width: 550px; margin: 0 auto 2rem auto;">
          Documento digital emitido pelo Grêmio Estudantil INOVA. Válido para meia-entrada em eventos escolares, empréstimo de materiais e assembleias.
        </p>
        ${this.getVirtualCardHTML(student)}
        <div style="margin-top: 2rem;">
          <button class="btn btn-gold" onclick="window.print()">
            <i data-lucide="printer"></i> Imprimir Carteirinha Estudantil
          </button>
        </div>
      </div>
    `;
  },

  getVirtualCardHTML(student) {
    return `
      <div class="virtual-id-card">
        <div class="id-card-header">
          <div>
            <div class="id-card-brand">INOVA</div>
            <div style="font-size: 0.65rem; color: var(--gold-300); letter-spacing: 0.1em; text-transform: uppercase;">Grêmio Estudantil • Gestão 2026/27</div>
          </div>
          <span class="badge badge-gold" style="font-size: 0.68rem;">Oficial</span>
        </div>
        <div class="id-card-body">
          <div class="id-card-photo">
            ${student.name.charAt(0)}
          </div>
          <div class="id-card-info" style="text-align: left;">
            <h4>${student.name}</h4>
            <p><strong>RA:</strong> ${student.ra}</p>
            <p><strong>Turma:</strong> ${student.classRoom}</p>
            <p><strong>Nasc:</strong> ${student.birthDate}</p>
          </div>
        </div>
        <div class="id-card-qr">
          <div style="text-align: left;">
            <div style="font-size: 0.72rem; color: var(--gold-400); font-weight: 700;">AUTENTICAÇÃO DIGITAL</div>
            <div style="font-size: 0.65rem; color: var(--text-muted);">Hash: INOVA-2026-${student.ra.replace(/[^0-9]/g, '')}</div>
          </div>
          <div class="qr-placeholder">
            <svg viewBox="0 0 24 24" width="46" height="46" stroke="#070d1d" stroke-width="2" fill="none">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Birthday Banner HTML
   */
  getBirthdayBannerHTML(student) {
    return `
      <div class="birthday-banner">
        <div class="birthday-content">
          <h3>🎂 🎉 Parabéns pelo seu Aniversário, ${student.name.split(' ')[0]}!</h3>
          <p>Hoje é o seu dia especial! Toda a diretoria do Grêmio Estudantil INOVA e a comunidade escolar desejam a você muita saúde, conquistas, momentos inesquecíveis e muito aprendizado!</p>
        </div>
        <button class="btn btn-gold btn-sm" onclick="InovaStudentPortal.triggerConfetti()">
          <i data-lucide="sparkles"></i> Comemorar!
        </button>
      </div>
    `;
  },

  /**
   * Birthday Celebration Modal & Confetti
   */
  triggerBirthdayCelebration(student) {
    this.triggerConfetti();
  },

  triggerConfetti() {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f3c642', '#d4af37', '#fae49d', '#38bdf8', '#3a86ff', '#ffffff']
      });
    }
  }
};

window.InovaStudentPortal = InovaStudentPortal;
