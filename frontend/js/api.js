/**
 * Единый модуль работы с бэкендом (FR-1..FR-9).
 * Все запросы идут через REST API к FastAPI.
 */
const API = {
  BASE: 'http://localhost:8000/api',

  async request(path, options = {}) {
    const url = this.BASE + path;
    try {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Ошибка сервера' }));
        throw new Error(err.detail || `Ошибка HTTP ${res.status}`);
      }

      return res.json();
    } catch (err) {
      // Обработка ошибок сети (backend не запущен)
      if (err.message === 'Failed to fetch' || err.name === 'TypeError') {
        throw new Error(
          'Сервер недоступен. Убедитесь, что backend запущен на http://localhost:8000\n\n' +
          'Инструкция по запуску:\n' +
          '1. Откройте терминал в папке backend\n' +
          '2. Выполните: pip install -r ../requirements.txt\n' +
          '3. Выполните: python main.py\n' +
          '4. Дождитесь сообщения "Uvicorn running on http://0.0.0.0:8000"'
        );
      }
      throw err;
    }
  },

  // FR-1: Авторизация
  register: (email, password, consent) =>
    API.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, consent }),
    }),

  login: (email, password) =>
    API.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: (token) =>
    API.request(`/auth/logout?token=${token}`, { method: 'POST' }),

  me: (token) => API.request(`/auth/me?token=${token}`),

  // FR-2: Предметы
  getSubjects: () => API.request('/subjects/'),

  addSubject: (name, topics) =>
    API.request('/subjects/', {
      method: 'POST',
      body: JSON.stringify({ id: 0, name, topics }),
    }),

  deleteSubject: (id) =>
    API.request(`/subjects/${id}`, { method: 'DELETE' }),

  // FR-3, FR-4: Экзамен
  startExam: (email, data) =>
    API.request(`/exam/start?email=${encodeURIComponent(email)}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  submitExam: (data) =>
    API.request('/exam/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // FR-6, FR-7: Результаты
  getHistory: (email) => API.request(`/results/history?email=${encodeURIComponent(email)}`),
  getStats: () => API.request('/results/stats'),
};

// Работа с сессией в localStorage
const Session = {
  save(token, email, role) {
    localStorage.setItem('examai_session', JSON.stringify({ token, email, role }));
  },
  get() {
    try { return JSON.parse(localStorage.getItem('examai_session')); }
    catch { return null; }
  },
  clear() { localStorage.removeItem('examai_session'); },
  isLoggedIn() { return !!this.get(); },
};