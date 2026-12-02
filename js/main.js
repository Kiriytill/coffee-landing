/* =========================================================
   Кофейня «Зерно» — интерактив лендинга (чистый JavaScript)
   ========================================================= */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- Данные меню (легко редактировать) ---------- */
const MENU = {
  coffee: [
    { name: 'Эспрессо', desc: 'Колумбия Уила: карамель, красное яблоко', price: 160 },
    { name: 'Флэт уайт', desc: 'Двойной эспрессо и бархатное молоко', price: 240, tag: 'Хит' },
    { name: 'Капучино', desc: '250 / 350 мл, классика с плотной пенкой', price: '210 / 260' },
    { name: 'Раф «Солёная карамель»', desc: 'Сливки, домашняя карамель, щепотка соли', price: 290 },
    { name: 'Фильтр V60', desc: 'Эфиопия Гуджи: жасмин, бергамот, персик', price: 270, tag: 'Новинка', green: true },
    { name: 'Колд брю', desc: 'Настаиваем 18 часов, подаём со льдом', price: 250 },
  ],
  other: [
    { name: 'Матча латте', desc: 'Японская матча церемониального сорта', price: 290 },
    { name: 'Какао на овсяном', desc: 'Бельгийский шоколад 54%, маршмеллоу', price: 240 },
    { name: 'Чай «Таёжный»', desc: 'Иван-чай, чабрец, сушёная брусника', price: 220, tag: 'Хит' },
    { name: 'Лимонад облепиха-розмарин', desc: 'Домашний сироп, содовая, 400 мл', price: 260 },
  ],
  breakfast: [
    { name: 'Сырники', desc: 'Из фермерского творога, со сметаной и ягодным соусом', price: 380, tag: 'Хит' },
    { name: 'Шакшука', desc: 'Яйца в томатах с перцем, фета, хлеб на закваске', price: 420 },
    { name: 'Гранола с йогуртом', desc: 'Домашняя гранола, греческий йогурт, сезонные ягоды', price: 340, tag: 'Веган опция', green: true },
    { name: 'Тост с авокадо', desc: 'Хлеб на закваске, авокадо, яйцо пашот, микрозелень', price: 450 },
  ],
  dessert: [
    { name: 'Баскский чизкейк', desc: 'Сливочный, с карамелизированной корочкой', price: 320, tag: 'Хит' },
    { name: 'Круассан', desc: 'Сливочное масло 82%, печём каждое утро', price: 180 },
    { name: 'Морковный торт', desc: 'Пряный бисквит, крем-чиз, грецкий орех', price: 300 },
    { name: 'Канеле', desc: 'Бордоское пирожное с ванилью и ромом', price: 160 },
  ],
};

const formatPrice = (p) => `${p} ₽`;

function renderMenu(cat) {
  const list = $('#menuList');
  list.innerHTML = MENU[cat]
    .map((item, i) => `
      <li class="menu-item" style="animation-delay:${i * 60}ms">
        <span class="menu-item__name">${item.name}${
          item.tag ? `<span class="tag${item.green ? ' tag--green' : ''}">${item.tag}</span>` : ''
        }</span>
        <span class="menu-item__price">${formatPrice(item.price)}</span>
        <p class="menu-item__desc">${item.desc}</p>
      </li>`)
    .join('');
}

$$('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    $$('.tab').forEach((t) => {
      t.classList.toggle('is-active', t === tab);
      t.setAttribute('aria-selected', t === tab);
    });
    renderMenu(tab.dataset.cat);
  });
});
renderMenu('coffee');

/* ---------- Мобильное меню ---------- */
const burger = $('#burger');
const nav = $('#nav');

function toggleNav(open = !nav.classList.contains('is-open')) {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  document.body.classList.toggle('no-scroll', open);
}
burger.addEventListener('click', () => toggleNav());
$$('a', nav).forEach((link) => link.addEventListener('click', () => toggleNav(false)));

/* ---------- Шапка, кнопка «наверх» ---------- */
const header = $('#header');
const toTop = $('#toTop');
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 20);
  toTop.classList.toggle('is-visible', y > 700);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => window.scrollTo({ top: 0 }));

