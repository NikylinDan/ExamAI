/** FR-2, FR-8: Главная страница — выбор предмета, счётчик. */

let subjects = [];

// Fallback-банк предметов (NFR-2: резервный режим при недоступности API)
const FALLBACK_SUBJECTS = [
  {
    id: 1, name: 'Базы данных и SQL',
    topics: [
      'Нормализация отношений (1НФ, 2НФ, 3НФ) и индексы',
      'Транзакции, уровни изоляции и ACID',
      'Сложные SQL-запросы и JOIN'
    ]
  },
  {
    id: 2, name: 'Операционные системы',
    topics: [
      'Процессы и потоки',
      'Управление памятью',
      'Файловые системы'
    ]
  },
  {
    id: 3, name: 'Программная инженерия',
    topics: [
      'Жизненный цикл разработки',
      'Методологии (Agile, Scrum)',
      'Тестирование ПО'
    ]
  },
  {
    id: 4, name: 'Информационная безопасность',
    topics: [
      'Криптография',
      'Сетевая безопасность',
      'Аутентификация и авторизация'
    ]
  }
];

document.addEventListener('DOMContentLoaded', async () => {
  const session = Session.get();
  if (!session) { window.location.href = 'login.html'; return; }

  document.getElementById('userEmail').textContent = session.email;
  if (session.role === 'admin') {
    document.getElementById('adminBtn').classList.remove('hidden');
  }

  // FR-2: Загрузка предметов (с fallback по NFR-2)
  await loadSubjects();

  // FR-8: Восстановление даты экзамена
  const savedDate = localStorage.getItem('examDate_' + session.email);
  if (savedDate) {
    try {
      const { date } = JSON.parse(savedDate);
      document.getElementById('examDate').value = date;
    } catch (e) { console.warn('Ошибка парсинга даты:', e); }
  }
  updateCountdown();

  document.getElementById('examDate').onchange = function() {
    const subjectId = +document.getElementById('subjectSelect').value;
    const subject = subjects.find(s => s.id === subjectId);
    localStorage.setItem('examDate_' + session.email, JSON.stringify({
      date: this.value,
      subject: subject?.name || '',
    }));
    updateCountdown();
  };

  // История
  loadHistory();

  // Обработчики
  document.getElementById('startBtn').onclick = startExam;
  document.getElementById('sourceSelect').onchange = toggleSource;
  document.getElementById('logoutBtn').onclick = logout;
});

/**
 * Загрузка предметов: сначала пробуем API, при сбое — fallback.
 * Реализует NFR-2 (резервный режим).
 */
async function loadSubjects() {
  const sel = document.getElementById('subjectSelect');

  try {
    const data = await API.getSubjects();
    if (data && data.length > 0) {
      subjects = data;
      console.log('✅ Предметы загружены с сервера:', subjects.length);
    } else {
      throw new Error('Пустой ответ от сервера');
    }
  } catch (err) {
    console.warn('⚠️ API недоступен, используется резервный режим (NFR-2):', err.message);
    subjects = FALLBACK_SUBJECTS;
    // Показываем уведомление пользователю
    const alertBox = document.querySelector('.alert-info');
    if (alertBox) {
      alertBox.innerHTML = '⚠️ <b>Сервер недоступен.</b> Работаем в резервном режиме (NFR-2): используется встроенный банк вопросов.';
    }
  }

  // Заполняем select предметами
  sel.innerHTML = subjects.map(s =>
    `<option value="${s.id}">${s.name}</option>`
  ).join('');

  sel.onchange = updateTopics;
  updateTopics();
}

/**
 * Обновление списка тем при смене предмета.
 * Защита от undefined subject.
 */
function updateTopics() {
  const subjectId = +document.getElementById('subjectSelect').value;
  const subject = subjects.find(s => s.id === subjectId);

  const topicSel = document.getElementById('topicSelect');

  // Защита: если предмет не найден
  if (!subject || !subject.topics || subject.topics.length === 0) {
    topicSel.innerHTML = '<option value="">— Нет доступных тем —</option>';
    console.warn('⚠️ Темы не найдены для предмета ID:', subjectId);
    return;
  }

  topicSel.innerHTML = subject.topics.map(t =>
    `<option value="${t}">${t}</option>`
  ).join('');

  console.log(`✅ Загружено тем для "${subject.name}":`, subject.topics.length);
  updateCountdown();
}

function toggleSource() {
  const src = document.getElementById('sourceSelect').value;
  document.getElementById('topicGroup').classList.toggle('hidden', src !== 'topic');
  document.getElementById('fileGroup').classList.toggle('hidden', src !== 'file');
}

