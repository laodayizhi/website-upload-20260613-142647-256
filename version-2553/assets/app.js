(function () {
  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function setupHeader() {
    var header = document.querySelector('[data-header]');
    var menuButton = document.querySelector('[data-menu-button]');
    var mobileMenu = document.querySelector('[data-mobile-menu]');
    function onScroll() {
      if (!header) {
        return;
      }
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (menuButton && mobileMenu) {
      menuButton.addEventListener('click', function () {
        mobileMenu.classList.toggle('is-open');
      });
    }
  }

  function setupBackTop() {
    var button = document.querySelector('[data-back-top]');
    if (!button) {
      return;
    }
    function onScroll() {
      button.classList.toggle('is-visible', window.scrollY > 500);
    }
    button.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function setupHero() {
    var hero = document.querySelector('[data-hero]');
    if (!hero) {
      return;
    }
    var slides = qsa('[data-hero-slide]', hero);
    var tabs = qsa('[data-hero-tab]', hero);
    if (!slides.length) {
      return;
    }
    var current = 0;
    var timer = null;
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === current);
      });
      tabs.forEach(function (tab, i) {
        tab.classList.toggle('active', i === current);
      });
    }
    function start() {
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5600);
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        show(i);
        start();
      });
    });
    show(0);
    start();
  }

  function setupFilters() {
    qsa('.filter-scope').forEach(function (scope) {
      var input = scope.querySelector('[data-filter-input]');
      var typeSelect = scope.querySelector('[data-filter-type]');
      var regionSelect = scope.querySelector('[data-filter-region]');
      var sortSelect = scope.querySelector('[data-sort-select]');
      var container = scope.querySelector('[data-card-container]');
      var emptyState = scope.querySelector('[data-empty-state]');
      if (!container) {
        return;
      }
      var cards = qsa('.movie-card', container);
      var params = new URLSearchParams(window.location.search);
      var queryValue = params.get('q');
      if (queryValue && input && !input.value) {
        input.value = queryValue;
      }
      function apply() {
        var query = normalize(input ? input.value : '');
        var type = normalize(typeSelect ? typeSelect.value : '');
        var region = normalize(regionSelect ? regionSelect.value : '');
        var visible = 0;
        cards.forEach(function (card) {
          var text = normalize(card.getAttribute('data-search'));
          var cardType = normalize(card.getAttribute('data-type'));
          var cardRegion = normalize(card.getAttribute('data-region'));
          var match = (!query || text.indexOf(query) !== -1) && (!type || cardType === type) && (!region || cardRegion === region);
          card.style.display = match ? '' : 'none';
          if (match) {
            visible += 1;
          }
        });
        if (sortSelect) {
          var mode = sortSelect.value;
          var sorted = cards.slice().sort(function (a, b) {
            if (mode === 'hot') {
              return Number(b.getAttribute('data-rank')) - Number(a.getAttribute('data-rank'));
            }
            if (mode === 'new') {
              return Number(b.getAttribute('data-year')) - Number(a.getAttribute('data-year'));
            }
            if (mode === 'title') {
              return String(a.getAttribute('data-title')).localeCompare(String(b.getAttribute('data-title')), 'zh-CN');
            }
            return 0;
          });
          if (mode !== 'default') {
            sorted.forEach(function (card) {
              container.appendChild(card);
            });
          }
        }
        if (emptyState) {
          emptyState.classList.toggle('is-visible', visible === 0);
        }
      }
      [input, typeSelect, regionSelect, sortSelect].forEach(function (el) {
        if (el) {
          el.addEventListener('input', apply);
          el.addEventListener('change', apply);
        }
      });
      apply();
    });
  }

  window.initMoviePlayer = function (videoId, streamUrl) {
    var video = typeof videoId === 'string' ? document.getElementById(videoId) : videoId;
    if (!video || !streamUrl) {
      return;
    }
    if (video.getAttribute('data-ready') === streamUrl) {
      video.play().catch(function () {});
      return;
    }
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = streamUrl;
      video.setAttribute('data-ready', streamUrl);
      video.play().catch(function () {});
      return;
    }
    if (window.Hls && window.Hls.isSupported()) {
      if (video._hls) {
        video._hls.destroy();
      }
      var hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
      video._hls = hls;
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
        video.setAttribute('data-ready', streamUrl);
        video.play().catch(function () {});
      });
      hls.on(window.Hls.Events.ERROR, function (eventName, data) {
        if (!data || !data.fatal) {
          return;
        }
        if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
          hls.startLoad();
        } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
          hls.recoverMediaError();
        } else {
          hls.destroy();
        }
      });
      return;
    }
    video.src = streamUrl;
    video.setAttribute('data-ready', streamUrl);
    video.play().catch(function () {});
  };

  function setupPlayers() {
    qsa('.player-shell').forEach(function (shell) {
      var video = shell.querySelector('video');
      var overlay = shell.querySelector('.player-overlay');
      var streamUrl = shell.getAttribute('data-stream');
      function start() {
        if (!video || !streamUrl) {
          return;
        }
        shell.classList.add('is-playing');
        window.initMoviePlayer(video, streamUrl);
      }
      if (overlay) {
        overlay.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          start();
        });
      }
      shell.addEventListener('click', function () {
        if (!shell.classList.contains('is-playing')) {
          start();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupHeader();
    setupBackTop();
    setupHero();
    setupFilters();
    setupPlayers();
  });
})();
