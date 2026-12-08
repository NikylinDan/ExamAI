/** FR-9: Админ-панель. */

document.addEventListener('DOMContentLoaded', async () => {
  const session = Session.get();
  if (!session || session.role !== 'admin') {
    window.location.href = 'index.html';
    return;
  }
  loadSubjects();
  loadStats();
  document.getElementById('addSubjectForm').onsubmit = addSubject;
});

async function loadSubjects() {
  const subjects = await API.getSubjects();
  document.getElementById('subjectsTable').innerHTML = subjects.map(s => `
    <tr>
      <td><b>${s.name}</b></td>
      <td>${s.topics.join(', ')}</td>
      <td><button class="btn btn-danger" style="padding:4px 10px;font-size:12px;"
          onclick="deleteSubject(${s.id})">Удалить</button></td>
    </tr>
  `).join('');
}

async function addSubject(e) {
  e.preventDefault();
  const name = document.getElementById('newSubjectName').value.trim();
  const topics = document.getElementById('newSubjectTopics').value
    .split(',').map(t => t.trim()).filter(Boolean);
  if (!name || !topics.length) return alert('Заполните все поля');
  try {
    await API.addSubject(name, topics);
    document.getElementById('newSubjectName').value = '';
    document.getElementById('newSubjectTopics').value = '';
    loadSubjects();
    alert('✅ Предмет добавлен');
  } catch (err) {
    alert('❌ ' + err.message);
  }
}

async function deleteSubject(id) {
  if (!confirm('Удалить предмет?')) return;
  try {
    await API.deleteSubject(id);
    loadSubjects();
  } catch (err) {
    alert('❌ ' + err.message);
  }
}

async function loadStats() {
  try {
    const stats = await API.getStats();
    document.getElementById('adminStatsContent').innerHTML = `
      <div class="stats-grid">
        <div class="stat-box"><div class="value">${stats.total_attempts}</div>
          <div class="label">Всего попыток</div></div>
        <div class="stat-box"><div class="value">${stats.avg_percent}%</div>
          <div class="label">Средний балл</div></div>
        <div class="stat-box"><div class="value">${stats.pass_rate}%</div>
          <div class="label">Процент сдачи</div></div>
      </div>`;
  } catch (err) {
    console.error(err);
  }
}