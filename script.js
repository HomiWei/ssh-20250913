class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.editingId = null;
        
        this.initializeElements();
        this.bindEvents();
        this.render();
    }

    initializeElements() {
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.clearAllBtn = document.getElementById('clearAll');
        this.totalCount = document.getElementById('totalCount');
        this.pendingCount = document.getElementById('pendingCount');
        this.completedCount = document.getElementById('completedCount');
    }

    bindEvents() {
        // 添加待办事项
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 筛选按钮
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        // 清除按钮
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        this.clearAllBtn.addEventListener('click', () => this.clearAll());
    }

    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) return;

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.todoInput.value = '';
        this.saveTodos();
        this.render();
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    editTodo(id) {
        this.editingId = id;
        this.render();
        
        // 聚焦到编辑输入框
        setTimeout(() => {
            const editInput = document.querySelector('.todo-text.editing input');
            if (editInput) {
                editInput.focus();
                editInput.select();
            }
        }, 100);
    }

    saveEdit(id, newText) {
        const todo = this.todos.find(t => t.id === id);
        if (todo && newText.trim()) {
            todo.text = newText.trim();
            this.saveTodos();
        }
        this.editingId = null;
        this.render();
    }

    deleteTodo(id) {
        if (confirm('确定要删除这个待办事项吗？')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.render();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // 更新筛选按钮状态
        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
    }

    clearCompleted() {
        const completedCount = this.todos.filter(t => t.completed).length;
        if (completedCount === 0) {
            alert('没有已完成的待办事项需要清除！');
            return;
        }
        
        if (confirm(`确定要清除 ${completedCount} 个已完成的待办事项吗？`)) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveTodos();
            this.render();
        }
    }

    clearAll() {
        if (this.todos.length === 0) {
            alert('没有待办事项需要清除！');
            return;
        }
        
        if (confirm(`确定要清除全部 ${this.todos.length} 个待办事项吗？此操作不可撤销！`)) {
            this.todos = [];
            this.saveTodos();
            this.render();
        }
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'pending':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const pending = total - completed;

        this.totalCount.textContent = `总计: ${total}`;
        this.pendingCount.textContent = `待完成: ${pending}`;
        this.completedCount.textContent = `已完成: ${completed}`;
    }

    render() {
        const filteredTodos = this.getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = this.getEmptyStateHTML();
        } else {
            this.todoList.innerHTML = filteredTodos.map(todo => this.getTodoHTML(todo)).join('');
        }

        this.updateStats();
        this.bindTodoEvents();
    }

    getEmptyStateHTML() {
        const messages = {
            all: { title: '暂无待办事项', desc: '添加您的第一个待办事项开始吧！' },
            pending: { title: '暂无待完成事项', desc: '所有任务都已完成，太棒了！' },
            completed: { title: '暂无已完成事项', desc: '完成一些任务后，它们会显示在这里。' }
        };
        
        const message = messages[this.currentFilter];
        return `
            <div class="empty-state">
                <h3>${message.title}</h3>
                <p>${message.desc}</p>
            </div>
        `;
    }

    getTodoHTML(todo) {
        const isEditing = this.editingId === todo.id;
        
        return `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text ${isEditing ? 'editing' : ''}">
                    ${isEditing ? 
                        `<input type="text" value="${this.escapeHtml(todo.text)}" maxlength="100">` : 
                        this.escapeHtml(todo.text)
                    }
                </span>
                <div class="todo-actions">
                    <button class="edit-btn">${isEditing ? '保存' : '编辑'}</button>
                    <button class="delete-btn">删除</button>
                </div>
            </li>
        `;
    }

    bindTodoEvents() {
        // 复选框事件
        document.querySelectorAll('.todo-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const id = parseInt(e.target.closest('.todo-item').dataset.id);
                this.toggleTodo(id);
            });
        });

        // 编辑按钮事件
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.todo-item').dataset.id);
                const todo = this.todos.find(t => t.id === id);
                
                if (this.editingId === id) {
                    // 保存编辑
                    const input = e.target.closest('.todo-item').querySelector('.todo-text input');
                    this.saveEdit(id, input.value);
                } else {
                    // 开始编辑
                    this.editTodo(id);
                }
            });
        });

        // 删除按钮事件
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.todo-item').dataset.id);
                this.deleteTodo(id);
            });
        });

        // 编辑输入框事件
        document.querySelectorAll('.todo-text input').forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const id = parseInt(e.target.closest('.todo-item').dataset.id);
                    this.saveEdit(id, e.target.value);
                }
            });
            
            input.addEventListener('blur', (e) => {
                const id = parseInt(e.target.closest('.todo-item').dataset.id);
                this.saveEdit(id, e.target.value);
            });
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});

// 添加一些键盘快捷键
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter 快速添加
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const todoInput = document.getElementById('todoInput');
        if (document.activeElement !== todoInput) {
            todoInput.focus();
        }
    }
    
    // Escape 取消编辑
    if (e.key === 'Escape') {
        const app = window.todoApp;
        if (app && app.editingId) {
            app.editingId = null;
            app.render();
        }
    }
});
