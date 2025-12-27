const supabaseClient = window.supabaseClient;

async function loadPublications() {
    try {
        const { data: publications, error } = await supabaseClient
            .from('main_publications')
            .select('*')
            .order('publication_created_at', { ascending: false });

        if (error) throw error;

        const videoList = document.querySelector('.video-list');
        videoList.innerHTML = '';

        publications.forEach(pub => {
            
            const card = createPublicationCard(pub);
            videoList.appendChild(card);
        });

    } catch (error) {
        console.error('Error loading publications:', error);
    }
}

function createPublicationCard(pub) {
    const card = document.createElement('a');
    card.href = `/code/${pub.id}/`;
    card.className = 'video-card';

    const formattedDate = formatDate(pub.publication_created_at);

    card.innerHTML = `
        <div class="thumbnail-container">
            <div class="thumbnail">
                <img src="${pub.publication_image}" alt="${pub.publication_title}">
            </div>
            <div class="video-type">
                <span class="language">${pub.publication_language}</span>
            </div>
        </div>
        <div class="video-info">
            <img src="https://yt3.ggpht.com/lvzsX9vn983RxahmuFICnsURQR7RIeUD0ONvPenhbBbciDFOzquLyw2MLiR_U2p6GnjoA08yQw=s88-c-k-c0x00ffffff-no-rj" alt="Channel Logo" class="icon" />
            <div>
                <h3 class="title">${pub.publication_title}</h3>
                <p class="channel-name">Nombre del Canal</p>
                <p class="data-video">${formattedDate}</p>
            </div>
        </div>
    `;

    return card;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (years > 0) return `hace ${years} ${years === 1 ? 'año' : 'años'}`;
    if (months > 0) return `hace ${months} ${months === 1 ? 'mes' : 'meses'}`;
    if (days > 0) return `hace ${days} ${days === 1 ? 'día' : 'días'}`;
    if (hours > 0) return `hace ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    if (minutes > 0) return `hace ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
    return 'hace unos segundos';
}

document.addEventListener('DOMContentLoaded', loadPublications);