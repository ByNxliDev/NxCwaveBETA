const menuButtons = document.querySelectorAll(".menu-button");
const screenOverlay = document.querySelector(".main-layout .screen-overlay");
const themeButtons = document.querySelectorAll(".theme-button");
const searchButton = document.querySelector("#search-button");
const searchBackButton = document.querySelector("#search-back-button");
const profileButton = document.querySelector('.profile-button');

menuButtons.forEach((button) => {
  button.addEventListener("click", () => {
    document.body.classList.toggle("sidebar-hidden");
  });
});

if (screenOverlay) {
  screenOverlay.addEventListener("click", () => {
    document.body.classList.toggle("sidebar-hidden");
  });
}

function applyTheme(theme) {
  document.body.classList.remove('dark-mode', 'light-mode');
  
  if (theme === 'auto') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.add('light-mode');
    }
  } else if (theme === 'dark') {
    document.body.classList.add('dark-mode');
  } else if (theme === 'light') {
    document.body.classList.add('light-mode');
  }
}

const savedTheme = localStorage.getItem('theme') || 'auto';
applyTheme(savedTheme);

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  const currentTheme = localStorage.getItem('theme') || 'auto';
  if (currentTheme === 'auto') {
    applyTheme('auto');
  }
});

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const isDarkMode = document.body.classList.toggle("dark-mode");
    const newTheme = isDarkMode ? 'dark' : 'light';
    localStorage.setItem("theme", newTheme);
  });
});

if (window.innerWidth >= 768) {
  document.body.classList.remove("sidebar-hidden");
}

const toggleSearchBar = () => {
  document.body.classList.toggle("show-mobile-search");
};

if (searchButton) {
  searchButton.addEventListener("click", toggleSearchBar);
}

if (searchBackButton) {
  searchBackButton.addEventListener("click", () => searchButton.click());
}

if (profileButton) {
  const profileModal = document.createElement('div');
  profileModal.className = 'profile-modal';
  profileModal.innerHTML = `
      <div class="profile-modal-header">
          <img src="https://ui-avatars.com/api/?name=User&background=random&size=200" alt="User Avatar" class="profile-avatar">
          <div class="profile-info">
              <h3 class="profile-name">Loading...</h3>
              <p class="profile-email">Loading...</p>
          </div>
      </div>
      <div class="profile-modal-separator"></div>
      <div class="profile-modal-links">
          <a href="/profile/" class="profile-modal-link">
              <span class="material-symbols-outlined">account_circle</span>
              Profile
          </a>
          <a href="/upload/" class="profile-modal-link">
              <span class="material-symbols-outlined">upload</span>
              Upload
          </a>
          <a href="/settings/" class="profile-modal-link">
              <span class="material-symbols-outlined">settings</span>
              Settings
          </a>
          <a href="/help/" class="profile-modal-link">
              <span class="material-symbols-outlined">help</span>
              Help
          </a>
      </div>
      <div class="profile-modal-separator"></div>
      <div class="profile-modal-links">
          <a href="#" class="profile-modal-link" id="logoutButton">
              <span class="material-symbols-outlined">logout</span>
              Logout
          </a>
      </div>
  `;

  document.body.appendChild(profileModal);

  function positionProfileModal() {
      const buttonRect = profileButton.getBoundingClientRect();
      profileModal.style.top = `${buttonRect.bottom + 8}px`;
      profileModal.style.right = `${window.innerWidth - buttonRect.right}px`;
  }

  profileButton.addEventListener('click', (e) => {
      e.stopPropagation();
      const isVisible = profileModal.classList.contains('show');
      
      if (!isVisible) {
          positionProfileModal();
          profileModal.classList.add('show');
      } else {
          profileModal.classList.remove('show');
      }
  });

  document.addEventListener('click', (e) => {
      if (!profileModal.contains(e.target) && !profileButton.contains(e.target)) {
          profileModal.classList.remove('show');
      }
  });

  window.addEventListener('resize', () => {
      if (profileModal.classList.contains('show')) {
          positionProfileModal();
      }
  });
}