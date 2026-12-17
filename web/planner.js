'use strict';

const $ = selector => document.querySelector(selector);
const key = 'ban-hoc-ke-hoach-v1';
const zone = 'Asia/Ho_Chi_Minh';
const dateKey = new Intl.DateTimeFormat('sv-SE', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' });
const fullTime = new Intl.DateTimeFormat('vi-VN', { timeZone: zone, dateStyle: 'medium', timeStyle: 'short' });
let state = { goals: [], habits: [], keeps: [], cards: [] };
try {
  const saved = JSON.parse(localStorage.getItem(key));
  for (const field of ['goals', 'habits', 'keeps', 'cards']) {
    if (Array.isArray(saved?.[field])) state[field] = saved[field];
  }

} catch {
  $('#desk-status').textContent = 'Chưa đọc được dữ liệu đã lưu trong trình duyệt.';
}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    $('#desk-status').textContent = '';
  } catch {
    $('#desk-status').textContent = 'Trình duyệt không lưu được thay đổi. Hãy kiểm tra quyền lưu trữ.';
  }
}

function node(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function action(label, handler) {
  const button = node('button', label, 'button secondary');
  button.type = 'button';
  button.addEventListener('click', handler);
  return button;
}

function removeItem(keyName, item, render, label) {
  const button = action('Bỏ', () => {
    state[keyName] = state[keyName].filter(entry => entry.id !== item.id);
    save();
    render();
  });
  button.setAttribute('aria-label', 'Bỏ ' + label);
  return button;
}

function populate(id, entries, emptyText, render) {
  const container = $(id);
  const emptyTag = container.tagName === 'UL' ? 'li' : 'p';
  container.replaceChildren(...(entries.length ? entries.map(render) : [node(emptyTag, emptyText, 'help')]));
}

function bindForm(selector, submit) {
  $(selector).addEventListener('submit', event => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (submit(fields)) event.currentTarget.reset();
  });
}

function displayDelta(due) {
  const left = Math.ceil((due - Date.now()) / 1000);
  if (left <= 0) return 'Đã đến hạn';
  const numbers = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
  return numbers[0] + ' ngày · ' + numbers.slice(1).map(number => String(number).padStart(2, '0')).join(':');
}

function renderGoals() {
  const sorted = [...state.goals].sort((a, b) => a.due - b.due);
  populate('#goals', sorted, 'Chưa có mục tiêu đếm ngược.', goal => {
    const row = node('div', '', 'desk-row');
    const detail = node('div');
    const timer = node('strong', displayDelta(goal.due), 'goal-count');
    timer.dataset.due = goal.due;
    detail.append(node('strong', goal.name), node('p', fullTime.format(goal.due), 'help'), timer);
    row.append(detail, removeItem('goals', goal, renderGoals, goal.name));
    return row;
  });
}

bindForm('#goal-form', ({ name, due }) => {
  const target = Date.parse(due + '+07:00');
  if (!name.trim() || !Number.isFinite(target)) return false;
  state.goals.push({ id: crypto.randomUUID(), name: name.trim(), due: target });
  save();
  renderGoals();
  return true;
});

function previousDay(day) {
  return dateKey.format(new Date(Date.parse(day + 'T12:00:00+07:00') - 86400000));
}

