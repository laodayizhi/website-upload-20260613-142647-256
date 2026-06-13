(function () {
    function all(selector, scope) {
        return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
    }

    function initHeader() {
        var header = document.getElementById("siteHeader");
        var toggle = document.querySelector("[data-menu-toggle]");
        var panel = document.querySelector("[data-mobile-panel]");

        function onScroll() {
            if (!header) {
                return;
            }
            header.classList.toggle("is-scrolled", window.scrollY > 20);
        }

        if (toggle && panel) {
            toggle.addEventListener("click", function () {
                var open = panel.classList.toggle("is-open");
                toggle.setAttribute("aria-expanded", open ? "true" : "false");
            });
        }

        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
    }

    function initHero() {
        var slides = all("[data-hero-slide]");
        var dots = all("[data-hero-dot]");
        var index = 0;

        if (!slides.length) {
            return;
        }

        function show(next) {
            index = next;
            slides.forEach(function (slide, i) {
                slide.classList.toggle("active", i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle("active", i === index);
            });
        }

        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                show(Number(dot.getAttribute("data-hero-dot")) || 0);
            });
        });

        window.setInterval(function () {
            show((index + 1) % slides.length);
        }, 5200);
    }

    function initCardFilters() {
        var panels = all("[data-filter-panel]");

        panels.forEach(function (panel) {
            var search = panel.querySelector("[data-card-search]");
            var sort = panel.querySelector("[data-card-sort]");
            var container = document.querySelector("[data-card-container]");

            if (!container) {
                return;
            }

            var cards = all("[data-movie-card]", container);

            function normalize(value) {
                return String(value || "").toLowerCase().trim();
            }

            function apply() {
                var query = normalize(search && search.value);
                var mode = sort ? sort.value : "year";
                var visible = cards.filter(function (card) {
                    var text = normalize([
                        card.getAttribute("data-title"),
                        card.getAttribute("data-year"),
                        card.getAttribute("data-category"),
                        card.textContent
                    ].join(" "));
                    var matched = !query || text.indexOf(query) !== -1;
                    card.classList.toggle("is-hidden-card", !matched);
                    return matched;
                });

                visible.sort(function (a, b) {
                    if (mode === "title") {
                        return a.getAttribute("data-title").localeCompare(b.getAttribute("data-title"), "zh-CN");
                    }
                    if (mode === "heat") {
                        return Number(b.getAttribute("data-heat")) - Number(a.getAttribute("data-heat"));
                    }
                    return Number(b.getAttribute("data-year")) - Number(a.getAttribute("data-year"));
                });

                visible.forEach(function (card) {
                    container.appendChild(card);
                });
            }

            if (search) {
                search.addEventListener("input", apply);
            }
            if (sort) {
                sort.addEventListener("change", apply);
            }
            apply();
        });
    }

    function initSearchPage() {
        var resultRoot = document.querySelector("[data-search-results]");
        var input = document.querySelector("[data-search-input]");

        if (!resultRoot || !window.siteMovies) {
            return;
        }

        var params = new URLSearchParams(window.location.search);
        var query = params.get("q") || "";

        if (input) {
            input.value = query;
        }

        function esc(value) {
            return String(value || "").replace(/[&<>"]/g, function (char) {
                return {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    """: "&quot;"
                }[char];
            });
        }

        function card(movie) {
            var tags = movie.tags.slice(0, 3).map(function (tag) {
                return "<span>" + esc(tag) + "</span>";
            }).join("");

            return [
                "<article class="movie-card">",
                "<a class="card-cover" href="" + esc(movie.detail) + "">",
                "<img src="" + esc(movie.cover) + "" alt="" + esc(movie.title) + "" loading="lazy">",
                "<span class="play-chip">播放</span>",
                "</a>",
                "<div class="card-body">",
                "<div class="card-meta"><span>" + esc(movie.year) + "</span><span>" + esc(movie.region) + "</span></div>",
                "<h3><a href="" + esc(movie.detail) + "">" + esc(movie.title) + "</a></h3>",
                "<p>" + esc(movie.oneLine) + "</p>",
                "<div class="tag-row">" + tags + "</div>",
                "</div>",
                "</article>"
            ].join("");
        }

        function render() {
            var keyword = String(query || "").trim().toLowerCase();

            if (!keyword) {
                return;
            }

            var results = window.siteMovies.filter(function (movie) {
                return [movie.title, movie.region, movie.type, movie.year, movie.genre, movie.category, movie.tags.join(" ")]
                    .join(" ")
                    .toLowerCase()
                    .indexOf(keyword) !== -1;
            }).slice(0, 120);

            if (!results.length) {
                resultRoot.innerHTML = "<div class="empty-state"><h2>未找到相关视频</h2><p>可以换一个片名、标签或分类继续搜索。</p></div>";
                return;
            }

            resultRoot.innerHTML = [
                "<div class="section-heading"><span>Result</span><h2>搜索结果</h2></div>",
                "<div class="movie-grid">" + results.map(card).join("") + "</div>"
            ].join("");
        }

        render();
    }

    document.addEventListener("DOMContentLoaded", function () {
        initHeader();
        initHero();
        initCardFilters();
        initSearchPage();
    });
}());
