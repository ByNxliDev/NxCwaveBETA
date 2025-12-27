class SearchAutocomplete {
    constructor() {
        this.searchInput = document.querySelector('.search-input');
        this.searchForm = document.querySelector('.search-form');
        this.searchButton = document.querySelector('.search-form .search-button');
        this.suggestionsContainer = null;
        this.suggestionsWrapper = null;
        this.currentResults = [];
        this.selectedIndex = -1;
        this.debounceTimer = null;
        this.supabaseClient = null;
        
        this.init();
    }

    init() {
        this.waitForSupabase();
        this.createSuggestionsContainer();
        this.attachEventListeners();
    }

    waitForSupabase() {
        if (window.supabaseClient) {
            this.supabaseClient = window.supabaseClient;
        } else {
            setTimeout(() => {
                if (window.supabaseClient) {
                    this.supabaseClient = window.supabaseClient;
                }
            }, 500);
        }
    }

    createSuggestionsContainer() {
        this.suggestionsContainer = document.createElement('div');
        this.suggestionsContainer.className = 'search-suggestions';
        this.suggestionsContainer.style.display = 'none';
        
        const wrapper = document.createElement('div');
        wrapper.className = 'search-suggestions-wrapper';
        this.suggestionsContainer.appendChild(wrapper);
        
        this.suggestionsWrapper = wrapper;
        
        const navCenter = document.querySelector('.nav-center');
        if (navCenter) {
            navCenter.style.position = 'relative';
            navCenter.appendChild(this.suggestionsContainer);
        }
    }

    attachEventListeners() {
        if (!this.searchInput) return;

        this.searchInput.addEventListener('focus', () => {
            if (this.searchInput.value.trim().length > 0) {
                this.showSuggestions();
            }
        });

        this.searchInput.addEventListener('input', (e) => {
            clearTimeout(this.debounceTimer);
            
            const query = e.target.value.trim();
            
            if (query.length === 0) {
                this.hideSuggestions();
                return;
            }

            this.debounceTimer = setTimeout(() => {
                this.searchPublications(query);
            }, 300);
        });

        this.searchInput.addEventListener('keydown', (e) => {
            if (!this.suggestionsContainer || this.suggestionsContainer.style.display === 'none') {
                return;
            }

            switch(e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    this.navigateSuggestions('down');
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.navigateSuggestions('up');
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (this.selectedIndex >= 0) {
                        this.selectSuggestion(this.currentResults[this.selectedIndex]);
                    } else {
                        this.performSearch();
                    }
                    break;
                case 'Escape':
                    this.hideSuggestions();
                    break;
            }
        });

        this.searchButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.performSearch();
        });

        this.searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.performSearch();
        });

        document.addEventListener('click', (e) => {
            const navCenter = document.querySelector('.nav-center');
            if (navCenter && !navCenter.contains(e.target)) {
                this.hideSuggestions();
            }
        });
    }

    async searchPublications(query) {
        try {
            if (!this.supabaseClient) {
                this.waitForSupabase();
                return;
            }

            const { data, error } = await this.supabaseClient
                .from('main_publications')
                .select('id, publication_title, publication_image, publication_user_id')
                .ilike('publication_title', `%${query}%`)
                .limit(5);

            if (error) throw error;

            this.currentResults = data || [];
            this.renderSuggestions(query);
            
        } catch (error) {
            this.currentResults = [];
            this.hideSuggestions();
        }
    }

    renderSuggestions(query) {
        if (this.currentResults.length === 0) {
            this.hideSuggestions();
            return;
        }

        this.suggestionsWrapper.innerHTML = '';
        this.selectedIndex = -1;

        this.currentResults.forEach((result, index) => {
            const suggestionItem = document.createElement('div');
            suggestionItem.className = 'suggestion-item';
            suggestionItem.dataset.index = index;

            if (index === 0 && result.publication_image) {
                suggestionItem.classList.add('suggestion-featured');
                suggestionItem.innerHTML = `
                    <div class="suggestion-thumbnail">
                        <img src="${result.publication_image}" alt="${result.publication_title}">
                    </div>
                    <div class="suggestion-content">
                        <div class="suggestion-title">${this.highlightMatch(result.publication_title, query)}</div>
                    </div>
                `;
            } else {
                suggestionItem.innerHTML = `
                    <div class="suggestion-content">
                        <div class="suggestion-title">${this.highlightMatch(result.publication_title, query)}</div>
                    </div>
                `;
            }

            suggestionItem.addEventListener('click', () => {
                this.selectSuggestion(result);
            });

            this.suggestionsWrapper.appendChild(suggestionItem);
        });

        this.showSuggestions();
    }

    highlightMatch(text, query) {
        if (!text) return '';
        
        const regex = new RegExp(`(${this.escapeRegex(query)})`, 'gi');
        return text.replace(regex, '<strong>$1</strong>');
    }

    escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    navigateSuggestions(direction) {
        const items = this.suggestionsWrapper.querySelectorAll('.suggestion-item');
        
        if (items.length === 0) return;

        if (this.selectedIndex >= 0 && items[this.selectedIndex]) {
            items[this.selectedIndex].classList.remove('active');
        }

        if (direction === 'down') {
            this.selectedIndex = (this.selectedIndex + 1) % items.length;
        } else {
            this.selectedIndex = this.selectedIndex <= 0 ? items.length - 1 : this.selectedIndex - 1;
        }

        items[this.selectedIndex].classList.add('active');
        items[this.selectedIndex].scrollIntoView({ block: 'nearest' });
    }

    selectSuggestion(result) {
        this.searchInput.value = result.publication_title;
        this.hideSuggestions();
        this.performSearch();
    }

    performSearch() {
        const query = this.searchInput.value.trim();
        
        if (query.length === 0) return;

        window.location.href = `/result?search=${encodeURIComponent(query)}`;
    }

    showSuggestions() {
        if (this.suggestionsContainer && this.currentResults.length > 0) {
            this.suggestionsContainer.style.display = 'block';
        }
    }

    hideSuggestions() {
        if (this.suggestionsContainer) {
            this.suggestionsContainer.style.display = 'none';
            this.selectedIndex = -1;
        }
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new SearchAutocomplete();
    });
} else {
    new SearchAutocomplete();
}