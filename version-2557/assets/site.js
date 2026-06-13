(function () {
  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
      return;
    }
    document.addEventListener("DOMContentLoaded", fn);
  }

  function initMenu() {
    var button = document.querySelector(".menu-toggle");
    var menu = document.querySelector(".mobile-menu");
    if (!button || !menu) {
      return;
    }
    button.addEventListener("click", function () {
      menu.classList.toggle("is-open");
    });
  }

  function initHero() {
    var slider = document.querySelector(".hero-slider");
    if (!slider) {
      return;
    }
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(slider.querySelectorAll(".hero-dots button"));
    var prev = slider.querySelector(".hero-arrow.prev");
    var next = slider.querySelector(".hero-arrow.next");
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5000);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prev) {
      prev.addEventListener("click", function () {
        show(index - 1);
        start();
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        show(index + 1);
        start();
      });
    }
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        show(i);
        start();
      });
    });
    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function initGlobalSearch() {
    var input = document.querySelector(".global-search-input");
    var panel = document.querySelector(".global-search-results");
    var index = window.SEARCH_INDEX || [];
    if (!input || !panel || !index.length) {
      return;
    }

    function close() {
      panel.classList.remove("is-open");
      panel.innerHTML = "";
    }

    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      if (q.length < 1) {
        close();
        return;
      }
      var hits = [];
      for (var i = 0; i < index.length && hits.length < 12; i += 1) {
        var item = index[i];
        if (item.search.toLowerCase().indexOf(q) !== -1) {
          hits.push(item);
        }
      }
      if (!hits.length) {
        panel.innerHTML = '<div class="search-hit"><span><strong>没有找到匹配内容</strong><small>换个关键词试试</small></span></div>';
        panel.classList.add("is-open");
        return;
      }
      panel.innerHTML = hits.map(function (item) {
        return '<a class="search-hit" href="./' + item.file + '">' +
          '<img src="' + item.cover + '" alt="' + item.title.replace(/"/g, "&quot;") + '">' +
          '<span><strong>' + item.title + '</strong><small>' + item.year + ' · ' + item.region + ' · ' + item.type + '</small></span>' +
          '</a>';
      }).join("");
      panel.classList.add("is-open");
    });

    document.addEventListener("click", function (event) {
      if (!panel.contains(event.target) && event.target !== input) {
        close();
      }
    });
  }

  function initLocalFilter() {
    var wrap = document.querySelector(".local-filter");
    if (!wrap) {
      return;
    }
    var input = wrap.querySelector("input");
    var buttons = Array.prototype.slice.call(wrap.querySelectorAll("button[data-type]"));
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-search]"));
    var activeType = "all";

    function apply() {
      var q = input ? input.value.trim().toLowerCase() : "";
      cards.forEach(function (card) {
        var text = (card.getAttribute("data-search") || "").toLowerCase();
        var type = card.getAttribute("data-type") || "";
        var matchText = !q || text.indexOf(q) !== -1;
        var matchType = activeType === "all" || type.indexOf(activeType) !== -1;
        card.classList.toggle("is-hidden", !(matchText && matchType));
      });
    }

    if (input) {
      input.addEventListener("input", apply);
    }
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        activeType = button.getAttribute("data-type") || "all";
        buttons.forEach(function (other) {
          other.classList.toggle("is-active", other === button);
        });
        apply();
      });
    });
    apply();
  }

  function initPlayers() {
    var players = Array.prototype.slice.call(document.querySelectorAll(".movie-player"));
    players.forEach(function (root) {
      var video = root.querySelector("video");
      var overlay = root.querySelector(".play-overlay");
      var button = root.querySelector(".play-button");
      var stream = root.getAttribute("data-stream");
      var initialized = false;
      var hls = null;

      function attach() {
        if (!video || !stream || initialized) {
          return;
        }
        initialized = true;
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = stream;
        } else if (window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
          hls.loadSource(stream);
          hls.attachMedia(video);
        } else {
          video.src = stream;
        }
      }

      function play() {
        attach();
        root.classList.add("playing");
        var promise = video.play();
        if (promise && promise.catch) {
          promise.catch(function () {
            root.classList.remove("playing");
          });
        }
      }

      if (overlay) {
        overlay.addEventListener("click", play);
      }
      if (button) {
        button.addEventListener("click", play);
      }
      if (video) {
        video.addEventListener("play", function () {
          root.classList.add("playing");
        });
        video.addEventListener("pause", function () {
          if (video.currentTime === 0 || video.ended) {
            root.classList.remove("playing");
          }
        });
        video.addEventListener("click", function () {
          if (video.paused) {
            play();
          }
        });
      }

      window.addEventListener("beforeunload", function () {
        if (hls) {
          hls.destroy();
        }
      });
    });
  }

  ready(function () {
    initMenu();
    initHero();
    initGlobalSearch();
    initLocalFilter();
    initPlayers();
  });
})();
