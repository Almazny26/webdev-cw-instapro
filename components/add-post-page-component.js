import { renderHeaderComponent } from "./header-component.js";
import { renderUploadImageComponent } from "./upload-image-component.js";
import { showNotification } from "../helpers.js";

export function renderAddPostPageComponent({ appEl, onAddPostClick }) {
  // Функция для экранирования HTML
  const escapeHtml = (text) => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };

  const render = () => {
    const appHtml = `
    <div class="page-container">
      <div class="header-container"></div>
      <div class="form">
        <h1 class="form__title">Добавить пост</h1>
        <div class="form__inputs">
          <div class="form__input-group">
            <label for="description" class="form__label">Описание фотографии</label>
            <textarea 
              id="description" 
              class="form__textarea" 
              placeholder="Введите описание фотографии..."
              rows="4"
            ></textarea>
          </div>
          <div class="form__input-group">
            <label class="form__label">Фотография</label>
            <div class="form__image-upload" id="image-upload-container"></div>
          </div>
        </div>
        <button class="button form__button" id="add-button" disabled>Добавить</button>
      </div>
    </div>`;

    appEl.innerHTML = appHtml;

    // Рендерим шапку
    renderHeaderComponent({
      element: document.querySelector(".header-container"),
    });

    // Переменные для хранения данных формы
    let description = "";
    let imageUrl = "";

    // Обработчик изменения описания
    const descriptionInput = document.getElementById("description");
    descriptionInput.addEventListener("input", (e) => {
      description = e.target.value.trim();
      updateAddButton();
    });

    // Обработчик изменения изображения
    renderUploadImageComponent({
      element: document.getElementById("image-upload-container"),
      onImageUrlChange: (url) => {
        imageUrl = url;
        updateAddButton();
      },
    });

    // Функция обновления состояния кнопки
    const updateAddButton = () => {
      const addButton = document.getElementById("add-button");
      const isFormValid = description && imageUrl;
      addButton.disabled = !isFormValid;
    };

    // Обработчик добавления поста
    document.getElementById("add-button").addEventListener("click", () => {
      if (description && imageUrl) {
        // Показываем индикатор загрузки
        const addButton = document.getElementById("add-button");
        const originalText = addButton.textContent;
        addButton.disabled = true;
        addButton.textContent = "Добавляю...";
        addButton.style.opacity = "0.7";

        onAddPostClick({
          description,
          imageUrl,
        });

        // Восстанавливаем кнопку через некоторое время (на случай ошибки)
        setTimeout(() => {
          addButton.disabled = false;
          addButton.textContent = originalText;
          addButton.style.opacity = "1";
        }, 5000);
      } else {
        showNotification("Заполните все поля", "warning");
      }
    });
  };

  render();
}
