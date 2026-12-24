const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  const u = tg.initDataUnsafe?.user;
  if (u) {
    const name = u.username || u.first_name || 'Гость';
    document.getElementById('userName').textContent = name;
    document.getElementById('avatar').textContent = name[0].toUpperCase();
  }
}

// === КАТАЛОГ ФАЙЛОВ ===
// url — прямая ссылка из GitHub Releases (или любого другого места)
const CATALOG = [
  {
    name: "Telegram.apk",
    app: "Telegram",
    version: "v10.9.1",
    size: "48.2 MB",
    category: "apk",
    icon: "✈️",
    url: "https://github.com/USER/REPO/releases/download/v1.0/Telegram.apk"
  },
  {
    name: "Chrome.apk",
    app: "Chrome",
    version: "v124.0",
    size: "112 MB",
    category: "apk",
    icon: "🌐",
    url: "https://github.com/USER/REPO/releases/download/v1.0/Chrome.apk"
  },
  {
    name: "ModMenu.zip",
    app: "Game Mod",
    version: "v2.3",
    size: "14.5 MB",
    category: "mods",
    icon: "🧩",
    url: "https://github.com/USER/REPO/releases/download/v1.0/ModMenu.zip"
  },
  {
    name: "Cleaner.apk",
    app: "Cleaner",
    version: "v1.0",
    size: "8.1 MB",
    category: "utils",
    icon: "🧹",
    url: "https://github.com/USER/REPO/releases/download/v1.0/Cleaner.apk"
  }
];

const catalogList = document.getElementById('catalogList');
const appsList = document.getElementById('appsList');
const recentList = document.getElementById('recentList');

function renderList(container, items) {
  if (!items.length) {
    container.innerHTML = `<div class="file-item"><div class="file-info"><div class="file-name">Пока пусто</div><div class="file-meta">Добавь файлы в CATALOG</div></div></div>`;
    return;
  }
  container.innerHTML = items.map((item, idx) => `
    <div class="file-item">
      <div class="file-ico">${item.icon || '📄'}</div>
      <div class="file-info">
        <div class="file-name">${item.name}</div>
        <div class="file-meta">${item.app} • ${item.version} • ${item.size}</div>
      </div>
      <button class="download-btn" data-index="${idx}">Скачать</button>
    </div>
  `).join('');

  container.querySelectorAll('.download-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = items[Number(btn.dataset.index)];
      downloadItem(item);
    });
  });
}

function downloadItem(item) {
  if (!item || !item.url) return;

  // Нативный способ Telegram Mini App (Bot API 8.0+)
  if (tg && typeof tg.downloadFile === 'function') {
    try {
      tg.downloadFile({ url: item.url, fileName: item.name });
      return;
    } catch (e) {
      console.warn('downloadFile failed, fallback:', e);
    }
  }

  // Если Mini App открыт в Telegram, но метод недоступен — открываем в браузере
  if (tg && typeof tg.openLink === 'function') {
    tg.openLink(item.url);
    return;
  }

  // Обычный браузер
  const a = document.createElement('a');
  a.href = item.url;
  a.download = item.name || '';
  a.target = '_blank';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// Рендеры для вкладок
function renderAll() {
  renderList(catalogList, CATALOG);
  renderList(appsList, CATALOG);
  renderList(recentList, [...CATALOG].reverse().slice(0, 3));

  document.getElementById('appsCount').textContent =
    `Файлов: ${CATALOG.length}`;
}

// Плавное переключение экранов
const screens = document.querySelectorAll('.screen');
const navButtons = document.querySelectorAll('.nav-item');

function switchScreen(name) {
  const target = document.querySelector(`.screen[data-screen="${name}"]`);
  if (!target) return;

  screens.forEach(s => {
    if (s !== target) {
      s.classList.remove('active', 'animating-in');
    }
  });

  target.classList.add('active');
  // перезапуск анимации
  target.classList.remove('animating-in');
  void target.offsetWidth;
  target.classList.add('animating-in');

  navButtons.forEach(b => {
    b.classList.toggle('active', b.dataset.tab === name);
  });
}

navButtons.forEach(btn => {
  btn.addEventListener('click', () => switchScreen(btn.dataset.tab));
});

// Кнопка "Открыть каталог"
document.getElementById('scrollToCatalog').addEventListener('click', () => {
  switchScreen('files');
  setTimeout(() => {
    catalogList.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 120);
});

// Кнопка "Релизы" в шапке
document.getElementById('releasesBtn').addEventListener('click', () => {
  switchScreen('recent');
});

document.getElementById('refreshBtn').addEventListener('click', () => {
  renderAll();
  const fill = document.querySelector('.progress-fill');
  fill.style.width = '20%';
  setTimeout(() => { fill.style.width = '100%'; }, 150);
});

renderAll();