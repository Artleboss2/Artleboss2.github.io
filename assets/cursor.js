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

  /* -------------------------- flaque du hero ----------------------- */

  var hero = document.querySelector(".hero");
  var liquid = hero ? hero.querySelector(".hero-liquid") : null;

  if (hero && liquid && fine.matches && !still.matches) {
    var blobs = Array.prototype.slice.call(liquid.querySelectorAll("i")).map(function (el, i) {
      return { el: el, k: 0.22 - i * 0.06 };
    });
    var heroBox = hero.getBoundingClientRect();
    var aimX = heroBox.width / 2;
    var aimY = heroBox.height * 0.42;
    var curX = aimX;
    var curY = aimY;
    var liquidOn = false;
    var liquidFrame = 0;

    blobs.forEach(function (b) {
      b.x = aimX;
      b.y = aimY;
    });

    var heroSized = function () {
      heroBox = hero.getBoundingClientRect();
    };

    var liquidLoop = function () {
      curX += (aimX - curX) * 0.12;
      curY += (aimY - curY) * 0.12;
      blobs.forEach(function (b) {
        b.x += (curX - b.x) * b.k;
        b.y += (curY - b.y) * b.k;
        b.el.style.transform =
          "translate3d(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px,0)";
      });
      liquidFrame = liquidOn ? requestAnimationFrame(liquidLoop) : 0;
    };

    var liquidWake = function () {
      if (!liquidFrame) liquidFrame = requestAnimationFrame(liquidLoop);
    };

    hero.addEventListener(
      "pointermove",
      function (event) {
        aimX = event.clientX - heroBox.left;
        aimY = event.clientY - heroBox.top;
      },
      { passive: true }
    );

    window.addEventListener("resize", heroSized, { passive: true });
    window.addEventListener("scroll", heroSized, { passive: true });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          liquidOn = entries[0].isIntersecting;
          if (liquidOn) liquidWake();
        },
        { threshold: 0.05 }
      ).observe(hero);
    } else {
      liquidOn = true;
      liquidWake();
    }
  }

  /* ---------------------------- carrousel --------------------------- */

  var ring = document.getElementById("lab-ring");
  var stage = document.getElementById("lab-stage");

  if (ring && stage) {
    var cards = Array.prototype.slice.call(ring.querySelectorAll(".lab-card"));
    var total = cards.length;
    var step = 360 / total;
    var wide = window.matchMedia("(min-width: 821px)");
    var canSpin = function () {
      return wide.matches && !still.matches;
    };
    var angle = 0;
    var aim = 0;
    var raf = 0;
    var held = false;
    var hovering = false;
    var seen = false;
    var grabX = 0;
    var grabAngle = 0;
    var dragged = 0;

    ring.style.setProperty("--step", step.toFixed(3) + "deg");

    var radiusFor = function () {
      if (!canSpin()) return;
      var card = cards[0];
      if (!card) return;
      var w = card.offsetWidth || 240;
      var r = Math.round(w / 2 / Math.tan(Math.PI / total) + 16);
      ring.style.setProperty("--radius", r + "px");
    };

    var paint = function () {
      ring.style.transform = "rotateX(-8deg) rotateY(" + angle.toFixed(3) + "deg)";
    };

    var spin = function () {
      if (canSpin() && !hovering && !held) aim -= 0.05;
      angle += (aim - angle) * 0.12;
      paint();
      raf = seen ? requestAnimationFrame(spin) : 0;
    };

    var kick = function () {
      if (!raf) raf = requestAnimationFrame(spin);
    };

    radiusFor();
    paint();

    var relayout = function () {
      radiusFor();
      paint();
      kick();
    };

    window.addEventListener("resize", relayout, { passive: true });

    if (wide.addEventListener) {
      wide.addEventListener("change", relayout);
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          seen = entries[0].isIntersecting;
          if (seen) kick();
        },
        { threshold: 0.1 }
      ).observe(stage);
    } else {
      seen = true;
      kick();
    }

    var prev = document.getElementById("lab-prev");
    var next = document.getElementById("lab-next");

    if (prev) {
      prev.addEventListener("click", function () {
        aim += step;
        kick();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        aim -= step;
        kick();
      });
    }

    stage.addEventListener("pointerenter", function () {
      hovering = true;
    });

    stage.addEventListener("pointerleave", function () {
      hovering = false;
    });

    stage.addEventListener("pointerdown", function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      held = true;
      dragged = 0;
      grabX = event.clientX;
      grabAngle = aim;
      if (stage.setPointerCapture) stage.setPointerCapture(event.pointerId);
      kick();
    });

    stage.addEventListener("pointermove", function (event) {
      if (!held) return;
      var dx = event.clientX - grabX;
      dragged = Math.max(dragged, Math.abs(dx));
      aim = grabAngle + dx * 0.28;
      angle = aim;
      paint();
      kick();
    });

    var release = function () {
      held = false;
      kick();
    };

    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);

    stage.addEventListener(
      "click",
      function (event) {
        if (dragged > 8) {
          event.preventDefault();
          event.stopPropagation();
          dragged = 0;
        }
      },
      true
    );
  }

  /* ----------------------------- cursor ----------------------------- */

  var dot = document.querySelector(".cursor-dot");
  var cursorRing = document.querySelector(".cursor-ring");

  if (!dot || !cursorRing || !fine.matches || still.matches) return;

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
    cursorRing.style.transform = "translate3d(" + ringX.toFixed(2) + "px," + ringY.toFixed(2) + "px,0)";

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
      cursorRing.style.transform = "translate3d(" + ringX + "px," + ringY + "px,0)";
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
    cursorRing.classList.toggle("is-hot", Boolean(target));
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
