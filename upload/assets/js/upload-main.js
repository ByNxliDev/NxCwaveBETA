const CLOUDFLARE_UPLOAD_URL = 'https://image-upload.naxawave-studios.workers.dev/upload-image';
const PROXY_URL = 'https://naxawave-proxy.naxawave-studios.workers.dev/?url=';

const supabaseClient = window.supabaseClient;

const availableLanguages = [
    'HTML', 'CSS', 'JavaScript', 'TypeScript', 'Python', 'Java', 'C', 'C++', 'C#',
    'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin', 'Dart', 'SQL', 'R', 'Perl',
    'Scala', 'Shell', 'Bash', 'PowerShell', 'Lua', 'MATLAB', 'Objective-C',
    'Assembly', 'Haskell', 'Elixir', 'Clojure'
];

const availableTags = [
    'Frontend', 'Backend', 'Full Stack', 'Web Development', 'Mobile', 'Desktop',
    'Game Development', 'Data Science', 'Machine Learning', 'Artificial Intelligence',
    'API', 'Database', 'Framework', 'Library', 'Algorithm', 'Tutorial', 'Example',
    'Project', 'Beginner', 'Intermediate', 'Advanced'
];

const selectedTagsSet = new Set();
let selectedLanguage = null;
let currentPage = 1;
let selectedImageFile = null;

const imageInput = document.getElementById('image');
const imagePreview = document.getElementById('image-preview');
const languageSearchInput = document.getElementById('language-search');
const languageDropdown = document.getElementById('language-dropdown');
const selectedLanguageContainer = document.getElementById('selected-language');
const tagSearchInput = document.getElementById('tag-search');
const tagsDropdown = document.getElementById('tags-dropdown');
const selectedTagsContainer = document.getElementById('selected-tags');
const addLinkButton = document.getElementById('add-link-button');
const linksList = document.getElementById('links-list');

function goToPage(page) {
    document.querySelectorAll('.page-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const targetContent = document.querySelector(`.page-content[data-page="${page}"]`);
    if (targetContent) {
        targetContent.classList.add('active');
    }
    
    currentPage = page;
}

document.querySelectorAll('.next-page-button').forEach(button => {
    button.addEventListener('click', () => {
        const nextPage = parseInt(button.dataset.next);
        
        if (currentPage === 1) {
            const title = document.getElementById('title').value;
            const description = document.getElementById('description').value;
            
            if (!title || !description || !selectedImageFile) {
                alert('Please complete all fields');
                return;
            }
        }
        
        if (currentPage === 2) {
            const code = document.getElementById('code').value;
            
            if (!selectedLanguage) {
                alert('Please select a language');
                return;
            }
            
            if (!code) {
                alert('Please enter the code');
                return;
            }
        }
        
        goToPage(nextPage);
    });
});

document.querySelectorAll('.prev-page-button').forEach(button => {
    button.addEventListener('click', () => {
        const prevPage = parseInt(button.dataset.prev);
        goToPage(prevPage);
    });
});

async function uploadImageToCloudflare(file) {
    try {
        const reader = new FileReader();
        
        return new Promise((resolve, reject) => {
            reader.onload = async (event) => {
                try {
                    const base64Image = event.target.result.split(',')[1];
                    
                    const response = await fetch(CLOUDFLARE_UPLOAD_URL, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ image: base64Image })
                    });
                    
                    if (!response.ok) {
                        throw new Error(`Error uploading image: ${response.status}`);
                    }
                    
                    const data = await response.json();
                    
                    if (data.success && data.data && data.data.url) {
                        resolve(PROXY_URL + data.data.url);
                    } else {
                        reject(new Error('Invalid response from server'));
                    }
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => reject(new Error('Error reading file'));
            reader.readAsDataURL(file);
        });
    } catch (error) {
        console.error('Error uploading image:', error);
        return null;
    }
}

imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    
    if (file) {
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/bmp'];
        
        if (!validTypes.includes(file.type)) {
            alert('Invalid image format. Only .png, .jpeg, .jpg, .bmp are allowed');
            imageInput.value = '';
            selectedImageFile = null;
            return;
        }
        
        selectedImageFile = file;
        
        const reader = new FileReader();
        
        reader.onload = (event) => {
            imagePreview.innerHTML = `
                <img src="${event.target.result}" alt="Preview" class="preview-image">
                <div class="preview-info">${file.name} (${(file.size / 1024).toFixed(2)} KB)</div>
            `;
            imagePreview.classList.add('active');
        };
        
        reader.readAsDataURL(file);
    }
});

function renderLanguageDropdown() {
    languageDropdown.innerHTML = '';
    
    availableLanguages.forEach(language => {
        const option = document.createElement('div');
        option.className = 'language-option';
        option.textContent = language;
        option.addEventListener('click', () => selectLanguage(language));
        languageDropdown.appendChild(option);
    });
}

