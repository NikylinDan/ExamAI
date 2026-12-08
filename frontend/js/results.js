/** FR-5, FR-6, FR-7: Экран результатов. */

document.addEventListener('DOMContentLoaded', () => {
  const data = localStorage.getItem('lastResult');
  if (!data) { window.location.href = 'index.html'; return; }
  const result = JSON.parse(data);

  // Круговой индикатор
  const circle = document.getElementById('resultCircle');
  setTimeout(() => circle.style.setProperty('--percent', result.percent + '%'), 100);
  document.getElementById('resultPercent').textContent = result.percent + '%';

  document.getElementById('statCorrect').textContent =
    `${result.correct} из ${result.total}`;
  const m = Math.floor(result.time_spent / 60);
  const s = result.time_spent % 60;
  document.getElementById('statTime').textContent =
    `${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
  document.getElementById('statStatus').innerHTML = result.passed
    ? '<span class="badge badge-passed">Зачтено</span>'
    : '<span class="badge badge-failed">Не зачтено</span>';

  // FR-7: Рекомендации
  const recList = document.getElementById('recommendationList');
  if (!result.weak_topics.length) {
    recList.innerHTML = '<li>🎉 Отличный результат! Слабых тем не выявлено.</li>';
  } else {
    recList.innerHTML = result.weak_topics.map(t =>
      `<li><b>${t}</b> — повторите теорию и пройдите дополнительные задания</li>`
    ).join('');
  }

  document.getElementById('showOnlyErrors').onchange = renderDetails;
  renderDetails();
});

function renderDetails() {
  const result = JSON.parse(localStorage.getItem('lastResult'));
  const onlyErrors = document.getElementById('showOnlyErrors').checked;
  const items = result.details.filter(r => !onlyErrors || !r.isCorrect);
  const container = document.getElementById('errorsContainer');

  if (!items.length) {
    container.innerHTML = '<p style="color:#718096;">Нет элементов для отображения.</p>';
    return;
  }

  container.innerHTML = items.map(r => {
    if (r.isCorrect) {
      return `<div class="card" style="background:#f0fff4;border-left:4px solid #38a169;">
        <div style="font-weight:600;color:#22543d;">✅ ${r.q}</div>
        <div style="color:#38a169;font-size:13px;margin-top:4px;">
          Ваш ответ: ${r.opts[r.userAnswer]}</div></div>`;
    }
    const userAns = r.userAnswer !== null ? r.opts[r.userAnswer] : '— пропущен —';
    return `<div class="error-item">
      <div class="q">❓ ${r.q}</div>
      <div class="your-answer">❌ Ваш ответ: ${userAns}</div>
      <div class="correct-answer">✅ Правильный ответ: ${r.opts[r.correct]}</div>
      <div class="explanation">💡 ${r.explanation}</div>
    </div>`;
  }).join('');
}