function renderHabits() {
  const today = dateKey.format(new Date());
  const dates = new Set(state.habits.flatMap(subject => subject.days));
  let streak = 0;
  for (let day = dates.has(today) ? today : previousDay(today); dates.has(day); day = previousDay(day)) streak++;
  $('#habit-streak').textContent = streak + ' ngày liên tiếp';
  populate('#habits', state.habits, 'Chưa có môn theo dõi.', habit => {
    const row = node('li', '', 'desk-row habit-row');
    const heading = node('div', '', 'habit-name');
    heading.append(node('strong', habit.name));
    const meter = node('progress');
    meter.max = 100;
    meter.value = habit.progress;
    meter.setAttribute('aria-label', 'Tiến độ ' + habit.name);
    const controls = node('div', '', 'habit-controls');
    const percent = node('label', 'Tiến độ (%) ');
    const progress = node('input');
    progress.type = 'number';
    progress.min = 0;
    progress.max = 100;
    progress.value = habit.progress;
    progress.setAttribute('aria-label', 'Phần trăm hoàn thành ' + habit.name);
    percent.append(progress);
    progress.addEventListener('change', () => {
      habit.progress = Math.min(100, Math.max(0, Math.round(Number(progress.value))));
      progress.value = habit.progress;
      meter.value = habit.progress;
      save();
    });
    const checkLabel = node('label', '', 'study-check');
    const check = node('input');
    check.type = 'checkbox';
    check.checked = habit.days.includes(today);
    check.setAttribute('aria-label', 'Đã học hôm nay · ' + habit.name);
    checkLabel.append(check, 'Đã học hôm nay');
    check.addEventListener('change', () => {
      const day = dateKey.format(new Date());
      habit.days = check.checked ? [...new Set([...habit.days, day])] : habit.days.filter(value => value !== day);
      save();
      renderHabits();
      document.getElementById('check-' + habit.id)?.focus();
    });
    check.id = 'check-' + habit.id;
    controls.append(percent, checkLabel);
    row.append(heading, removeItem('habits', habit, renderHabits, habit.name), meter, controls);
    return row;
  });
}

bindForm('#habit-form', ({ name }) => {
  if (!name.trim()) return false;
  state.habits.push({ id: crypto.randomUUID(), name: name.trim(), progress: 0, days: [] });
  save();
  renderHabits();
  return true;
});

function renderKeeps() {
  populate('#keeps', state.keeps, 'Chưa có ghi chép được lưu.', keep => {
    const row = node('li', '', 'desk-row');
    const detail = node('div');
    detail.append(node('p', keep.kind, 'help'), node('p', keep.text, 'desk-text'));
    row.append(detail, removeItem('keeps', keep, renderKeeps, keep.kind));
    return row;
  });
}

bindForm('#keep-form', ({ kind, text }) => {
  if (!text.trim()) return false;
  state.keeps.unshift({ id: crypto.randomUUID(), kind, text: text.trim() });
  save();
  renderKeeps();
  return true;
});

function safeLink(value) {
  try {
    const link = new URL(value);
    if (['https:', 'http:'].includes(link.protocol) && !link.username && !link.password) return link.href;
  } catch {
    return '';
  }
  return '';
}

function renderCards() {
  populate('#cards', state.cards, 'Chưa có thẻ ôn được ghim.', card => {
    const row = node('article', '', 'desk-row');
    const detail = node('details');
    detail.append(node('summary', card.front), node('p', card.back, 'desk-text'));
    if (safeLink(card.link)) {
      const link = node('a', 'Mở tài liệu', 'button secondary');
      link.href = card.link;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      detail.append(link);
    }
    row.append(detail, removeItem('cards', card, renderCards, card.front));
    return row;
  });
}

bindForm('#card-form', ({ front, back, link }) => {
  if (!front.trim() || !back.trim()) return false;
  if (link && !safeLink(link)) {
    $('#desk-status').textContent = 'Dùng đường dẫn tài liệu bắt đầu bằng http hoặc https.';
    return false;
  }
  state.cards.unshift({ id: crypto.randomUUID(), front: front.trim(), back: back.trim(), link: safeLink(link) });
  save();
  renderCards();
  return true;
});

renderGoals();
renderHabits();
renderKeeps();
renderCards();
let visibleDay = dateKey.format(new Date());
setInterval(() => {
  for (const timer of document.querySelectorAll('[data-due]')) timer.textContent = displayDelta(Number(timer.dataset.due));
  const now = dateKey.format(new Date());
  if (now !== visibleDay) {
    visibleDay = now;
    renderHabits();
  }
}, 1000);