/* ---------- Подсветка активного пункта меню ---------- */
const navLinks = $$('.nav__link');
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${entry.target.id}`));
    });
  },
  { rootMargin: '-45% 0px -50% 0px' }
);
$$('main section[id]').forEach((s) => sectionObserver.observe(s));

/* ---------- Появление блоков при прокрутке ---------- */
const revealObserver = new IntersectionObserver(
  (entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      // небольшая задержка для соседних карточек, чтобы они появлялись «волной»
      const siblings = $$('.reveal', el.parentElement);
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 4) * 90}ms`;
      el.classList.add('is-visible');
      obs.unobserve(el);
    });
  },
  { threshold: 0.15 }
);
$$('.reveal').forEach((el) => revealObserver.observe(el));

/* ---------- Анимированные счётчики ---------- */
const counterObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count);
    const start = performance.now();
    const duration = 1200;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    obs.unobserve(el);
  });
});
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $$('[data-count]').forEach((el) => counterObserver.observe(el));
}

/* ---------- «Сейчас открыто / закрыто» ---------- */
const HOURS = { weekday: [8, 22], weekend: [9, 23] }; // [открытие, закрытие]
const isWeekend = (date) => date.getDay() === 0 || date.getDay() === 6;

(function updateOpenStatus() {
  const now = new Date();
  const [open, close] = isWeekend(now) ? HOURS.weekend : HOURS.weekday;
  const h = now.getHours() + now.getMinutes() / 60;
  const el = $('#openStatus');
  const isOpen = h >= open && h < close;
  el.textContent = isOpen ? `Сейчас открыто · до ${close}:00` : `Сейчас закрыто · откроемся в ${open}:00`;
  el.classList.add(isOpen ? 'is-open' : 'is-closed');
})();

/* ---------- Форма бронирования ---------- */
const form = $('#bookingForm');
const phone = $('#phone');
const date = $('#date');
const time = $('#time');
const guests = $('#guests');

// Маска телефона: +7 (999) 123-45-67
let prefixSkipped = false;
phone.addEventListener('input', () => {
  const raw = phone.value;
  let d = raw.replace(/\D/g, '');
  // Отделяем код страны: «+7» уже в поле, либо вставили номер вида 8900… / 7900…
  if (raw.trimStart().startsWith('+7')) d = d.slice(1);
  else if (d.length === 11 && /^[78]/.test(d)) d = d.slice(1);
  // Набрали «8» или «7» первой цифрой по привычке — один раз считаем это кодом страны
  if ((d === '8' || d === '7') && !prefixSkipped) { d = ''; prefixSkipped = true; }
  else if (d === '') prefixSkipped = false;
  // Вставили полный номер поверх «+7»
  if (d.length > 10 && /^[78]/.test(d)) d = d.slice(1);
  d = d.slice(0, 10);
  let out = '+7';
  if (d.length) out += ` (${d.slice(0, 3)}`;
  if (d.length > 3) out += `) ${d.slice(3, 6)}`;
  if (d.length > 6) out += `-${d.slice(6, 8)}`;
  if (d.length > 8) out += `-${d.slice(8, 10)}`;
  phone.value = out;
});
phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7 '; });
phone.addEventListener('blur', () => { if (phone.value.trim() === '+7') phone.value = ''; });

// Дата: не раньше сегодняшней и не позже чем через 60 дней
const toISO = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const today = new Date();
date.min = toISO(today);
date.max = toISO(new Date(today.getTime() + 60 * 86400000));
date.value = toISO(today);

