/**
 * INOVA - AUTHENTICATION CONTROLLER
 * Dual Login: Aluno (RA + Data Nasc) & Admin (ID + Senha com Hash)
 * Brute-force protection, Birthday Detection & Role Guards
 */

const InovaAuth = {
  SESSION_STORAGE_KEY: 'inova_active_session',

  /**
   * Get Current Logged User
   */
  getCurrentUser() {
    const raw = sessionStorage.getItem(this.SESSION_STORAGE_KEY);
    if (!raw) return null;
    try {
      const session = JSON.parse(raw);
      // Validate session token expiry
      const tokenPayload = InovaSecurity.validateSessionToken(session.token);
      if (!tokenPayload) {
        this.logout();
        return null;
      }
      return session.user;
    } catch {
      return null;
    }
  },

  /**
   * Save Session
   */
  saveSession(user) {
    const token = InovaSecurity.generateSessionToken(user.ra || user.id, user.role);
    const sessionData = {
      token,
      user,
      loginTime: new Date().toISOString()
    };
    sessionStorage.setItem(this.SESSION_STORAGE_KEY, JSON.stringify(sessionData));
    InovaSecurity.resetLoginAttempts();
  },

  /**
   * Normalize RA for flexible input matching (e.g. 2026.0142-SP -> 20260142SP)
   */
  normalizeRA(ra) {
    if (!ra) return '';
    return ra.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  },

  /**
   * Normalize Date (DD/MM/YYYY)
   */
  normalizeDate(d) {
    if (!d) return '';
    // Format if input is YYYY-MM-DD from datepicker
    if (d.includes('-')) {
      const [year, month, day] = d.split('-');
      return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
    }
    return d.trim();
  },

  /**
   * Check if date is today's birthday (Day and Month matching)
   */
  checkIsBirthday(birthDateStr) {
    if (!birthDateStr) return false;
    const parts = birthDateStr.split('/');
    if (parts.length < 2) return false;

    const bDay = parseInt(parts[0], 10);
    const bMonth = parseInt(parts[1], 10);

    const now = new Date();
    const curDay = now.getDate();
    const curMonth = now.getMonth() + 1;

    return bDay === curDay && bMonth === curMonth;
  },

  /**
   * Login do Aluno (RA + Data de Nascimento)
   */
  async loginStudent(raInput, birthDateInput) {
    // 1. Rate Limit Lockout Check
    const lock = InovaSecurity.isLockedOut();
    if (lock.locked) {
      return {
        success: false,
        message: `Muitas tentativas incorretas. Sistema bloqueado temporariamente. Aguarde ${lock.remainingSeconds}s.`
      };
    }

    const cleanRA = this.normalizeRA(raInput);
    const cleanDate = this.normalizeDate(birthDateInput);

    if (!cleanRA || !cleanDate) {
      return { success: false, message: 'Por favor, informe seu RA e Data de Nascimento.' };
    }

    const students = InovaDB.getStudents();
    const student = students.find(s => this.normalizeRA(s.ra) === cleanRA);

    if (!student || this.normalizeDate(student.birthDate) !== cleanDate) {
      InovaSecurity.recordFailedLogin();
      InovaSecurity.logAudit({
        actor: raInput || 'Desconhecido',
        role: 'ROLE_STUDENT',
        action: 'LOGIN_ALUNO_FALHA',
        category: 'Autenticação',
        details: `Tentativa de login com credenciais inválidas para o RA: ${raInput}`
      });

      return {
        success: false,
        message: 'RA ou Data de Nascimento incorretos. Verifique suas informações estudantis.'
      };
    }

    // Check birthday
    const isBirthday = this.checkIsBirthday(student.birthDate);

    // Save session
    const authenticatedStudent = {
      ...student,
      isBirthday,
      lastLogin: new Date().toISOString()
    };

    this.saveSession(authenticatedStudent);

    InovaSecurity.logAudit({
      actor: student.name,
      role: 'ROLE_STUDENT',
      action: 'LOGIN_ALUNO_SUCESSO',
      category: 'Autenticação',
      details: `Acesso realizado pelo estudante RA: ${student.ra}${isBirthday ? ' (🎉 Aniversariante do dia!)' : ''}`
    });

    return {
      success: true,
      user: authenticatedStudent,
      isBirthday,
      message: `Bem-vindo(a), ${student.name.split(' ')[0]}!`
    };
  },

  /**
   * Login da Administração (Identificador + Senha)
   */
  async loginAdmin(identifierInput, passwordInput) {
    // 1. Rate Limit Lockout Check
    const lock = InovaSecurity.isLockedOut();
    if (lock.locked) {
      return {
        success: false,
        message: `Acesso bloqueado por segurança devido a tentativas sucessivas. Aguarde ${lock.remainingSeconds}s.`
      };
    }

    const cleanId = InovaSecurity.sanitizeInput(identifierInput?.trim() || '').toLowerCase();
    const cleanPassword = passwordInput?.trim() || '';

    if (!cleanId || !cleanPassword) {
      return { success: false, message: 'Informe seu identificador administrativo e senha.' };
    }

    const admins = InovaDB.getAdmins();
    const passwordHash = await InovaSecurity.hashPassword(cleanPassword);

    const admin = admins.find(a => 
      (a.id.toLowerCase() === cleanId || a.email.toLowerCase() === cleanId) && 
      a.passwordHash === passwordHash
    );

    if (!admin) {
      InovaSecurity.recordFailedLogin();
      InovaSecurity.logAudit({
        actor: cleanId,
        role: 'ROLE_ADMIN',
        action: 'LOGIN_ADMIN_FALHA',
        category: 'Segurança',
        details: `Tentativa de login administrativo não autorizada para '${cleanId}'.`
      });

      return {
        success: false,
        message: 'Identificador ou senha administrativa inválidos.'
      };
    }

    const authenticatedAdmin = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      position: admin.position,
      lastLogin: new Date().toISOString()
    };

    this.saveSession(authenticatedAdmin);

    InovaSecurity.logAudit({
      actor: admin.name,
      role: admin.role,
      action: 'LOGIN_ADMIN_SUCESSO',
      category: 'Segurança',
      details: `Acesso administrativo autenticado com sucesso por ${admin.position}.`
    });

    return {
      success: true,
      user: authenticatedAdmin,
      message: `Painel Administrativo liberado para ${admin.name}.`
    };
  },

  /**
   * Logout
   */
  logout() {
    const user = this.getCurrentUser();
    if (user) {
      InovaSecurity.logAudit({
        actor: user.name || user.ra || user.id,
        role: user.role,
        action: 'LOGOUT',
        category: 'Autenticação',
        details: 'Sessão encerrada pelo usuário.'
      });
    }
    sessionStorage.removeItem(this.SESSION_STORAGE_KEY);
    window.location.hash = '#home';
    if (window.InovaApp && window.InovaApp.updateNavAuth) {
      window.InovaApp.updateNavAuth();
    }
  }
};

window.InovaAuth = InovaAuth;
