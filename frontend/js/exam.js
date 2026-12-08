/** FR-4: Логика симуляции экзамена. */

let exam = null;
let currentIndex = 0;
let userAnswers = [];
let fixesUsed = [];
let timer = null;
let startTime = null;

document.addEventListener('DOMContentLoaded', () => {
  const data = localStorage.getItem('currentExam');
  if (!data) { window.location.href = 'index.html'; return; }
  exam = JSON.parse(data);

  userAnswers = new Array(exam.questions.length).fill(null);
  fixesUsed = new Array(exam.questions.length).fill(0);
  startTime = Date.now();

  document.getElementById('subjectLabel').textContent = exam.subject;
  document.getElementById('qTotal').textContent = exam.questions.length;

  renderQuestion();

  timer = new ExamTimer(
    document.getElementById('timer'),
    exam.time_limit,
    () => { alert('⏰ Время вышло!'); finishExam(); }
  );
  timer.start();

  document.getElementById('prevBtn').onclick = prevQuestion;
  document.getElementById('nextBtn').onclick = nextQuestion;
  document.getElementById('skipBtn').onclick = skipQuestion;
  document.getElementById('finishBtn').onclick = finishExam;
});

function renderQuestion() {
  const q = exam.questions[currentIndex];
  document.getElementById('qNum').textContent = currentIndex + 1;
  document.getElementById('questionText').textContent = q.q;
  document.getElementById('progressFill').style.width =
    ((currentIndex + 1) / exam.questions.length * 100) + '%';

  const fixesRemaining = exam.fixes_limit - fixesUsed[currentIndex];
  document.getElementById('fixesLeft').textContent = fixesRemaining;
  document.getElementById('fixWarning').classList.toggle('hidden',
    !(fixesRemaining <= 0 && userAnswers[currentIndex] !== null));

  const container = document.getElementById('optionsContainer');
  container.innerHTML = q.opts.map((opt, i) => {
    const selected = userAnswers[currentIndex] === i ? 'selected' : '';
    return `<div class="option ${selected}" onclick="selectOption(${i})">
      ${String.fromCharCode(65+i)}. ${opt}</div>`;
  }).join('');

  document.getElementById('prevBtn').disabled = currentIndex === 0;
  document.getElementById('nextBtn').textContent =
    currentIndex === exam.questions.length - 1 ? 'Завершить →' : 'Следующий →';
}

function selectOption(optIndex) {
  const fixesRemaining = exam.fixes_limit - fixesUsed[currentIndex];
  if (userAnswers[currentIndex] !== null && userAnswers[currentIndex] !== optIndex) {
    if (fixesRemaining <= 0) {
      alert('Лимит исправлений исчерпан!');
      return;
    }
    fixesUsed[currentIndex]++;
  }
  userAnswers[currentIndex] = optIndex;
  renderQuestion();
}

function nextQuestion() {
  if (currentIndex < exam.questions.length - 1) {
    currentIndex++;
    renderQuestion();
  } else {
    finishExam();
  }
}

function prevQuestion() {
  if (currentIndex > 0) { currentIndex--; renderQuestion(); }
}

function skipQuestion() {
  if (currentIndex < exam.questions.length - 1) { currentIndex++; renderQuestion(); }
}

async function finishExam() {
  if (!confirm('Завершить экзамен и посмотреть результаты?')) return;
  timer.stop();
  const timeSpent = Math.round((Date.now() - startTime) / 1000);

  try {
    const result = await API.submitExam({
      session_id: exam.session_id,
      answers: userAnswers,
      time_spent: timeSpent,
    });
    localStorage.setItem('lastResult', JSON.stringify(result));
    localStorage.removeItem('currentExam');
    window.location.href = 'results.html';
  } catch (err) {
    alert('❌ Ошибка отправки: ' + err.message);
  }
}