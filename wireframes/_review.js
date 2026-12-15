/*
 * Рішення рев'ю (wireframes/review.html, review-error.html). Правила — _conventions.md, розділ 3 «Інтерактивність».
 * Одне подання — одне рішення ✅, тож один перемикач, одне поле коментаря й одна головна кнопка (2026-12-16):
 *   «Підтвердити» — коментар необов'язковий, кнопка «Підтвердити»;
 *   «На доопрацювання» — коментар обов'язковий ✅, кнопка «Повернути на доопрацювання» неактивна, доки поле порожнє.
 * Перемикання міняє placeholder, обов'язковість поля, підказку й текст кнопки. Введений коментар не губиться.
 * Якір #return (розвилка R4 «Посилання відкривається? — ні») одразу обирає «На доопрацювання».
 * Тексти — з data-атрибутів розмітки (ключі microcopy.md), тут їх немає. Без збереження: стан живе до перезавантаження.
 */
(function () {
  'use strict';
  var form = document.getElementById('decision');
  if (!form) return;
  var field = document.getElementById('dec-comment');
  var btn = document.getElementById('dec-submit');
  var mark = document.getElementById('dec-req');
  var hint = document.getElementById('dec-hint');
  var retry = form.hasAttribute('data-retry');   // на сторінці помилки кнопка лишається «Спробувати ще»

  function mode() {
    var r = form.querySelector('input[name="decision"]:checked');
    return r ? r.value : 'approve';
  }

  function update() {
    var ret = mode() === 'return';
    field.placeholder = field.getAttribute(ret ? 'data-ph-return' : 'data-ph-approve');
    field.required = ret;
    field.setAttribute('aria-required', String(ret));
    mark.textContent = mark.getAttribute(ret ? 'data-required' : 'data-optional');
    hint.textContent = hint.getAttribute(ret ? 'data-hint-return' : 'data-hint-approve');
    if (!retry) {
      btn.textContent = btn.getAttribute(ret ? 'data-label-return' : 'data-label-approve');
      btn.setAttribute('data-key', ret ? 'action.return' : 'action.approve');
    }
    btn.disabled = ret && !field.value.trim();
    // Результат рішення: підтвердження — базовий успіх, повернення — його варіант #returned
    form.action = form.getAttribute(ret ? 'data-action-return' : 'data-action-approve');
  }

  function fromHash() {
    if (location.hash === '#return') {
      form.querySelector('input[value="return"]').checked = true;
      update();
      field.focus();
    }
  }

  form.addEventListener('change', update);
  field.addEventListener('input', update);
  window.addEventListener('hashchange', fromHash);
  update();
  fromHash();
})();
