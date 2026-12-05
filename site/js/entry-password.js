// 每次页面加载均需验证；不在本机保存放行状态。
(function () {
  'use strict';
  const gate = document.getElementById('serena-entry-gate');
  const form = document.getElementById('serena-entry-form');
  const input = document.getElementById('serena-entry-password');
  const error = document.getElementById('serena-entry-error');
  function lock() {
    document.documentElement.setAttribute('data-serena-locked', '');
    form.reset();
    error.textContent = '';
    if (!gate.open) gate.showModal();
    input.focus();
  }
  gate.addEventListener('cancel', function (event) { event.preventDefault(); });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (input.value !== '0506') {
      error.textContent = '密码不正确，请重新输入。';
      input.value = '';
      input.focus();
      return;
    }
    input.value = '';
    document.documentElement.removeAttribute('data-serena-locked');
    gate.close();
  });
  window.addEventListener('pageshow', function (event) { if (event.persisted) lock(); });
  lock();
})();
