const initialTasks = [
  "Сделать проектную работу",
  "Полить цветы",
  "Пройти туториал по Реакту",
  "Сделать фронт для своего проекта",
  "Прогуляться по улице в солнечный день",
  "Помыть посуду",
];

const storageKey = "tasks";
const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");
const itemTemplate = document.getElementById("to-do__item-template");

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey));

    if (Array.isArray(savedTasks) && savedTasks.every((task) => typeof task === "string")) {
      return savedTasks;
    }
  } catch {
    // An unavailable or malformed store must not prevent the page from opening.
  }

  return initialTasks;
}

function createItem(item) {
  const clone = itemTemplate.content.querySelector(".to-do__item").cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(".to-do__item-button_type_duplicate");
  const editButton = clone.querySelector(".to-do__item-button_type_edit");
  let previousText = item;

  textElement.textContent = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    saveTasks(getTasksFromDOM());
  });

  duplicateButton.addEventListener("click", () => {
    const itemName = textElement.textContent;
    const newItem = createItem(itemName);
    listElement.prepend(newItem);
    saveTasks(getTasksFromDOM());
  });

  editButton.addEventListener("click", () => {
    previousText = textElement.textContent;
    textElement.setAttribute("contenteditable", "true");
    textElement.focus();
  });

  textElement.addEventListener("keydown", (event) => {
    if (event.isComposing) return;

    if (event.key === "Escape") {
      event.preventDefault();
      textElement.textContent = previousText;
      editButton.focus();
    } else if (event.key === "Enter") {
      event.preventDefault();
      editButton.focus();
    }
  });

  textElement.addEventListener("blur", () => {
    const editedText = textElement.innerText.replace(/\s*\n\s*/g, " ").trim();
    textElement.setAttribute("contenteditable", "false");
    textElement.textContent = editedText || previousText;
    saveTasks(getTasksFromDOM());
  });

  return clone;
}

function getTasksFromDOM() {
  const itemsNamesElements = listElement.querySelectorAll(".to-do__item-text");
  const tasks = [];
  itemsNamesElements.forEach((element) => {
    tasks.push(element.textContent);
  });
  return tasks;
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    // The list remains usable for the current page when storage is unavailable.
  }
}

loadTasks().forEach((item) => {
  listElement.append(createItem(item));
});

formElement.addEventListener("submit", (event) => {
  event.preventDefault();

  const task = inputElement.value.trim();
  if (!task) return;

  listElement.prepend(createItem(task));
  saveTasks(getTasksFromDOM());
  formElement.reset();
  inputElement.focus();
});
