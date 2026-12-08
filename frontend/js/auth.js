/** FR-1: Логика авторизации/регистрации. */

document.addEventListener('DOMContentLoaded', () => {
  // Если уже залогинен — редирект на главную
  if (Session.isLoggedIn()) {
    window.location.href = 'index.html';
    return;
  }

  const page = window.location.pathname.split('/').pop() || 'login.html';

  if (page === 'register.html') {
    document.getElementById('regForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value;
      const consent = document.getElementById('regConsent').checked;
      try {
        await API.register(email, password, consent);
        alert('✅ Регистрация успешна! Теперь войдите.');
        window.location.href = 'login.html';
      } catch (err) {
        alert('❌ ' + err.message);
      }
    });
  }

  if (page === 'login.html') {
    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      try {
        const res = await API.login(email, password);
        Session.save(res.token, res.email, res.role);
        window.location.href = 'index.html';
      } catch (err) {
        alert('❌ ' + err.message);
      }
    });
  }
});