(function () {
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function setupPlayer(shell) {
    var video = shell.querySelector("video");
    var button = shell.querySelector(".play-button");
    if (!video || !button) {
      return;
    }
    var stream = video.getAttribute("data-stream");
    var loaded = false;
    function load() {
      if (loaded || !stream) {
        return;
      }
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = stream;
        loaded = true;
        return;
      }
      if (window.Hls && window.Hls.isSupported()) {
        var hls = new window.Hls({ enableWorker: true });
        hls.loadSource(stream);
        hls.attachMedia(video);
        shell.hlsInstance = hls;
        loaded = true;
        return;
      }
      video.src = stream;
      loaded = true;
    }
    function start() {
      load();
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {});
      }
    }
    load();
    button.addEventListener("click", start);
    video.addEventListener("click", function () {
      if (video.paused) {
        start();
      }
    });
    video.addEventListener("play", function () {
      shell.classList.add("is-playing");
    });
    video.addEventListener("pause", function () {
      shell.classList.remove("is-playing");
    });
  }

  ready(function () {
    var shells = document.querySelectorAll(".video-shell");
    shells.forEach(setupPlayer);
  });
})();