// Время: слоты по 30 минут с учётом графика; на сегодня — только будущие
function fillTimeSlots() {
  const selected = date.value ? new Date(`${date.value}T00:00`) : today;
  const [open, close] = isWeekend(selected) ? HOURS.weekend : HOURS.weekday;
  const isToday = date.value === toISO(new Date());
  const nowH = new Date().getHours() + new Date().getMinutes() / 60 + 0.5; // бронь минимум за 30 минут
  const prev = time.value;
  const slots = [];
  for (let h = open; h <= close - 1; h += 0.5) {
    if (isToday && h < nowH) continue;
    const label = `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;
    slots.push(label);
  }
  time.innerHTML = slots.length
    ? '<option value="">Выберите</option>' + slots.map((s) => `<option${s === prev ? ' selected' : ''}>${s}</option>`).join('')
    : '<option value="">На эту дату мест нет</option>';
}
date.addEventListener('change', fillTimeSlots);
fillTimeSlots();

// Счётчик гостей
function updateStepper() {
  const v = Number(guests.value);
  $('[data-step="-1"]').disabled = v <= Number(guests.min);
  $('[data-step="1"]').disabled = v >= Number(guests.max);
}
$$('.stepper__btn').forEach((btn) =>
  btn.addEventListener('click', () => {
    const v = Number(guests.value) + Number(btn.dataset.step);
    guests.value = Math.min(Math.max(v, Number(guests.min)), Number(guests.max));
    updateStepper();
  })
);
updateStepper();

// Валидация
const validators = {
  name: (v) => (v.trim().length < 2 ? 'Введите имя (минимум 2 буквы)' : ''),
  phone: (v) => (v.replace(/\D/g, '').length !== 11 ? 'Введите телефон полностью' : ''),
  date: (v) => (!v ? 'Выберите дату' : v < date.min ? 'Дата не может быть в прошлом' : ''),
  time: (v) => (!v ? 'Выберите время' : ''),
};

function showError(input, message) {
  const field = input.closest('.field');
  field.classList.toggle('has-error', Boolean(message));
  $('.field__error', field).textContent = message;
  input.setAttribute('aria-invalid', Boolean(message));
}

function validateField(input) {
  const message = validators[input.name]?.(input.value) ?? '';
  showError(input, message);
  return !message;
}

Object.keys(validators).forEach((name) => {
  const input = form.elements[name];
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => {
    if (input.closest('.field').classList.contains('has-error')) validateField(input);
  });
});

const consent = $('#consent');
const consentError = $('.field__error--consent');
consent.addEventListener('change', () => { if (consent.checked) consentError.textContent = ''; });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const results = Object.keys(validators).map((name) => validateField(form.elements[name]));
  const consentOk = consent.checked;
  consentError.textContent = consentOk ? '' : 'Нужно согласие на обработку данных';
  if (results.includes(false) || !consentOk) {
    form.querySelector('[aria-invalid="true"], #consent:not(:checked)')?.focus();
    return;
  }

  const btn = form.querySelector('[type="submit"]');
  btn.classList.add('is-loading');
  btn.textContent = 'Отправляем…';

  const data = Object.fromEntries(new FormData(form));
  // Здесь подключается реальная отправка: Telegram-бот, CRM или почта.
  // Например: await fetch('/api/booking', { method: 'POST', body: JSON.stringify(data) });
  await new Promise((r) => setTimeout(r, 1200));

  btn.classList.remove('is-loading');
  btn.textContent = 'Отправить заявку';

  const niceDate = new Date(`${data.date}T00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  $('#modalText').textContent = `${data.name.trim()}, ждём вас ${niceDate} в ${data.time}. Гостей: ${data.guests}. Перезвоним в течение 15 минут, чтобы подтвердить бронь.`;
  openModal();
  form.reset();
  date.value = toISO(new Date());
  guests.value = 2;
  fillTimeSlots();
  updateStepper();
});

/* ---------- Модальное окно ---------- */
const modal = $('#modal');
let lastFocused = null;

function openModal() {
  lastFocused = document.activeElement;
  modal.hidden = false;
  document.body.classList.add('no-scroll');
  $('.modal__box .btn', modal).focus();
}
function closeModal() {
  modal.hidden = true;
  document.body.classList.remove('no-scroll');
  lastFocused?.focus();
}
$$('[data-close]', modal).forEach((el) => el.addEventListener('click', closeModal));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!modal.hidden) closeModal();
  else if (nav.classList.contains('is-open')) toggleNav(false);
});

/* ---------- Год в подвале ---------- */
$('#year').textContent = new Date().getFullYear();
