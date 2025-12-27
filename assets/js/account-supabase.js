function initAuth() {
  if (typeof window.supabase === 'undefined') {
    console.error('Supabase library not loaded yet, retrying...');
    setTimeout(initAuth, 100);
    return;
  }

const supabaseClient = window.supabaseClient;

  async function checkAuth() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    
    if (!session) {
      window.location.href = '/auth/login/';
      return null;
    }
    
    return session;
  }

  async function loadUserData() {
    const session = await checkAuth();
    if (!session) return;

    try {
      const { data: userData, error } = await supabaseClient
        .from('users')
        .select('user_display_name, user_profile_image, user_description')
        .eq('id', session.user.id)
        .single();

      if (error) {
        console.error('Error loading user data:', error);
        return;
      }

      const profileName = document.querySelector('.profile-name');
      const profileEmail = document.querySelector('.profile-email');
      const profileAvatar = document.querySelector('.profile-avatar');
      const profileButton = document.querySelector('.profile-button');

      if (profileName) {
        profileName.textContent = userData.user_display_name || 'User';
      }

      if (profileEmail) {
        profileEmail.textContent = session.user.email;
      }

      if (profileAvatar && userData.user_profile_image) {
        profileAvatar.src = userData.user_profile_image;
      }

      const profileButtonImg = profileButton?.querySelector('img');
      if (profileButtonImg && userData.user_profile_image) {
        profileButtonImg.src = userData.user_profile_image;
      }

    } catch (error) {
      console.error('Error:', error);
    }
  }

  function setupLogout() {
    const logoutButton = document.querySelector('#logoutButton');
    if (logoutButton) {
      logoutButton.addEventListener('click', async (e) => {
        e.preventDefault();
        
        try {
          await supabaseClient.auth.signOut();
          window.location.href = '/auth/login/';
        } catch (error) {
          console.error('Error logging out:', error);
        }
      });
    }
  }

  setTimeout(() => {
    loadUserData();
    setupLogout();
  }, 200);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuth);
} else {
  initAuth();
}