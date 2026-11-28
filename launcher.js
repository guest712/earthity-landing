'use strict';

const languagePicker = document.querySelector('.language-picker');
if (languagePicker) {
  document.addEventListener('click', (event) => {
    if (!languagePicker.open) return;
    if (!languagePicker.contains(event.target) || event.target.closest('a')) languagePicker.open = false;
  });
  languagePicker.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !languagePicker.contains(event.relatedTarget)) languagePicker.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && languagePicker.open) {
      languagePicker.open = false;
      languagePicker.querySelector('summary').focus();
    }
  });
}

for (const form of document.querySelectorAll('.updates-form')) {
  const button = form.querySelector('button');
  const status = form.querySelector('.form-status');

  if (location.protocol === 'file:') {
    status.textContent = form.dataset.preview;
    continue;
  }

  for (const [field, message] of [
    [form.elements.email, form.dataset.invalidEmail],
    [form.elements.consent, form.dataset.missingConsent],
  ]) {
    field.addEventListener('invalid', () => field.setCustomValidity(message));
    field.addEventListener('input', () => field.setCustomValidity(''));
  }

  button.disabled = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const email = new FormData(form).get('email').trim();
    button.disabled = true;
    status.textContent = '';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) throw new Error(`Signup failed with status ${response.status}`);
      const result = await response.json();
      status.textContent = result.alreadySubscribed ? form.dataset.duplicate : form.dataset.success;
      form.reset();
    } catch {
      status.textContent = form.dataset.error;
    } finally {
      button.disabled = false;
    }
  });
}
