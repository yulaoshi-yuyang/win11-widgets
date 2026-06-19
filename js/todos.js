let todos = [
  { id: 1, text: "完成项目文档", checked: false },
  { id: 2, text: "回复邮件", checked: true },
  { id: 3, text: "准备会议资料", checked: false },
];

export function initTodos() {
  renderTodos();
  document.getElementById("todo-input").addEventListener("keyup", addTodo);
}

function renderTodos() {
  const html = todos.map(todo => `
    <div class="todo-item">
      <div class="todo-checkbox ${todo.checked ? "checked" : ""}" data-id="${todo.id}">
        ${todo.checked ? "<span style='font-size:12px'>+</span>" : ""}
      </div>
      <span class="todo-text ${todo.checked ? "checked" : ""}">${todo.text}</span>
    </div>
  `).join("");
  document.getElementById("todo-list").innerHTML = html;
  
  document.querySelectorAll(".todo-checkbox").forEach(checkbox => {
    checkbox.addEventListener("click", () => {
      toggleTodo(parseInt(checkbox.dataset.id));
    });
  });
}

function toggleTodo(id) {
  todos = todos.map(t => t.id === id ? { ...t, checked: !t.checked } : t);
  renderTodos();
}

function addTodo(e) {
  if (e.key === "Enter") {
    const input = document.getElementById("todo-input");
    if (input.value.trim()) {
      todos.push({ id: Date.now(), text: input.value.trim(), checked: false });
      input.value = "";
      renderTodos();
    }
  }
}
