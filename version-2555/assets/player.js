(function () {
  function setupPlayer() {
    var video = document.getElementById("movie-player");
    if (!video) {
      return;
    }

    var button = document.querySelector("[data-play-button]");
    var stream = video.getAttribute("data-stream");
    var hlsInstance = null;
    var started = false;

    function playVideo() {
      if (!stream) {
        return;
      }

      if (!started) {
        if (window.Hls && window.Hls.isSupported() && stream.indexOf(".m3u8") !== -1) {
          hlsInstance = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });
          hlsInstance.loadSource(stream);
          hlsInstance.attachMedia(video);
          hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
            video.play().catch(function () {});
          });
        } else {
          video.src = stream;
          video.play().catch(function () {});
        }
        started = true;
      } else {
        video.play().catch(function () {});
      }

      if (button) {
        button.hidden = true;
      }
      video.controls = true;
    }

    if (button) {
      button.addEventListener("click", playVideo);
    }

    video.addEventListener("click", function () {
      if (video.paused) {
        playVideo();
      }
    });

    window.addEventListener("beforeunload", function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", setupPlayer);
})();
