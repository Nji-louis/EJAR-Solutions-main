(function () {
  "use strict";

  function visibleSlides(track) {
    return Array.prototype.filter.call(track.children, function (slide) {
      return !slide.hidden && getComputedStyle(slide).display !== "none";
    });
  }

  function slidesPerView(track) {
    if (window.matchMedia("(max-width: 575px)").matches) return 1;
    if (window.matchMedia("(max-width: 991px)").matches) return 2;
    return 3;
  }

  function initSlideshow(track) {
    if (!track || track.dataset.slideshowReady === "true") return;
    track.dataset.slideshowReady = "true";

    var shell = document.createElement("div");
    shell.className = "gallery-slideshow-shell";
    track.parentNode.insertBefore(shell, track);
    shell.appendChild(track);

    var controls = document.createElement("div");
    controls.className = "gallery-slideshow-controls";
    controls.innerHTML =
      '<button type="button" class="gallery-slideshow-prev" aria-label="Previous gallery images">' +
      '<i class="fas fa-chevron-left" aria-hidden="true"></i></button>' +
      '<div class="gallery-slideshow-dots" aria-label="Choose gallery slide"></div>' +
      '<button type="button" class="gallery-slideshow-next" aria-label="Next gallery images">' +
      '<i class="fas fa-chevron-right" aria-hidden="true"></i></button>';
    shell.appendChild(controls);

    var current = 0;
    var timer = null;
    var dots = controls.querySelector(".gallery-slideshow-dots");
    var previous = controls.querySelector(".gallery-slideshow-prev");
    var next = controls.querySelector(".gallery-slideshow-next");

    function update() {
      var slides = visibleSlides(track);
      var perView = slidesPerView(track);
      var pageCount = Math.max(1, slides.length - perView + 1);
      current = Math.min(current, pageCount - 1);

      dots.innerHTML = "";
      for (var i = 0; i < pageCount; i++) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "gallery-slideshow-dot" + (i === current ? " active" : "");
        dot.setAttribute("aria-label", "Show gallery slide " + (i + 1));
        dot.setAttribute("aria-current", i === current ? "true" : "false");
        dot.dataset.slideIndex = String(i);
        dots.appendChild(dot);
      }

      previous.disabled = slides.length <= perView;
      next.disabled = slides.length <= perView;
      controls.hidden = slides.length <= perView;

      if (slides[current]) {
        track.scrollTo({
          left: slides[current].offsetLeft - track.offsetLeft,
          behavior: "smooth"
        });
      }
    }

    function goTo(index) {
      var slides = visibleSlides(track);
      var perView = slidesPerView(track);
      var pageCount = Math.max(1, slides.length - perView + 1);
      current = (index + pageCount) % pageCount;
      update();
    }

    function stopTimer() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    function startTimer() {
      stopTimer();
      var delay = parseInt(track.dataset.autoplay || "0", 10);
      if (!delay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = window.setInterval(function () {
        goTo(current + 1);
      }, delay);
    }

    previous.addEventListener("click", function () { goTo(current - 1); startTimer(); });
    next.addEventListener("click", function () { goTo(current + 1); startTimer(); });
    dots.addEventListener("click", function (event) {
      var dot = event.target.closest(".gallery-slideshow-dot");
      if (!dot) return;
      goTo(parseInt(dot.dataset.slideIndex, 10));
      startTimer();
    });

    track.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") goTo(current - 1);
      if (event.key === "ArrowRight") goTo(current + 1);
    });
    track.setAttribute("tabindex", "0");
    track.addEventListener("mouseenter", stopTimer);
    track.addEventListener("mouseleave", startTimer);
    track.addEventListener("focusin", stopTimer);
    track.addEventListener("focusout", startTimer);
    window.addEventListener("resize", update);

    var observer = new MutationObserver(update);
    observer.observe(track, { childList: true, attributes: true, attributeFilter: ["hidden", "data-category"] });

    update();
    startTimer();
  }

  function initialize() {
    document.querySelectorAll("[data-gallery-slideshow]").forEach(initSlideshow);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
