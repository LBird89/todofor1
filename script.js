
// ToDoの追加・完了・削除・締め切り判定
// 保存先は、このブラウザ内のlocalStorageです。
const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dateInput = document.getElementById('date-input');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

let todos = loadTodos();
render();

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  const date = dateInput.value;

  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text: text,
    date: date,
    completed: false
  });

  input.value = '';
  dateInput.value = '';

  saveAndRender();
  input.focus();
});

function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

// 締め切りまでの残り日数を計算する
function getRemainingDays(date) {
  const today = new Date();

  const [year, month, day] = date.split('-').map(Number);

  const todayValue = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const deadlineValue = Date.UTC(
    year,
    month - 1,
    day
  );

  const difference = deadlineValue - todayValue;

  return difference / (1000 * 60 * 60 * 24);
}

function render() {
  list.replaceChildren();

  for (const todo of todos) {
    const item = document.createElement('li');
    item.className = 'todo-item' + (todo.completed ? ' completed' : '');

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);
    check.setAttribute('aria-label', todo.text + 'を完了にする');

    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const date = document.createElement('span');
    date.className = 'todo-date';

    if (todo.date) {
      date.textContent = todo.date.replaceAll('-', '/');

      // 完了していないToDoだけ締め切りを判定する
      if (!todo.completed) {
        const remainingDays = getRemainingDays(todo.date);

        if (remainingDays < 0) {
          item.classList.add('overdue');
          date.textContent += '（期限切れ）';

        } else if (remainingDays === 0) {
          item.classList.add('urgent');
          date.textContent += '（今日まで）';

        } else if (remainingDays <= 3) {
          item.classList.add('urgent');
          date.textContent += '（あと' + remainingDays + '日）';
        }
      }
    }

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.setAttribute('aria-label', todo.text + 'を削除');

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(item => item.id !== todo.id);
      saveAndRender();
    });

    item.append(check, text, date, deleteButton);
    list.append(item);
  }

  emptyMessage.hidden = todos.length > 0;
}

// ページを開いたまま日付が変わった場合にも対応する
let lastDay = new Date().toDateString();

setInterval(() => {
  const currentDay = new Date().toDateString();

  if (currentDay !== lastDay) {
    lastDay = currentDay;
    render();
  }
}, 60000);
