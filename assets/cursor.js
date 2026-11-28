/* Curseur personnalisé + pause du bandeau.
   ~2 Ko, aucune dépendance. Le curseur ne s'active que sur un pointeur fin,
   jamais avec prefers-reduced-motion, et n'existe pas sans JavaScript. */

(function () {
  "use strict";

  var doc = document.documentElement;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ----------------------------- ticker ----------------------------- */

  var ticker = document.querySelector(".ticker");
  var pause = document.querySelector(".ticker-pause");

  if (ticker && pause) {
    pause.addEventListener("click", function () {
      var paused = ticker.classList.toggle("is-paused");
      pause.textContent = paused ? "Reprendre" : "Pause";
      pause.setAttribute("aria-pressed", paused ? "true" : "false");
    });
  }

  /* ----------------------------- cursor ----------------------------- */

  var dot = document.querySelector(".cursor-dot");
  var ring = document.querySelector(".cursor-ring");

  if (!dot || !ring || !fine.matches || still.matches) return;

  var pointerX = window.innerWidth / 2;
  var pointerY = window.innerHeight / 2;
  var ringX = pointerX;
  var ringY = pointerY;
  var started = false;
  var running = false;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function frame() {
    ringX = lerp(ringX, pointerX, 0.18);
    ringY = lerp(ringY, pointerY, 0.18);

    dot.style.transform = "translate3d(" + pointerX + "px," + pointerY + "px,0)";
    ring.style.transform = "translate3d(" + ringX.toFixed(2) + "px," + ringY.toFixed(2) + "px,0)";

    if (Math.abs(pointerX - ringX) < 0.1 && Math.abs(pointerY - ringY) < 0.1) {
      running = false;
      return;
    }
    requestAnimationFrame(frame);
  }

  function wake() {
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }

  function onMove(event) {
    pointerX = event.clientX;
    pointerY = event.clientY;

    if (!started) {
      started = true;
      ringX = pointerX;
      ringY = pointerY;
      doc.classList.add("cursor-live");
      dot.style.transform = "translate3d(" + pointerX + "px," + pointerY + "px,0)";
      ring.style.transform = "translate3d(" + ringX + "px," + ringY + "px,0)";
    }

    doc.classList.remove("cursor-idle");
    clearTimeout(onMove.idle);
    onMove.idle = setTimeout(function () {
      doc.classList.add("cursor-idle");
    }, 1600);

    wake();
  }

  function setHot(node) {
    var target = node && node.closest ? node.closest("a, button, summary, .card, .case-media") : null;
    ring.classList.toggle("is-hot", Boolean(target));
  }

  document.addEventListener("mousemove", onMove, { passive: true });

  document.addEventListener("mouseover", function (event) {
    setHot(event.target);
  });

  document.addEventListener("mousedown", function () {
    dot.style.width = "10px";
    dot.style.height = "10px";
    dot.style.margin = "-5px 0 0 -5px";
  });

  document.addEventListener("mouseup", function () {
    dot.style.width = "";
    dot.style.height = "";
    dot.style.margin = "";
  });

  document.addEventListener("mouseleave", function () {
    doc.classList.remove("cursor-live");
  });

  window.addEventListener("blur", function () {
    doc.classList.remove("cursor-live");
  });
})();
