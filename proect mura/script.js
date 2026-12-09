// ---- Состояние ----
const notes = JSON.parse(localStorage.getItem('calendarNotes') || '{}');
// формат: { "2026-12-09": ["дело 1", "дело 2"] }

const today = new Date();
let viewYear = today.getFullYear();
let viewMonth = today.getMonth(); // 0-11
let selectedKey = null; // "YYYY-MM-DD"

// ---- Элементы ----
const daysEl = document.getElementById('days');
const monthTitleEl = document.getElementById('monthTitle');
const panelTitleEl = document.getElementById('panelTitle');
const notesListEl = document.getElementById('notesList');
const noteInput = document.getElementById('noteInput');
const addBtn = document.getElementById('addBtn');

const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь',
                'Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];

// ---- Утилиты ----
function keyOf(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function saveNotes() {
  localStorage.setItem('calendarNotes', JSON.stringify(notes));
}

function todayKey() {
  return keyOf(today.getFullYear(), today.getMonth(), today.getDate());
}

// ---- Отрисовка календаря ----
function renderCalendar() {
  monthTitleEl.textContent = `${MONTHS[viewMonth]} ${viewYear}`;
  daysEl.innerHTML = '';

  const firstDay = new Date(viewYear, viewMonth, 1);
  // JS: 0 = воскресенье, 1 = понедельник ... 6 = суббота
  // Нам нужно: 0 = понедельник, ... 6 = воскресенье
  let startOffset = firstDay.getDay() - 1;
  if (startOffset < 0) startOffset = 6;

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  for (let i = 0; i < totalCells; i++) {
    const cell = document.createElement('div');
    cell.className = 'day';

    let dayNum, cellYear = viewYear, cellMonth = viewMonth, otherMonth = false;

    if (i < startOffset) {
      // дни из предыдущего месяца
      dayNum = daysInPrevMonth - startOffset + i + 1;
      cellMonth = viewMonth - 1;
      if (cellMonth < 0) { cellMonth = 11; cellYear--; }
      otherMonth = true;
    } else if (i >= startOffset + daysInMonth) {
      // дни следующего месяца
      dayNum = i - startOffset - daysInMonth + 1;
      cellMonth = viewMonth + 1;
      if (cellMonth > 11) { cellMonth = 0; cellYear++; }
      otherMonth = true;
    } else {
      dayNum = i - startOffset + 1;
    }

    const key = keyOf(cellYear, cellMonth, dayNum);

    if (otherMonth) cell.classList.add('other-month');
    if (key === todayKey()) cell.classList.add('today');
    if (key === selectedKey) cell.classList.add('selected');

    // номер дня
    const numEl = document.createElement('div');
    numEl.className = 'num';
    numEl.textContent = dayNum;
    cell.appendChild(numEl);

    // заметки (максимум 2 показываем)
    const dayNotes = notes[key] || [];
    const shown = dayNotes.slice(0, 2);
    shown.forEach(text => {
      const n = document.createElement('div');
      n.className = 'note';
      n.textContent = text;
      cell.appendChild(n);
    });
    if (dayNotes.length > 2) {
      const more = document.createElement('div');
      more.className = 'more';
      more.textContent = `+${dayNotes.length - 2} ещё`;
      cell.appendChild(more);
    }

    // клик по дню
    cell.addEventListener('click', () => {
      selectedKey = key;
      // если кликнули на другой месяц — переключимся
      if (otherMonth) {
        viewYear = cellYear;
        viewMonth = cellMonth;
      }
      renderCalendar();
      renderPanel();
    });

    daysEl.appendChild(cell);
  }
}

// ---- Отрисовка панели заметок ----
function renderPanel() {
  notesListEl.innerHTML = '';

  if (!selectedKey) {
    panelTitleEl.textContent = 'Заметки — выберите день';
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Кликните на любой день в календаре.';
    notesListEl.appendChild(li);
    noteInput.disabled = true;
    addBtn.disabled = true;
    return;
  }

  const [y, m, d] = selectedKey.split('-').map(Number);
  panelTitleEl.textContent = `Заметки на ${d}.${String(m).padStart(2, '0')}.${y}`;
  noteInput.disabled = false;
  addBtn.disabled = false;

  const list = notes[selectedKey] || [];
  if (list.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Пока пусто. Добавьте первое дело.';
    notesListEl.appendChild(li);
    return;
  }

  list.forEach((text, index) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = text;
    const del = document.createElement('button');
    del.className = 'del';
    del.textContent = '×';
    del.title = 'Удалить';
    del.addEventListener('click', () => {
      notes[selectedKey].splice(index, 1);
      if (notes[selectedKey].length === 0) delete notes[selectedKey];
      saveNotes();
      renderCalendar();
      renderPanel();
    });
    li.appendChild(span);
    li.appendChild(del);
    notesListEl.appendChild(li);
  });
}

// ---- Добавление заметки ----
function addNote() {
  if (!selectedKey) return;
  const text = noteInput.value.trim();
  if (!text) return;

  if (!notes[selectedKey]) notes[selectedKey] = [];
  notes[selectedKey].push(text);
  saveNotes();
  noteInput.value = '';
  noteInput.focus();
  renderCalendar();
  renderPanel();
}

addBtn.addEventListener('click', addNote);
noteInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addNote();
});

// ---- Навигация ----
document.getElementById('prevMonth').addEventListener('click', () => {
  viewMonth--;
  if (viewMonth < 0) { viewMonth = 11; viewYear--; }
  renderCalendar();
});

document.getElementById('nextMonth').addEventListener('click', () => {
  viewMonth++;
  if (viewMonth > 11) { viewMonth = 0; viewYear++; }
  renderCalendar();
});

document.getElementById('todayBtn').addEventListener('click', () => {
  viewYear = today.getFullYear();
  viewMonth = today.getMonth();
  selectedKey = todayKey();
  renderCalendar();
  renderPanel();
});

// ---- Старт ----
selectedKey = todayKey();
renderCalendar();
renderPanel();