function updateCountdown() {
  const dateInput = document.getElementById('examDate').value;
  const box = document.getElementById('countdownBox');
  if (!dateInput) { box.classList.add('hidden'); return; }

  const examDate = new Date(dateInput);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));

  if (diff < 0) { box.classList.add('hidden'); return; }

  const subjectId = +document.getElementById('subjectSelect').value;
  const subject = subjects.find(s => s.id === subjectId);

  document.getElementById('examName').textContent = subject?.name || '';
  document.getElementById('daysLeft').textContent = diff;
  document.getElementById('examDateLabel').textContent =
    `Дата экзамена: ${examDate.toLocaleDateString('ru-RU')}`;
  box.classList.remove('hidden');
}

async function startExam() {
    console.log('🚀 [DEBUG] Функция startExam вызвана!');

    const session = Session.get();
    if (!session) {
        alert('❌ Сессия истекла. Пожалуйста, войдите снова.');
        window.location.href = 'login.html';
        return;
    }

    const subjectSelect = document.getElementById('subjectSelect');
    const topicSelect = document.getElementById('topicSelect');

    console.log('📋 [DEBUG] Элементы найдены:', {
        subject: subjectSelect ? 'Да' : 'НЕТ',
        topic: topicSelect ? 'Да' : 'НЕТ'
    });

    const subjectId = subjectSelect ? +subjectSelect.value : 0;
    const examType = document.getElementById('examTypeSelect').value;
    const topic = topicSelect ? topicSelect.value : '';
    const source = document.getElementById('sourceSelect').value;

    console.log('📋 [DEBUG] Параметры:', { subjectId, examType, topic, source });

    if (!subjectId || isNaN(subjectId)) {
        alert('⚠️ Выберите предмет из списка');
        return;
    }

    if (!topic) {
        alert('⚠️ Выберите тему для генерации вопросов!\n\nЕсли список тем пуст, обновите страницу (Ctrl+F5).');
        return;
    }

    const btn = document.getElementById('startBtn');
    const originalText = btn ? btn.textContent : 'Генерация...';

    if (btn) {
        btn.disabled = true;
        btn.textContent = '⏳ Генерация вопросов...';
    }

    try {
        console.log('📡 [DEBUG] Отправка запроса к API...');
        const data = await API.startExam(session.email, {
            subject_id: subjectId,
            exam_type: examType,
            topic,
            source,
        });

        console.log('✅ [DEBUG] Получены вопросы:', data);

        if (!data.questions || data.questions.length === 0) {
            throw new Error('Для выбранной темы нет вопросов. Выберите другую тему.');
        }

        localStorage.setItem('currentExam', JSON.stringify(data));
        console.log('💾 [DEBUG] Сессия сохранена, переход на exam.html...');
        window.location.href = 'exam.html';

    } catch (err) {
        console.error('❌ [DEBUG] Ошибка:', err);
        alert('❌ Ошибка при генерации экзамена:\n\n' + err.message);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = originalText;
        }
    }
}

async function loadHistory() {
  const session = Session.get();
  try {
    const history = await API.getHistory(session.email);
    const section = document.getElementById('historySection');
    const list = document.getElementById('historyList');
    if (!history || !history.length) { section.classList.add('hidden'); return; }
    section.classList.remove('hidden');
    list.innerHTML = history.slice(0, 10).map(h => {
      const date = new Date(h.date).toLocaleDateString('ru-RU');
      return `<div class="history-item">
        <div><b>${h.subject}</b> · ${h.topic}<br>
        <small style="color:#718096;">${date}</small></div>
        <div><b style="color:${h.passed ? '#38a169' : '#e53e3e'};">${h.percent}%</b>
        <span class="badge ${h.passed ? 'badge-passed' : 'badge-failed'}">
          ${h.passed ? 'Зачтено' : 'Не зачтено'}</span></div>
      </div>`;
    }).join('');
  } catch (err) {
    console.warn('⚠️ История недоступна:', err.message);
    document.getElementById('historySection').classList.add('hidden');
  }
}

async function logout() {
  const session = Session.get();
  try { await API.logout(session.token); } catch {}
  Session.clear();
  window.location.href = 'login.html';
}



// === ДИАГНОСТИКА ЗАГРУЗКИ СКРИПТА ===
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ [DEBUG] DOM загружен, main.js работает!');

    const btn = document.getElementById('startBtn');
    if (btn) {
        console.log('✅ [DEBUG] Кнопка startBtn найдена в HTML. Обработчик назначен.');
        // Убедимся, что обработчик точно висит
        btn.onclick = startExam;
    } else {
        console.error('❌ [DEBUG] КНОПКА С id="startBtn" НЕ НАЙДЕНА В HTML! Проверьте index.html');
    }
});