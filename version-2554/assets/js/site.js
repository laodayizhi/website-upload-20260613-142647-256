(function() {
    var menuToggle = document.querySelector('[data-menu-toggle]');
    var menuPanel = document.querySelector('[data-menu-panel]');

    if (menuToggle && menuPanel) {
        menuToggle.addEventListener('click', function() {
            menuPanel.classList.toggle('is-open');
        });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
    var prev = document.querySelector('[data-hero-prev]');
    var next = document.querySelector('[data-hero-next]');
    var active = 0;
    var heroTimer = null;

    function showHero(index) {
        if (!slides.length) {
            return;
        }
        active = (index + slides.length) % slides.length;
        slides.forEach(function(slide, slideIndex) {
            slide.classList.toggle('is-active', slideIndex === active);
        });
        dots.forEach(function(dot, dotIndex) {
            dot.classList.toggle('is-active', dotIndex === active);
        });
    }

    function restartHero() {
        if (!slides.length) {
            return;
        }
        if (heroTimer) {
            window.clearInterval(heroTimer);
        }
        heroTimer = window.setInterval(function() {
            showHero(active + 1);
        }, 6500);
    }

    dots.forEach(function(dot) {
        dot.addEventListener('click', function() {
            showHero(Number(dot.getAttribute('data-hero-dot')) || 0);
            restartHero();
        });
    });

    if (prev) {
        prev.addEventListener('click', function() {
            showHero(active - 1);
            restartHero();
        });
    }

    if (next) {
        next.addEventListener('click', function() {
            showHero(active + 1);
            restartHero();
        });
    }

    restartHero();

    function readFilters(rootId) {
        var root = document.getElementById(rootId) || document;
        var keywordInputs = Array.prototype.slice.call(document.querySelectorAll('[data-live-filter][data-filter-root="' + rootId + '"]'));
        var selects = Array.prototype.slice.call(document.querySelectorAll('[data-select-filter][data-filter-root="' + rootId + '"]'));
        var keyword = keywordInputs.map(function(input) {
            return input.value.trim().toLowerCase();
        }).filter(Boolean).join(' ');
        var filters = {};

        selects.forEach(function(select) {
            var key = select.getAttribute('data-filter-key');
            if (key && select.value) {
                filters[key] = select.value;
            }
        });

        return {
            root: root,
            keyword: keyword,
            filters: filters
        };
    }

    function applyFilters(rootId) {
        var state = readFilters(rootId);
        var items = Array.prototype.slice.call(state.root.querySelectorAll('[data-search-item]'));

        items.forEach(function(item) {
            var text = (item.getAttribute('data-search-text') || '').toLowerCase();
            var visible = !state.keyword || state.keyword.split(/\s+/).every(function(part) {
                return !part || text.indexOf(part) !== -1;
            });

            Object.keys(state.filters).forEach(function(key) {
                if (!visible) {
                    return;
                }
                visible = (item.getAttribute('data-' + key) || '') === state.filters[key];
            });

            item.hidden = !visible;
        });
    }

    function connectFilter(input) {
        var rootId = input.getAttribute('data-filter-root');
        if (!rootId) {
            return;
        }
        input.addEventListener('input', function() {
            applyFilters(rootId);
        });
        input.addEventListener('change', function() {
            applyFilters(rootId);
        });
    }

    Array.prototype.slice.call(document.querySelectorAll('[data-live-filter], [data-select-filter]')).forEach(connectFilter);

    var searchInput = document.querySelector('[data-search-page-input]');
    if (searchInput) {
        var params = new URLSearchParams(window.location.search);
        var query = params.get('q') || '';
        if (query) {
            searchInput.value = query;
        }
        applyFilters(searchInput.getAttribute('data-filter-root'));
    }
}());
