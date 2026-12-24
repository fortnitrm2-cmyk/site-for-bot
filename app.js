const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

const INSTALL_URL =
  "https://github.com/fortnitrm2-cmyk/site-for-bot/releases/download/Customphone/app-debug.1.apk";

// Превью-заглушки в стиле скриншота (потом замени на свои картинки)
function makePreview(bg1, bg2, label) {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="0 0 360 480">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="360" height="480" fill="url(#g)"/>
    <rect x="40" y="40" width="120" height="240" rx="18" fill="rgba(0,0,0,0.35)" stroke="rgba(255,255,255,0.25)"/>
    <rect x="180" y="40" width="130" height="240" rx="18" fill="rgba(0,0,0,0.22)" stroke="rgba(255,255,255,0.25)"/>
    <text x="180" y="330" text-anchor="middle" fill="white" font-size="28" font-family="sans-serif" font-weight="700">${label}</text>
    <rect x="0" y="350" width="360" height="130" fill="rgba(0,0,0,0.28)"/>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const CARDS = [
  {
    title: "blue",
    author: "Dezgan",
    image: makePreview("#4da6ff", "#0b3d91", "0031"),
    url: INSTALL_URL
  },
  {
    title: "Violet 2",
    author: "Dezgan",
    image: makePreview("#9b5cff", "#2a0a55", "2184"),
    url: INSTALL_URL
  },
  {
    title: "black 2",
    author: "Dezgan",
    image: makePreview("#2b2b2b", "#080808", "2043"),
    url: INSTALL_URL
  },
  {
    title: "Yellow",
    author: "Dezgan",
    image: makePreview("#ffd84d", "#d49a00", "YELLOW"),
    url: INSTALL_URL
  }
];

const grid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");

function downloadFile(url, fileName = "app-debug.apk") {
  if (!url) return;

  if (tg && typeof tg.downloadFile === "function") {
    try {
      tg.downloadFile({ url, fileName });
      return;
    } catch (e) {
      console.warn("downloadFile error:", e);
    }
  }

  if (tg && typeof tg.openLink === "function") {
    tg.openLink(url);
    return;
  }

  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.target = "_blank";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function renderCards(list) {
  grid.innerHTML = "";
  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:30px 10px;">Ничего не найдено</div>`;
    return;
  }

  list.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = `${index * 0.05}s`;

    card.innerHTML = `
      <div class="card-preview">
        <img src="${item.image}" alt="${item.title}" loading="lazy" />
      </div>
      <div class="card-body">
        <div class="card-title">${item.title}</div>
        <div class="card-author">Автор: ${item.author}</div>
        <button class="install-btn">Установить</button>
      </div>
    `;

    card.querySelector(".install-btn").addEventListener("click", () => {
      downloadFile(item.url);
    });

    grid.appendChild(card);
  });
}

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = CARDS.filter(c =>
    c.title.toLowerCase().includes(q) || c.author.toLowerCase().includes(q)
  );
  renderCards(filtered);
});

// Переключатель темы
document.getElementById("darkModeBtn").addEventListener("click", () => {
  document.body.classList.remove("light");
});

document.getElementById("lightModeBtn").addEventListener("click", () => {
  document.body.classList.add("light");
});

// Нижняя навигация (плавное переключение)
const navItems = document.querySelectorAll(".nav-item");
navItems.forEach(btn => {
  btn.addEventListener("click", () => {
    navItems.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const titles = {
      home: "Главная",
      themes: "Темы",
      gallery: "Галерея",
      widgets: "Виджеты",
      profile: "Профиль"
    };
    document.getElementById("pageTitle").textContent = titles[btn.dataset.tab] || "Темы";

    // Небольшая анимация обновления сетки
    grid.style.opacity = "0";
    grid.style.transform = "translateY(8px)";
    setTimeout(() => {
      grid.style.opacity = "1";
      grid.style.transform = "translateY(0)";
    }, 120);
  });
});

renderCards(CARDS);