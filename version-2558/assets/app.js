(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
      return;
    }
    document.addEventListener('DOMContentLoaded', fn);
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  ready(function () {
    var menuButton = document.querySelector('[data-toggle-menu]');
    var mobileMenu = document.querySelector('[data-mobile-menu]');
    if (menuButton && mobileMenu) {
      menuButton.addEventListener('click', function () {
        mobileMenu.classList.toggle('is-open');
      });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
    var current = 0;
    var timer = null;

    function showSlide(index) {
      if (!slides.length) {
        return;
      }
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    function startHero() {
      if (!slides.length) {
        return;
      }
      clearInterval(timer);
      timer = setInterval(function () {
        showSlide(current + 1);
      }, 5600);
    }

    var prevButton = document.querySelector('[data-hero-prev]');
    var nextButton = document.querySelector('[data-hero-next]');
    if (prevButton) {
      prevButton.addEventListener('click', function () {
        showSlide(current - 1);
        startHero();
      });
    }
    if (nextButton) {
      nextButton.addEventListener('click', function () {
        showSlide(current + 1);
        startHero();
      });
    }
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showSlide(Number(dot.getAttribute('data-hero-dot') || 0));
        startHero();
      });
    });
    startHero();

    Array.prototype.slice.call(document.querySelectorAll('[data-search-form]')).forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var input = form.querySelector('input[name="q"]');
        var q = input ? input.value.trim() : '';
        window.location.href = './ranking.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      });
    });

    Array.prototype.slice.call(document.querySelectorAll('[data-filter-list]')).forEach(function (list) {
      var root = list.parentElement || document;
      var searchInput = root.querySelector('[data-card-search]');
      var yearSelect = root.querySelector('[data-filter-select="year"]');
      var typeSelect = root.querySelector('[data-filter-select="type"]');
      var cards = Array.prototype.slice.call(list.querySelectorAll('.movie-card'));

      function applyFilter() {
        var q = normalize(searchInput && searchInput.value);
        var year = normalize(yearSelect && yearSelect.value);
        var type = normalize(typeSelect && typeSelect.value);
        cards.forEach(function (card) {
          var searchable = normalize(card.getAttribute('data-search'));
          var cardYear = normalize(card.getAttribute('data-year'));
          var cardType = normalize(card.getAttribute('data-type'));
          var visible = true;
          if (q && searchable.indexOf(q) === -1) {
            visible = false;
          }
          if (year && cardYear !== year) {
            visible = false;
          }
          if (type && cardType !== type) {
            visible = false;
          }
          card.classList.toggle('is-filter-hidden', !visible);
        });
      }

      if (searchInput) {
        searchInput.addEventListener('input', applyFilter);
      }
      if (yearSelect) {
        yearSelect.addEventListener('change', applyFilter);
      }
      if (typeSelect) {
        typeSelect.addEventListener('change', applyFilter);
      }

      var params = new URLSearchParams(window.location.search);
      var q = params.get('q');
      if (q && searchInput) {
        searchInput.value = q;
        applyFilter();
      }
    });
  });

  window.initMoviePlayer = function (src) {
    var video = document.getElementById('moviePlayer');
    var overlay = document.getElementById('playerOverlay');
    if (!video || !src) {
      return;
    }
    var loaded = false;
    var hls = null;

    function loadSource() {
      if (loaded) {
        return;
      }
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
      } else if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(src);
        hls.attachMedia(video);
      } else {
        video.src = src;
      }
      loaded = true;
    }

    function beginPlay() {
      loadSource();
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
      var playResult = video.play();
      if (playResult && typeof playResult.catch === 'function') {
        playResult.catch(function () {
          if (overlay) {
            overlay.classList.remove('is-hidden');
          }
        });
      }
    }

    if (overlay) {
      overlay.addEventListener('click', beginPlay);
    }

    video.addEventListener('play', function () {
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
    });

    video.addEventListener('ended', function () {
      if (overlay) {
        overlay.classList.remove('is-hidden');
      }
    });

    video.addEventListener('click', function () {
      if (video.paused) {
        beginPlay();
      }
    });

    window.addEventListener('pagehide', function () {
      if (hls) {
        hls.destroy();
        hls = null;
      }
    });
  };
})();