function selectLanguage(language) {
    selectedLanguage = language;
    languageSearchInput.value = language;
    selectedLanguageContainer.innerHTML = `
        <div class="language-item">
            <span class="material-symbols-outlined">code</span>
            ${language}
        </div>
    `;
    selectedLanguageContainer.classList.add('active');
    languageDropdown.classList.remove('active');
}

languageSearchInput.addEventListener('click', () => {
    if (languageDropdown.children.length === 0) {
        renderLanguageDropdown();
    }
    languageDropdown.classList.toggle('active');
});

document.addEventListener('click', (e) => {
    if (!languageSearchInput.contains(e.target) && !languageDropdown.contains(e.target)) {
        languageDropdown.classList.remove('active');
    }
});

function renderTagsDropdown(filter = '') {
    const filteredTags = availableTags.filter(tag => 
        tag.toLowerCase().includes(filter.toLowerCase()) && !selectedTagsSet.has(tag)
    );

    tagsDropdown.innerHTML = '';

    if (filteredTags.length > 0) {
        filteredTags.forEach(tag => {
            const option = document.createElement('div');
            option.className = 'tag-option';
            option.textContent = tag;
            option.addEventListener('click', () => addTag(tag));
            tagsDropdown.appendChild(option);
        });
        tagsDropdown.classList.add('active');
    } else {
        tagsDropdown.classList.remove('active');
    }
}

function addTag(tag) {
    if (!selectedTagsSet.has(tag)) {
        selectedTagsSet.add(tag);
        renderSelectedTags();
        tagSearchInput.value = '';
        tagsDropdown.classList.remove('active');
    }
}

function removeTag(tag) {
    selectedTagsSet.delete(tag);
    renderSelectedTags();
}

function renderSelectedTags() {
    selectedTagsContainer.innerHTML = '';
    selectedTagsSet.forEach(tag => {
        const tagElement = document.createElement('div');
        tagElement.className = 'tag-item';
        tagElement.innerHTML = `
            ${tag}
            <button type="button" class="tag-remove" data-tag="${tag}">×</button>
        `;
        tagElement.querySelector('.tag-remove').addEventListener('click', () => removeTag(tag));
        selectedTagsContainer.appendChild(tagElement);
    });
}

tagSearchInput.addEventListener('input', (e) => {
    renderTagsDropdown(e.target.value);
});

tagSearchInput.addEventListener('focus', () => {
    renderTagsDropdown(tagSearchInput.value);
});

document.addEventListener('click', (e) => {
    if (!tagSearchInput.contains(e.target) && !tagsDropdown.contains(e.target)) {
        tagsDropdown.classList.remove('active');
    }
});

let linkCounter = 0;

function addLinkItem() {
    linkCounter++;
    const linkItem = document.createElement('div');
    linkItem.className = 'link-item-container';
    linkItem.dataset.linkId = linkCounter;
    linkItem.innerHTML = `
        <div class="link-inputs">
            <input type="text" class="form-input link-title" placeholder="Title">
            <input type="text" class="form-input link-url" placeholder="Link">
        </div>
        <button type="button" class="remove-link-button" data-link-id="${linkCounter}">
            <span class="material-symbols-outlined">delete</span>
        </button>
    `;
    
    linkItem.querySelector('.remove-link-button').addEventListener('click', () => {
        linkItem.remove();
    });
    
    linksList.appendChild(linkItem);
}

addLinkButton.addEventListener('click', addLinkItem);

document.getElementById('publish-button').addEventListener('click', async () => {
    const submitButton = document.getElementById('publish-button');
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Publishing...';
    
    try {
        const { data: { session } } = await supabaseClient.auth.getSession();
        
        if (!session) {
            alert('You must be logged in');
            window.location.href = '/auth/login/';
            return;
        }
        
        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const code = document.getElementById('code').value;
        const tags = Array.from(selectedTagsSet);
        
        const links = [];
        document.querySelectorAll('.link-item-container').forEach(container => {
            const titleInput = container.querySelector('.link-title');
            const urlInput = container.querySelector('.link-url');
            if (titleInput.value && urlInput.value) {
                links.push({
                    title: titleInput.value,
                    url: urlInput.value
                });
            }
        });
        
        submitButton.textContent = 'Uploading...';
        const uploadedImageUrl = await uploadImageToCloudflare(selectedImageFile);
        
        if (!uploadedImageUrl) {
            throw new Error('Error uploading image');
        }
        
        submitButton.textContent = 'Saving to database...';
        const { error } = await supabaseClient
            .from('main_publications')
            .insert([{
                publication_user_id: session.user.id,
                publication_title: title,
                publication_description: description,
                publication_image: uploadedImageUrl,
                publication_language: selectedLanguage,
                publication_code: code,
                publication_tags: tags,
                publication_links: links,
                publication_created_at: new Date().toISOString()
            }]);
        
        if (error) throw error;
        
        alert('Content published successfully!');
        window.location.href = '/';
        
    } catch (error) {
        console.error('Error publishing:', error);
        alert(`Error publishing content: ${error.message}`);
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
});