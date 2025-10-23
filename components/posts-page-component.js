import { USER_POSTS_PAGE } from "../routes.js";
import { renderHeaderComponent } from "./header-component.js";
import { posts, goToPage, user } from "../index.js";
import { likePost, dislikePost } from "../api.js";
import { showNotification } from "../helpers.js";

export function renderPostsPageComponent({ appEl }) {
  console.log("Актуальный список постов:", posts);

  // Функция для экранирования HTML
  const escapeHtml = (text) => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };

  // Форматирование даты
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) {
      return "только что";
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} ${
        minutes === 1 ? "минуту" : minutes < 5 ? "минуты" : "минут"
      } назад`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} ${
        hours === 1 ? "час" : hours < 5 ? "часа" : "часов"
      } назад`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ${days === 1 ? "день" : days < 5 ? "дня" : "дней"} назад`;
    }
  };

  // Генерация HTML для постов
  const postsHtml = posts
    .map(
      (post) => `
    <li class="post">
      <div class="post-header" data-user-id="${post.user.id}">
        <img src="${post.user.imageUrl}" class="post-header__user-image">
        <p class="post-header__user-name">${post.user.name}</p>
      </div>
      <div class="post-image-container">
        <img class="post-image" src="${post.imageUrl}">
      </div>
      <div class="post-likes">
        <button data-post-id="${post.id}" class="like-button">
          <img src="${
            post.isLiked
              ? "./assets/images/like-active.svg"
              : "./assets/images/like-not-active.svg"
          }">
        </button>
        <p class="post-likes-text">
          Нравится: <strong>${post.likes.length}</strong>
        </p>
      </div>
      <p class="post-text">
        <span class="user-name">${escapeHtml(post.user.name)}</span>
        ${escapeHtml(post.description)}
      </p>
      <p class="post-date">
        ${formatDate(post.createdAt)}
      </p>
    </li>
  `
    )
    .join("");

  const appHtml = `
    <div class="page-container">
      <div class="header-container"></div>
      <ul class="posts">
        ${postsHtml}
      </ul>
    </div>`;

  appEl.innerHTML = appHtml;

  renderHeaderComponent({
    element: document.querySelector(".header-container"),
  });

  // Обработчики для клика по пользователю
  for (let userEl of document.querySelectorAll(".post-header")) {
    userEl.addEventListener("click", () => {
      goToPage(USER_POSTS_PAGE, {
        userId: userEl.dataset.userId,
      });
    });
  }

  // Обработчики для лайков
  for (let likeButton of document.querySelectorAll(".like-button")) {
    likeButton.addEventListener("click", () => {
      if (!user) {
        showNotification("Для лайков нужно авторизоваться", "warning");
        return;
      }

      const postId = likeButton.dataset.postId;
      const post = posts.find((p) => p.id === postId);

      // Добавляем анимацию загрузки
      likeButton.disabled = true;
      likeButton.style.opacity = "0.5";

      if (post.isLiked) {
        // Убираем лайк
        dislikePost({ postId, token: `Bearer ${user.token}` })
          .then((response) => {
            // Обновляем данные поста
            const updatedPost = response.post;
            const postIndex = posts.findIndex((p) => p.id === postId);
            if (postIndex !== -1) {
              posts[postIndex] = updatedPost;
              // Перерисовываем страницу
              renderPostsPageComponent({ appEl });
            }
          })
          .catch((error) => {
            console.error("Ошибка при удалении лайка:", error);
            showNotification("Ошибка при удалении лайка", "error");
            // Восстанавливаем состояние кнопки
            likeButton.disabled = false;
            likeButton.style.opacity = "1";
          });
      } else {
        // Ставим лайк
        likePost({ postId, token: `Bearer ${user.token}` })
          .then((response) => {
            // Обновляем данные поста
            const updatedPost = response.post;
            const postIndex = posts.findIndex((p) => p.id === postId);
            if (postIndex !== -1) {
              posts[postIndex] = updatedPost;
              // Перерисовываем страницу
              renderPostsPageComponent({ appEl });
            }
          })
          .catch((error) => {
            console.error("Ошибка при добавлении лайка:", error);
            showNotification("Ошибка при добавлении лайка", "error");
            // Восстанавливаем состояние кнопки
            likeButton.disabled = false;
            likeButton.style.opacity = "1";
          });
      }
    });
  }
}
