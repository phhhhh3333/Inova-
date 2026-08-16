/**
 * INOVA - DATABASE & REACTIVE STATE ENGINE
 * Persistent LocalStorage Store with rich, realistic school council seed data.
 */

const InovaDB = {
  // Key names in LocalStorage
  KEYS: {
    STUDENTS: 'inova_students',
    ADMINS: 'inova_admins',
    PROJECTS: 'inova_projects',
    NEWS: 'inova_news',
    EVENTS: 'inova_events',
    CALENDAR: 'inova_calendar',
    ANNOUNCEMENTS: 'inova_announcements',
    GALLERY: 'inova_gallery',
    POLLS: 'inova_polls',
    TICKETS: 'inova_tickets',
    ANALYTICS: 'inova_analytics',
    LGPD_SETTINGS: 'inova_lgpd'
  },

  /**
   * Initialize and seed database if first time
   */
  async init() {
    // Check if initialized
    if (!localStorage.getItem('inova_initialized_v2')) {
      await this.seedInitialData();
      localStorage.setItem('inova_initialized_v2', 'true');
    }
  },

  /**
   * Seed rich initial data
   */
  async seedInitialData() {
    const today = new Date();
    const todayDay = String(today.getDate()).padStart(2, '0');
    const todayMonth = String(today.getMonth() + 1).padStart(2, '0');

    // Dynamic birthday string to match today for student 1 (Carlos Silva)
    const dynamicBirthday = `${todayDay}/${todayMonth}/2008`;

    // 1. Students (Alunos)
    const students = [
      {
        ra: '2026.0142-SP',
        birthDate: dynamicBirthday, // Guaranteed to trigger Birthday Celebration today!
        name: 'Carlos Eduardo Silva',
        email: 'carlos.silva@escola.sp.gov.br',
        classRoom: '3º Ano B - Ensino Médio',
        role: 'ROLE_STUDENT',
        avatarColor: '#d4af37',
        joinedAt: '2024-02-10'
      },
      {
        ra: '2026.0899-SP',
        birthDate: '15/09/2008',
        name: 'Mariana Souza Santos',
        email: 'mariana.souza@escola.sp.gov.br',
        classRoom: '2º Ano A - Ensino Médio',
        role: 'ROLE_STUDENT',
        avatarColor: '#38bdf8',
        joinedAt: '2025-02-05'
      },
      {
        ra: '2026.0521-SP',
        birthDate: '28/11/2009',
        name: 'Lucas Gabriel Oliveira',
        email: 'lucas.oliveira@escola.sp.gov.br',
        classRoom: '1º Ano C - Ensino Médio',
        role: 'ROLE_STUDENT',
        avatarColor: '#10b981',
        joinedAt: '2026-02-01'
      },
      {
        ra: '2026.0333-SP',
        birthDate: '04/04/2008',
        name: 'Beatriz Almeida Costa',
        email: 'beatriz.costa@escola.sp.gov.br',
        classRoom: '3º Ano A - Ensino Médio',
        role: 'ROLE_STUDENT',
        avatarColor: '#f59e0b',
        joinedAt: '2024-02-10'
      }
    ];

    // 2. Administrators (Senhas criptografadas com Salt)
    // admin / inova2026
    const adminHash = await InovaSecurity.hashPassword('inova2026');
    const masterHash = await InovaSecurity.hashPassword('admin123');

    const admins = [
      {
        id: 'admin',
        email: 'diretoria@gremioinova.org',
        name: 'Presidência & Coordenação Geral',
        role: 'ROLE_ADMIN',
        passwordHash: adminHash,
        position: 'Presidente do Grêmio INOVA'
      },
      {
        id: 'master',
        email: 'coordenacao@escola.edu.br',
        name: 'Gestão Escolar & TI',
        role: 'ROLE_MASTER',
        passwordHash: masterHash,
        position: 'Conselho Consultivo Escolar'
      }
    ];

    // 3. Projetos do Grêmio
    const projects = [
      {
        id: 'proj-1',
        title: 'Revitalização do Espaço de Convivência & Pátio',
        category: 'Infraestrutura & Lazer',
        status: 'Em Execução', // 'Planejado', 'Em Execução', 'Concluído'
        progress: 65,
        budget: 'R$ 4.800,00',
        coverImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60',
        description: 'Instalação de bancos estofados modulares, tomadas USB com energia solar para recarga de notebooks e mesa de ping-pong no pátio coberto.',
        lead: 'Diretoria de Patrimônio e Meio Ambiente',
        updatedAt: '2026-08-10'
      },
      {
        id: 'proj-2',
        title: 'Torneio Interclasses INOVA 2026',
        category: 'Esportes & Integração',
        status: 'Em Execução',
        progress: 80,
        budget: 'R$ 2.200,00',
        coverImage: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&auto=format&fit=crop&q=60',
        description: 'Competições esportivas nas modalidades de Futsal, Vôlei misto, Basquete 3x3, Queimada e Xadrez com troféus metálicos e medalhas douradas.',
        lead: 'Diretoria de Esportes',
        updatedAt: '2026-08-12'
      },
      {
        id: 'proj-3',
        title: 'InovaTech: 1º Hackathon & Mostra Científica',
        category: 'Ciência & Tecnologia',
        status: 'Planejado',
        progress: 30,
        budget: 'R$ 3.500,00',
        coverImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=60',
        description: 'Maratona de 24 horas de desenvolvimento de projetos sociais e robótica educacional com mentoria de ex-alunos universitários.',
        lead: 'Diretoria de Tecnologia e Inovação',
        updatedAt: '2026-08-08'
      },
      {
        id: 'proj-4',
        title: 'Festival da Primavera: Música & Artes Plásticas',
        category: 'Cultura & Arte',
        status: 'Em Execução',
        progress: 50,
        budget: 'R$ 1.900,00',
        coverImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=60',
        description: 'Palco aberto para bandas estudantis, apresentações de dança, concurso de poesia e exposição de artes visuais dos alunos.',
        lead: 'Diretoria Cultural',
        updatedAt: '2026-08-11'
      },
      {
        id: 'proj-5',
        title: 'Câmara Estudantil & Assembleias Abertas',
        category: 'Cidadania & Política Estudantil',
        status: 'Concluído',
        progress: 100,
        budget: 'R$ 450,00',
        coverImage: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=60',
        description: 'Criação do fórum mensal com todos os representantes de classe para votação de pautas e acompanhamento de melhorias escolares.',
        lead: 'Secretaria Geral',
        updatedAt: '2026-07-28'
      }
    ];

    // 4. Jornal Escolar (Voz Estudantil)
    const news = [
      {
        id: 'news-1',
        title: 'Grêmio INOVA apresenta balanço do 1º Semestre e novas metas',
        category: 'Institucional',
        author: 'Redação INOVA',
        readTime: '4 min',
        date: '12 de Agosto de 2026',
        coverImage: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=60',
        excerpt: 'Confira todas as conquistas alcançadas nos primeiros seis meses de gestão, incluindo reformas, aquisição de equipamentos e prestações de contas.',
        content: `A Diretoria Executiva do Grêmio Estudantil INOVA realizou nesta semana a apresentação pública de seu balanço semestral perante os representantes de classe e a comunidade escolar.\n\nEntre as principais realizações, destacam-se a restauração do espaço de convivência, a compra de novos jogos de tabuleiro para a biblioteca, o campeonato de futsal e a criação deste portal digital integrado.\n\n"Nosso compromisso é com a transparência total e com o protagonismo dos estudantes em cada decisão", destacou a presidência do Grêmio. O relatório financeiro completo está disponível para download e consulta física na sala da entidade.`,
        tags: ['Grêmio', 'Balanço', 'Transparência', 'Gestão']
      },
      {
        id: 'news-2',
        title: 'Guia de Estudos: Dicas essenciais para o ENEM e Vestibulares 2026',
        category: 'Acadêmico & Dicas',
        author: 'Comissão Pedagógica',
        readTime: '6 min',
        date: '10 de Agosto de 2026',
        coverImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=60',
        excerpt: 'Cronogramas de revisão, técnicas de memorização ativa e como conciliar a rotina de aulas com simulados preparatórios.',
        content: `O segundo semestre é decisivo para os estudantes dos anos finais que se preparam para o ENEM e os vestibulares das principais universidades públicas e privadas.\n\nOrganizar os blocos de estudo pelo Método Pomodoro, fazer revisões espaçadas de 24h/7dias e priorizar a resolução de provas anteriores são algumas das práticas mais recomendadas pelos professores e estudantes destaque.\n\nO Grêmio INOVA também firmou parceria para disponibilizar apostilas digitais e listas de exercícios gratuitas no laboratório de informática.`,
        tags: ['ENEM', 'Vestibular', 'Estudos', 'Futuro']
      },
      {
        id: 'news-3',
        title: 'Interclasses 2026: Tabela oficial de jogos e regulamento publicados',
        category: 'Esportes',
        author: 'Diretoria de Esportes',
        readTime: '3 min',
        date: '08 de Agosto de 2026',
        coverImage: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=60',
        excerpt: 'Veja o chaveamento das equipes, horários das partidas e orientações sobre torcida organizada e espírito esportivo.',
        content: `Está no ar a tabela de jogos do maior torneio esportivo da nossa escola! Com mais de 28 equipes inscritas divididas entre Futsal Masculino, Feminino, Vôlei e Queimada, as disputas começam na próxima sexta-feira no ginásio poliesportivo.\n\nPedimos a todos os alunos que valorizem o respeito aos colegas, árbitros e adversários. O esporte na nossa escola é sinônimo de união e alegria!`,
        tags: ['Esportes', 'Interclasses', 'Futsal', 'Campeonato']
      },
      {
        id: 'news-4',
        title: 'Clube de Robótica da Escola é premiado em Mostra Regional',
        category: 'Tecnologia',
        author: 'Clube de Ciências',
        readTime: '5 min',
        date: '04 de Agosto de 2026',
        coverImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=60',
        excerpt: 'Protótipo de irrigador automatizado movido a energia solar desenvolvido por alunos do 2º ano conquistou o 1º lugar.',
        content: `Com muito orgulho, parabenizamos a equipe formada pelos alunos do 2º Ano pelo primeiro lugar na Mostra Regional de Ciências e Robótica com o projeto 'EcoSustenta'.\n\nO projeto utilizou sensores de umidade de baixo custo e placas Arduino recicladas para otimizar a horta comunitária da escola.`,
        tags: ['Robótica', 'Tecnologia', 'Prêmio', 'Ciência']
      }
    ];

    // 5. Eventos & Calendário
    const events = [
      {
        id: 'evt-1',
        title: 'Abertura Oficial dos Jogos Interclasses 2026',
        date: '2026-08-21',
        time: '14:00 - 18:30',
        location: 'Ginásio Poliesportivo Principal',
        category: 'Esporte',
        capacity: 350,
        rsvps: 214,
        description: 'Desfile das delegações de sala, acendimento da pira simbólica e primeira rodada clássica de Futsal.',
        highlight: true
      },
      {
        id: 'evt-2',
        title: 'Festival Estudantil de Música e Talentos',
        date: '2026-09-12',
        time: '18:00 - 22:00',
        location: 'Pátio Central & Palco Aberto',
        category: 'Cultura',
        capacity: 450,
        rsvps: 188,
        description: 'Show ao vivo com bandas da escola, apresentações acústicas e praça de alimentação beneficente organizada pelas turmas de 3º ano.',
        highlight: true
      },
      {
        id: 'evt-3',
        title: 'Simulado Preparatório Geral ENEM (1º Dia)',
        date: '2026-09-19',
        time: '13:00 - 18:30',
        location: 'Salas de Aula 1 a 12',
        category: 'Acadêmico',
        capacity: 250,
        rsvps: 195,
        description: 'Simulado idêntico ao formato oficial com Linguagens, Códigos e Ciências Humanas + Proposta de Redação comentada.',
        highlight: false
      },
      {
        id: 'evt-4',
        title: 'Assembleia Geral Estudantil - Eleição das Comissões',
        date: '2026-08-28',
        time: '10:30 - 12:00',
        location: 'Auditório Nobre da Escola',
        category: 'Institucional',
        capacity: 200,
        rsvps: 120,
        description: 'Votação dos representantes de comissão para a Semana Cultural e prestação de contas bimestral.',
        highlight: false
      }
    ];

    // 6. Comunicados Oficiais
    const announcements = [
      {
        id: 'com-1',
        title: 'Inscrições Abertas: Monitores para a Feira de Ciências e Profissões',
        priority: 'URGENTE',
        date: '13/08/2026',
        author: 'Coordenação do Grêmio',
        content: 'Estudantes interessados em atuar como monitores e guias na Feira de Profissões podem se inscrever até 18/08 na aba de projetos ou presencialmente.'
      },
      {
        id: 'com-2',
        title: 'Horário Especial da Sala do Grêmio no Período Noturno',
        priority: 'AVISO',
        date: '11/08/2026',
        author: 'Secretaria Geral',
        content: 'A partir desta segunda-feira, a sala do Grêmio estará aberta durante todos os intervalos para atendimento aos alunos e empréstimo de materiais esportivos.'
      },
      {
        id: 'com-3',
        title: 'Carteirinha Estudantil 2026: Disponível no Portal',
        priority: 'INFORMATIVO',
        date: '05/08/2026',
        author: 'Diretoria de Comunicação',
        content: 'Todos os alunos matriculados já podem emitir sua Carteirinha Digital oficial do Grêmio INOVA na Área do Aluno com QR Code de autenticação.'
      }
    ];

    // 7. Galeria de Fotos
    const gallery = [
      {
        id: 'gal-1',
        title: 'Gincana Solidária de Boas-Vindas',
        category: 'Ação Social',
        date: 'Março 2026',
        photosCount: 8,
        cover: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&auto=format&fit=crop&q=60'
      },
      {
        id: 'gal-2',
        title: 'Finais do Torneio de Vôlei',
        category: 'Esportes',
        date: 'Maio 2026',
        photosCount: 14,
        cover: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&auto=format&fit=crop&q=60'
      },
      {
        id: 'gal-3',
        title: 'Oficina de Robótica e Programação',
        category: 'Tecnologia',
        date: 'Junho 2026',
        photosCount: 10,
        cover: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&auto=format&fit=crop&q=60'
      },
      {
        id: 'gal-4',
        title: 'Assembleia Estudantil no Auditório',
        category: 'Grêmio',
        date: 'Julho 2026',
        photosCount: 6,
        cover: 'https://images.unsplash.com/photo-1544928147-79a2dbc1f389?w=800&auto=format&fit=crop&q=60'
      }
    ];

    // 8. Enquetes Oficiais (Polls)
    const polls = [
      {
        id: 'poll-1',
        title: 'Qual tema você prefere para a Festa da Primavera 2026?',
        description: 'Votação aberta a todos os alunos para definir a temática visual e musical do festival.',
        category: 'Cultura',
        active: true,
        expiresAt: '2026-08-30',
        options: [
          { text: 'Anos 2000 & Nostalgia Pop', votesCount: 142 },
          { text: 'Noite Neon & Futurismo Glow', votesCount: 218 },
          { text: 'Luau Tropical & Acústico', votesCount: 89 },
          { text: 'Cinema & Trilha Sonora Épica', votesCount: 64 }
        ],
        votedRas: ['2026.0899-SP', '2026.0521-SP'] // RA 2026.0142-SP can vote!
      },
      {
        id: 'poll-2',
        title: 'Qual melhoria você considera mais urgente na Biblioteca?',
        description: 'Pesquisa consultiva para orientar o investimento financeiro do Grêmio no próximo mês.',
        category: 'Infraestrutura',
        active: true,
        expiresAt: '2026-09-10',
        options: [
          { text: 'Novos Livros de Ficção & Mangás', votesCount: 165 },
          { text: 'Mais Tomadas e Cabines Silenciosas', votesCount: 194 },
          { text: 'Renovação dos Computadores de Pesquisa', votesCount: 240 },
          { text: 'Pufes e Área de Leitura Relax', votesCount: 112 }
        ],
        votedRas: []
      }
    ];

    // 9. Ouvidoria & Dúvidas / Sugestões (Tickets)
    const tickets = [
      {
        id: 'TK-8821',
        ra: '2026.0142-SP',
        authorName: 'Carlos Eduardo Silva',
        category: 'Sugestão',
        subject: 'Ampliação do horário da quadra poliesportiva nas sextas',
        message: 'Gostaria de sugerir que a quadra ficasse aberta até as 18h30 nas sextas-feiras para treino livre dos alunos.',
        status: 'Respondido', // 'Pendente', 'Em Análise', 'Respondido'
        createdAt: '2026-08-05',
        response: 'Olá Carlos! A diretoria conversou com a coordenação e o horário estendido foi aprovado para início no dia 22/08 com supervisão do professor de Ed. Física.',
        respondedAt: '2026-08-08',
        respondedBy: 'Diretoria de Esportes INOVA'
      },
      {
        id: 'TK-9043',
        ra: '2026.0142-SP',
        authorName: 'Carlos Eduardo Silva',
        category: 'Dúvida',
        subject: 'Como funciona a inscrição de bandas para o festival de música?',
        message: 'Eu e alguns colegas temos uma banda de rock acústico. Como fazemos a inscrição da música?',
        status: 'Em Análise',
        createdAt: '2026-08-11',
        response: '',
        respondedAt: '',
        respondedBy: ''
      },
      {
        id: 'TK-9120',
        ra: '2026.0899-SP',
        authorName: 'Mariana Souza Santos',
        category: 'Elogio',
        subject: 'Parabéns pelo novo portal INOVA!',
        message: 'A plataforma ficou linda e muito fácil de usar pelo celular. Excelente trabalho do Grêmio!',
        status: 'Respondido',
        createdAt: '2026-08-12',
        response: 'Muito obrigado pelo carinho, Mariana! Nossa missão é fazer uma gestão participativa e conectada com cada estudante!',
        respondedAt: '2026-08-12',
        respondedBy: 'Presidência INOVA'
      }
    ];

    // 10. Analytics Data (for Admin Dashboard)
    const analytics = {
      dailyVisits: [340, 420, 580, 610, 890, 1140, 920],
      daysLabels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
      devices: { mobile: 68, desktop: 27, tablet: 5 },
      topPages: [
        { name: 'Jornal Escolar', hits: 1420 },
        { name: 'Projetos', hits: 1180 },
        { name: 'Eventos & Calendário', hits: 980 },
        { name: 'Área do Aluno (Enquetes)', hits: 870 }
      ]
    };

    // Save all to localStorage
    localStorage.setItem(this.KEYS.STUDENTS, JSON.stringify(students));
    localStorage.setItem(this.KEYS.ADMINS, JSON.stringify(admins));
    localStorage.setItem(this.KEYS.PROJECTS, JSON.stringify(projects));
    localStorage.setItem(this.KEYS.NEWS, JSON.stringify(news));
    localStorage.setItem(this.KEYS.EVENTS, JSON.stringify(events));
    localStorage.setItem(this.KEYS.ANNOUNCEMENTS, JSON.stringify(announcements));
    localStorage.setItem(this.KEYS.GALLERY, JSON.stringify(gallery));
    localStorage.setItem(this.KEYS.POLLS, JSON.stringify(polls));
    localStorage.setItem(this.KEYS.TICKETS, JSON.stringify(tickets));
    localStorage.setItem(this.KEYS.ANALYTICS, JSON.stringify(analytics));

    // Initial audit log
    InovaSecurity.logAudit({
      actor: 'Sistema',
      role: 'SYSTEM',
      action: 'SISTEMA_INICIALIZADO',
      category: 'Configuração',
      details: 'Base de dados inicializada com sucesso com dados seguros e conformidade LGPD.'
    });
  },

  /**
   * Generic Get / Set helpers
   */
  get(key) {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  },

  set(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },

  /**
   * Domain-specific CRUD Operations
   */
  getStudents() { return this.get(this.KEYS.STUDENTS); },
  getAdmins() { return this.get(this.KEYS.ADMINS); },
  getProjects() { return this.get(this.KEYS.PROJECTS); },
  getNews() { return this.get(this.KEYS.NEWS); },
  getEvents() { return this.get(this.KEYS.EVENTS); },
  getAnnouncements() { return this.get(this.KEYS.ANNOUNCEMENTS); },
  getGallery() { return this.get(this.KEYS.GALLERY); },
  getPolls() { return this.get(this.KEYS.POLLS); },
  getTickets() { return this.get(this.KEYS.TICKETS); },
  getAuditLogs() { return JSON.parse(localStorage.getItem('inova_audit_logs') || '[]'); },
  getAnalytics() {
    const raw = localStorage.getItem(this.KEYS.ANALYTICS);
    return raw ? JSON.parse(raw) : { dailyVisits: [], daysLabels: [], devices: {}, topPages: [] };
  },

  // Save Project
  saveProject(project) {
    const list = this.getProjects();
    const cleanProject = {
      ...project,
      title: InovaSecurity.sanitizeInput(project.title),
      description: InovaSecurity.sanitizeInput(project.description),
      category: InovaSecurity.sanitizeInput(project.category),
      lead: InovaSecurity.sanitizeInput(project.lead),
      updatedAt: new Date().toISOString().split('T')[0]
    };

    const idx = list.findIndex(p => p.id === cleanProject.id);
    if (idx >= 0) {
      list[idx] = cleanProject;
      InovaSecurity.logAudit({
        actor: 'Admin',
        role: 'ROLE_ADMIN',
        action: 'ATUALIZAR_PROJETO',
        category: 'Projetos',
        details: `Projeto '${cleanProject.title}' atualizado com sucesso.`
      });
    } else {
      cleanProject.id = 'proj-' + Date.now();
      list.unshift(cleanProject);
      InovaSecurity.logAudit({
        actor: 'Admin',
        role: 'ROLE_ADMIN',
        action: 'CRIAR_PROJETO',
        category: 'Projetos',
        details: `Novo projeto '${cleanProject.title}' criado.`
      });
    }
    this.set(this.KEYS.PROJECTS, list);
    return cleanProject;
  },

  deleteProject(id) {
    let list = this.getProjects();
    const item = list.find(p => p.id === id);
    list = list.filter(p => p.id !== id);
    this.set(this.KEYS.PROJECTS, list);
    if (item) {
      InovaSecurity.logAudit({
        actor: 'Admin',
        role: 'ROLE_ADMIN',
        action: 'EXCLUIR_PROJETO',
        category: 'Projetos',
        details: `Projeto '${item.title}' foi removido.`
      });
    }
  },

  // Save News
  saveNews(newsItem) {
    const list = this.getNews();
    const cleanNews = {
      ...newsItem,
      title: InovaSecurity.sanitizeInput(newsItem.title),
      excerpt: InovaSecurity.sanitizeInput(newsItem.excerpt),
      content: InovaSecurity.sanitizeInput(newsItem.content),
      category: InovaSecurity.sanitizeInput(newsItem.category),
      author: InovaSecurity.sanitizeInput(newsItem.author)
    };

    const idx = list.findIndex(n => n.id === cleanNews.id);
    if (idx >= 0) {
      list[idx] = cleanNews;
      InovaSecurity.logAudit({
        actor: 'Admin',
        role: 'ROLE_ADMIN',
        action: 'ATUALIZAR_NOTICIA',
        category: 'Jornal Escolar',
        details: `Notícia '${cleanNews.title}' atualizada.`
      });
    } else {
      cleanNews.id = 'news-' + Date.now();
      cleanNews.date = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date());
      list.unshift(cleanNews);
      InovaSecurity.logAudit({
        actor: 'Admin',
        role: 'ROLE_ADMIN',
        action: 'PUBLICAR_NOTICIA',
        category: 'Jornal Escolar',
        details: `Nova notícia '${cleanNews.title}' publicada no Jornal.`
      });
    }
    this.set(this.KEYS.NEWS, list);
    return cleanNews;
  },

  deleteNews(id) {
    let list = this.getNews();
    const item = list.find(n => n.id === id);
    list = list.filter(n => n.id !== id);
    this.set(this.KEYS.NEWS, list);
    if (item) {
      InovaSecurity.logAudit({
        actor: 'Admin',
        role: 'ROLE_ADMIN',
        action: 'EXCLUIR_NOTICIA',
        category: 'Jornal Escolar',
        details: `Notícia '${item.title}' excluída.`
      });
    }
  },

  // Save Event
  saveEvent(eventItem) {
    const list = this.getEvents();
    const cleanEvent = {
      ...eventItem,
      title: InovaSecurity.sanitizeInput(eventItem.title),
      description: InovaSecurity.sanitizeInput(eventItem.description),
      location: InovaSecurity.sanitizeInput(eventItem.location),
      category: InovaSecurity.sanitizeInput(eventItem.category),
      rsvps: eventItem.rsvps || 0
    };

    const idx = list.findIndex(e => e.id === cleanEvent.id);
    if (idx >= 0) {
      list[idx] = cleanEvent;
    } else {
      cleanEvent.id = 'evt-' + Date.now();
      list.unshift(cleanEvent);
    }
    this.set(this.KEYS.EVENTS, list);
    return cleanEvent;
  },

  deleteEvent(id) {
    let list = this.getEvents();
    list = list.filter(e => e.id !== id);
    this.set(this.KEYS.EVENTS, list);
  },

  // Vote in Poll
  votePoll(pollId, optionIndex, studentRa) {
    const polls = this.getPolls();
    const poll = polls.find(p => p.id === pollId);
    if (!poll) return { success: false, message: 'Enquete não encontrada.' };

    if (!poll.votedRas) poll.votedRas = [];
    if (poll.votedRas.includes(studentRa)) {
      return { success: false, message: 'Você já votou nesta enquete com seu RA.' };
    }

    if (poll.options[optionIndex]) {
      poll.options[optionIndex].votesCount = (poll.options[optionIndex].votesCount || 0) + 1;
      poll.votedRas.push(studentRa);
      this.set(this.KEYS.POLLS, polls);

      InovaSecurity.logAudit({
        actor: studentRa,
        role: 'ROLE_STUDENT',
        action: 'VOTO_ENQUETE',
        category: 'Enquetes',
        details: `Voto registrado na enquete '${poll.title}'.`
      });

      return { success: true, message: 'Voto computado com sucesso!', poll };
    }
    return { success: false, message: 'Opção inválida.' };
  },

  // Submit Ouvidoria Ticket
  submitTicket({ ra, authorName, category, subject, message }) {
    const tickets = this.getTickets();
    const newTicket = {
      id: 'TK-' + Math.floor(1000 + Math.random() * 9000),
      ra: InovaSecurity.sanitizeInput(ra),
      authorName: InovaSecurity.sanitizeInput(authorName),
      category: InovaSecurity.sanitizeInput(category),
      subject: InovaSecurity.sanitizeInput(subject),
      message: InovaSecurity.sanitizeInput(message),
      status: 'Pendente',
      createdAt: new Date().toISOString().split('T')[0],
      response: '',
      respondedAt: '',
      respondedBy: ''
    };

    tickets.unshift(newTicket);
    this.set(this.KEYS.TICKETS, tickets);

    InovaSecurity.logAudit({
      actor: ra,
      role: 'ROLE_STUDENT',
      action: 'NOVA_MANIFESTACAO_OUVIDORIA',
      category: 'Ouvidoria',
      details: `Novo chamado ${newTicket.id} criado: ${newTicket.subject}`
    });

    return newTicket;
  },

  // Admin Response to Ticket
  replyTicket(ticketId, responseText, respondedBy) {
    const tickets = this.getTickets();
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return null;

    ticket.response = InovaSecurity.sanitizeInput(responseText);
    ticket.status = 'Respondido';
    ticket.respondedAt = new Date().toISOString().split('T')[0];
    ticket.respondedBy = InovaSecurity.sanitizeInput(respondedBy || 'Diretoria INOVA');

    this.set(this.KEYS.TICKETS, tickets);

    InovaSecurity.logAudit({
      actor: 'Admin',
      role: 'ROLE_ADMIN',
      action: 'RESPOSTA_OUVIDORIA',
      category: 'Ouvidoria',
      details: `Resposta enviada para o chamado ${ticketId}.`
    });

    return ticket;
  }
};

window.InovaDB = InovaDB;
