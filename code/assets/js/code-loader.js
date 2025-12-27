const supabaseClient = window.supabaseClient;

let currentPublicationId = null;
let currentUser = null;

function getPublicationIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const idFromQuery = urlParams.get('id');

    if (idFromQuery) return idFromQuery;

    const pathParts = window.location.pathname.split('/').filter(Boolean);
    return pathParts[1];
}

async function getCurrentUser() {
    try {
        const { data: { user } } = await supabaseClient.auth.getUser();
        return user;
    } catch (error) {
        console.error('Error getting user:', error);
        return null;
    }
}

async function loadPublication() {
    const pubId = getPublicationIdFromUrl();

    if (!pubId) {
        showError();
        return;
    }

    currentPublicationId = pubId;
    currentUser = await getCurrentUser();

    try {
        const { data: publication, error } = await supabaseClient
            .from('main_publications')
            .select('*')
            .eq('id', pubId)
            .single();

        if (error || !publication) {
            showError();
            return;
        }

        displayPublication(publication);
        await checkUserLikeStatus();
        await loadUserData(publication.publication_user_id);

    } catch (error) {
        console.error('Error loading publication:', error);
        showError();
    }
}

async function loadUserData(userId) {
    try {
        const { data: userData, error } = await supabaseClient
            .from('users')
            .select('user_profile_image, user_display_name')
            .eq('id', userId)
            .single();

        if (error || !userData) {
            console.error('Error loading user data:', error);
            return;
        }

        document.querySelector('.channel-avatar img').src = userData.user_profile_image;
        document.querySelector('.channel-name').textContent = userData.user_display_name;

    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

function displayPublication(pub) {
    document.getElementById('loading-state').style.display = 'none';
    document.getElementById('content-state').style.display = 'grid';

    document.getElementById('pub-image').src = pub.publication_image;
    document.getElementById('pub-image').alt = pub.publication_title;
    document.getElementById('pub-language').textContent = pub.publication_language;
    document.getElementById('pub-title').textContent = pub.publication_title;
    document.getElementById('pub-description').textContent = pub.publication_description;
    document.getElementById('pub-date').textContent = formatDate(pub.publication_created_at);
    document.getElementById('pub-code').textContent = pub.publication_code;

    document.getElementById('like-count').textContent = pub.publication_likes || 0;

    document.title = `${pub.publication_title} - NxCwave`;

    if (pub.publication_tags?.length) {
        const tagsSection = document.getElementById('tags-section');
        const tagsContainer = document.getElementById('pub-tags');
        tagsSection.style.display = 'block';

        pub.publication_tags.forEach(tag => {
            const tagElement = document.createElement('span');
            tagElement.className = 'tag';
            tagElement.textContent = tag;
            tagsContainer.appendChild(tagElement);
        });
    }

    if (pub.publication_links?.length) {
        const linksSection = document.getElementById('links-section');
        const linksContainer = document.getElementById('pub-links');
        linksSection.style.display = 'block';

        pub.publication_links.forEach(link => {
            const linkElement = document.createElement('a');
            linkElement.className = 'external-link';
            linkElement.href = link.url;
            linkElement.target = '_blank';
            linkElement.innerHTML = `
                <span class="material-symbols-outlined">link</span>
                <span>${link.title}</span>
            `;
            linksContainer.appendChild(linkElement);
        });
    }
}

async function checkUserLikeStatus() {
    const likeButton = document.getElementById('like-button');
    const likeIcon = likeButton.querySelector('.material-symbols-outlined');

    if (!currentUser) {
        likeButton.disabled = false;
        likeIcon.style.fontVariationSettings = "'FILL' 0";
        likeButton.classList.remove('liked');
        return;
    }

    try {
        const { data: userData, error } = await supabaseClient
            .from('users')
            .select('user_likes')
            .eq('id', currentUser.id)
            .single();

        if (error) throw error;

        const hasLiked = (userData?.user_likes || []).includes(currentPublicationId);

        likeButton.classList.toggle('liked', hasLiked);
        likeIcon.style.fontVariationSettings = hasLiked ? "'FILL' 1" : "'FILL' 0";

    } catch (error) {
        console.error('Error checking like status:', error);
    }
}

async function handleLikeClick() {
    if (!currentPublicationId) return;

    if (!currentUser) {
        alert('You must be logged in to like this publication');
        return;
    }

    const likeButton = document.getElementById('like-button');
    const likeCountElement = document.getElementById('like-count');
    const likeIcon = likeButton.querySelector('.material-symbols-outlined');

    likeButton.disabled = true;

    try {
        const { data: userData } = await supabaseClient
            .from('users')
            .select('user_likes')
            .eq('id', currentUser.id)
            .single();

        const userLikes = userData?.user_likes || [];
        const hasLiked = userLikes.includes(currentPublicationId);

        const { data: pubData } = await supabaseClient
            .from('main_publications')
            .select('publication_likes')
            .eq('id', currentPublicationId)
            .single();

        const currentLikes = pubData.publication_likes || 0;

        const newLikes = hasLiked ? Math.max(0, currentLikes - 1) : currentLikes + 1;
        const updatedUserLikes = hasLiked
            ? userLikes.filter(id => id !== currentPublicationId)
            : [...userLikes, currentPublicationId];

        await supabaseClient
            .from('users')
            .update({ user_likes: updatedUserLikes })
            .eq('id', currentUser.id);

        await supabaseClient
            .from('main_publications')
            .update({ publication_likes: newLikes })
            .eq('id', currentPublicationId);

        likeButton.classList.toggle('liked', !hasLiked);
        likeIcon.style.fontVariationSettings = !hasLiked ? "'FILL' 1" : "'FILL' 0";
        likeCountElement.textContent = newLikes;

    } catch (error) {
        console.error('Error updating like:', error);
        alert('Something went wrong. Please try again.');
        await checkUserLikeStatus();
    } finally {
        likeButton.disabled = false;
    }
}

function showError() {
    document.getElementById('loading-state').style.display = 'none';
    document.getElementById('error-state').style.display = 'flex';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const diff = Date.now() - date;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (years) return `${years} year${years > 1 ? 's' : ''} ago`;
    if (months) return `${months} month${months > 1 ? 's' : ''} ago`;
    if (days) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'just now';
}

document.addEventListener('DOMContentLoaded', () => {
    loadPublication();
    document.getElementById('like-button')?.addEventListener('click', handleLikeClick);
});