// TODOデータを保持する配列
let todos = [];

// ページ読み込み時に実行
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    renderTodos();

    // フォーム送信イベント
    document.getElementById('todoForm').addEventListener('submit', handleAddTodo);
});

// localStorageからTODOを読み込み
function loadTodos() {
    const stored = localStorage.getItem('todos');
    if (stored) {
        todos = JSON.parse(stored);
    }
}

// localStorageにTODOを保存
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// TODO追加処理
function handleAddTodo(e) {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const priority = document.getElementById('priority').value;

    if (!title) {
        alert('タイトルを入力してください');
        return;
    }

    const newTodo = {
        id: Date.now().toString(),
        title: title,
        description: description,
        priority: priority,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.push(newTodo);
    saveTodos();
    renderTodos();

    // フォームをリセット
    document.getElementById('todoForm').reset();
}

// TODO削除
function deleteTodo(id) {
    if (confirm('このTODOを削除しますか？')) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }
}

// 完了/未完了切り替え
function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

// TODOリストを画面に表示
function renderTodos() {
    const todoList = document.getElementById('todoList');

    if (todos.length === 0) {
        todoList.innerHTML = '<p class="empty-message">TODOがありません</p>';
        return;
    }

    // 優先度順にソート (high > medium > low)
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    const sortedTodos = [...todos].sort((a, b) => {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    todoList.innerHTML = sortedTodos.map(todo => `
        <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <div class="todo-checkbox">
                <input
                    type="checkbox"
                    ${todo.completed ? 'checked' : ''}
                    onchange="toggleComplete('${todo.id}')"
                    id="check-${todo.id}"
                >
                <label for="check-${todo.id}"></label>
            </div>

            <div class="todo-content">
                <div class="todo-header">
                    <h3 class="todo-title">${escapeHtml(todo.title)}</h3>
                    <span class="priority-badge priority-${todo.priority}">
                        ${getPriorityLabel(todo.priority)}
                    </span>
                </div>
                ${todo.description ? `<p class="todo-description">${escapeHtml(todo.description)}</p>` : ''}
                <span class="todo-date">${formatDate(todo.createdAt)}</span>
            </div>

            <button class="btn-delete" onclick="deleteTodo('${todo.id}')" title="削除">
                🗑️
            </button>
        </div>
    `).join('');
}

// 優先度ラベルを取得
function getPriorityLabel(priority) {
    const labels = {
        high: '高',
        medium: '中',
        low: '低'
    };
    return labels[priority] || priority;
}

// 日付フォーマット
function formatDate(isoString) {
    const date = new Date(isoString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}/${month}/${day} ${hours}:${minutes}`;
}

// HTMLエスケープ（XSS対策）
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
