  const pw = document.getElementById('password'), toggle = document.getElementById('toggle'), enter = document.getElementById('enter');
  toggle.addEventListener('click', () => {
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Hide' : 'Show';
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
  document.getElementById('loginForm').addEventListener('submit', () => { enter.disabled = true; enter.textContent = 'Checking…'; });
  addEventListener('pageshow', () => { enter.disabled = false; enter.textContent = 'Enter'; });
