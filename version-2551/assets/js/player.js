(function () {
    window.initializePlayer = function (video, overlay, button, streamUrl) {
        var loaded = false;
        var hlsInstance = null;

        function markReady() {
            loaded = true;
        }

        function loadStream() {
            if (!video || loaded) {
                return;
            }

            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(streamUrl);
                hlsInstance.attachMedia(video);
                hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, markReady);
            } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = streamUrl;
                video.addEventListener("loadedmetadata", markReady, { once: true });
            } else {
                video.src = streamUrl;
            }

            loaded = true;
        }

        function startPlayback(event) {
            if (event) {
                event.preventDefault();
            }

            loadStream();

            if (overlay) {
                overlay.classList.add("is-hidden");
            }

            var playPromise = video.play();
            if (playPromise && playPromise.catch) {
                playPromise.catch(function () {});
            }
        }

        if (overlay) {
            overlay.addEventListener("click", startPlayback);
        }
        if (button) {
            button.addEventListener("click", startPlayback);
        }
        if (video) {
            video.addEventListener("click", function () {
                if (video.paused) {
                    startPlayback();
                }
            });
            video.addEventListener("play", function () {
                if (overlay) {
                    overlay.classList.add("is-hidden");
                }
            });
        }

        window.addEventListener("pagehide", function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    };
}());
