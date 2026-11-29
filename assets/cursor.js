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
    var seen = true;
    var grabX = 0;
    var grabAngle = 0;
    var dragged = 0;
    var cast = 0;
    var lastDx = 0;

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
      if (!held) {
        aim += cast;
        cast *= 0.94;
        if (Math.abs(cast) < 0.03) cast = 0;
        if (canSpin()) aim -= 0.045;
      }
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

    stage.addEventListener("pointerdown", function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      held = true;
      dragged = 0;
      lastDx = 0;
      cast = 0;
      grabX = event.clientX;
      grabAngle = aim;
      kick();
    });

    stage.addEventListener("pointermove", function (event) {
      if (!held) return;
      var dx = event.clientX - grabX;
      dragged = Math.max(dragged, Math.abs(dx));
      aim = grabAngle + dx * 0.28;
      cast = (dx - lastDx) * 0.28;
      lastDx = dx;
      angle = aim;
      paint();
      kick();
    });

    var release = function () {
      if (!held) return;
      held = false;
      cast = Math.max(-9, Math.min(9, cast));
      kick();
    };

    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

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

  /* --------------------- portrait, révélation liquide --------------- */

  var portrait = document.getElementById("portrait");
  var liquidCanvas = document.getElementById("portrait-liquid");

  if (portrait && liquidCanvas && liquidCanvas.getContext && fine.matches && !still.matches) {
    var layer = liquidCanvas.getContext("2d");
    var maskCanvas = document.createElement("canvas");
    var maskCtx = maskCanvas.getContext("2d");
    var photo = new Image();
    var ready = false;
    var width = 1;
    var height = 1;
    var scale = 1;
    var clock = 0;
    var pointerX = 0;
    var pointerY = 0;
    var pointed = false;
    var live = true;
    var loopId = 0;
    var drops = [];
    var i;

    for (i = 0; i < 7; i++) {
      drops.push({ x: 0, y: 0, r: 0, phase: i * 1.7 });
    }

    photo.onload = function () {
      ready = true;
      paint();
    };
    photo.src = "/assets/img/portrait.webp";

    var measure = function () {
      var box = portrait.getBoundingClientRect();
      scale = Math.min(1, 520 / Math.max(box.width, 1));
      width = Math.max(1, Math.round(box.width * scale));
      height = Math.max(1, Math.round(box.height * scale));
      liquidCanvas.width = width;
      liquidCanvas.height = height;
      maskCanvas.width = width;
      maskCanvas.height = height;
    };

    var drop = function (ctx, cx, cy, radius, phase) {
      ctx.beginPath();
      for (var step = 0; step <= 28; step++) {
        var angle = (step / 28) * Math.PI * 2;
        var wobble =
          radius *
          (1 +
            0.17 * Math.sin(angle * 3 + phase) +
            0.09 * Math.sin(angle * 5 - phase * 1.4) +
            0.05 * Math.sin(angle * 8 + phase * 0.7));
        var px = cx + Math.cos(angle) * wobble;
        var py = cy + Math.sin(angle) * wobble;
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "#fff";
      ctx.fill();
    };

    var paint = function () {
      maskCtx.clearRect(0, 0, width, height);
      maskCtx.globalCompositeOperation = "lighter";

      for (var d = 0; d < drops.length; d++) {
        var b = drops[d];
        if (b.r > 0.5) drop(maskCtx, b.x, b.y, b.r, b.phase + clock * 1.2);
      }

      maskCtx.globalCompositeOperation = "source-over";
      layer.clearRect(0, 0, width, height);

      if (!ready) return;

      var cover = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
      var dw = photo.naturalWidth * cover;
      var dh = photo.naturalHeight * cover;

      layer.save();
      layer.filter = "grayscale(1) sepia(1) saturate(5.5) hue-rotate(-18deg) brightness(1.35) contrast(1.05)";
      layer.drawImage(photo, (width - dw) / 2, (height - dh) / 2, dw, dh);
      layer.restore();

      layer.globalCompositeOperation = "destination-in";
      layer.filter = "blur(2px)";
      layer.drawImage(maskCanvas, 0, 0);
      layer.filter = "none";
      layer.globalCompositeOperation = "source-over";
    };

    var settle = function () {
      for (var d = 0; d < drops.length; d++) {
        var b = drops[d];
        b.x += (pointerX - b.x) * 0.16;
        b.y += (pointerY - b.y) * 0.16;
      }
    };

    var run = function () {
      clock += 0.016;
      var base = Math.min(width, height) * 0.19;
      settle();

      for (var d = 0; d < drops.length; d++) {
        var b = drops[d];
        var orbit = 40 + 16 * Math.sin(clock * 0.9 + b.phase);
        var angle = d * ((Math.PI * 2) / drops.length) + clock * 0.55;
        var targetX = pointerX + Math.cos(angle) * orbit;
        var targetY = pointerY + Math.sin(angle) * orbit;
        var targetR = pointed ? base * (0.78 + 0.22 * Math.sin(clock * 1.4 + b.phase)) : 0;

        b.x += (targetX - b.x) * 0.2;
        b.y += (targetY - b.y) * 0.2;
        b.r += (targetR - b.r) * 0.16;
      }

      paint();

      var alive = pointed;
      for (var k = 0; k < drops.length; k++) if (drops[k].r > 0.6) alive = true;

      loopId = alive && live ? requestAnimationFrame(run) : 0;
    };

    var start = function () {
      if (!loopId) loopId = requestAnimationFrame(run);
    };

    measure();

    portrait.addEventListener(
      "pointermove",
      function (event) {
        var box = portrait.getBoundingClientRect();
        pointerX = (event.clientX - box.left) * scale;
        pointerY = (event.clientY - box.top) * scale;
        pointed = true;
        start();
      },
      { passive: true }
    );

    portrait.addEventListener("pointerenter", function (event) {
      var box = portrait.getBoundingClientRect();
      pointerX = (event.clientX - box.left) * scale;
      pointerY = (event.clientY - box.top) * scale;
      pointed = true;
      start();
    });

    portrait.addEventListener("pointerleave", function () {
      pointed = false;
      start();
    });

    window.addEventListener(
      "resize",
      function () {
        measure();
        paint();
      },
      { passive: true }
    );

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          live = entries[0].isIntersecting;
          if (live && pointed) start();
        },
        { threshold: 0.1 }
      ).observe(portrait);
    } else {
      live = true;
    }
  }

  /* ------------------------ chiffres qui baissent ------------------ */

  var statPanel = document.querySelector(".stats");
  var counters = document.querySelectorAll(".stat .count");
  var bars = document.querySelectorAll(".stat .gauge i");

  if (statPanel && counters.length) {
    var decimal = document.documentElement.lang === "en" ? "." : ",";

    var format = function (el, value) {
      var dec = parseInt(el.getAttribute("data-decimals") || "0", 10);
      return value.toFixed(dec).replace(".", decimal) + (el.getAttribute("data-suffix") || "");
    };

    var settleStats = function () {
      for (var c = 0; c < counters.length; c++) {
        counters[c].textContent = format(counters[c], parseFloat(counters[c].getAttribute("data-to")));
      }
      for (var b = 0; b < bars.length; b++) {
        bars[b].style.transform = "scaleX(" + parseFloat(bars[b].getAttribute("data-to")) / 100 + ")";
      }
    };

    var runStats = function () {
      var start = 0;
      var span = 1250;
      var tick = function (now) {
        if (!start) start = now;
        var p = Math.min(1, (now - start) / span);
        var ease = 1 - Math.pow(1 - p, 3);

        for (var c = 0; c < counters.length; c++) {
          var el = counters[c];
          var from = parseFloat(el.getAttribute("data-from"));
          var to = parseFloat(el.getAttribute("data-to"));
          el.textContent = format(el, from + (to - from) * ease);
        }

        for (var b = 0; b < bars.length; b++) {
          var a = parseFloat(bars[b].getAttribute("data-from"));
          var z = parseFloat(bars[b].getAttribute("data-to"));
          bars[b].style.transform = "scaleX(" + (a + (z - a) * ease) / 100 + ")";
        }

        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if (still.matches) {
      settleStats();
    } else if ("IntersectionObserver" in window) {
      var statsWatch = new IntersectionObserver(
        function (entries) {
          if (entries[0].isIntersecting) {
            statsWatch.disconnect();
            runStats();
          }
        },
        { threshold: 0.35 }
      );
      statsWatch.observe(statPanel);
    } else {
      runStats();
    }
  }

  /* ------------------------- pincement au scroll ------------------- */

  var pinched = document.querySelectorAll(".case-media, .card");

  if (pinched.length && !still.matches) {
    var pinchAim = 0;
    var pinchValue = 0;
    var pinchLast = window.scrollY;
    var pinchId = 0;

    var pinchLoop = function () {
      pinchAim *= 0.86;
      pinchValue += (pinchAim - pinchValue) * 0.28;

      if (pinchValue > 0.004) {
        var sx = (1 - pinchValue * 0.07).toFixed(3);
        var sy = (1 - pinchValue * 0.11).toFixed(3);
        for (var p = 0; p < pinched.length; p++) {
          pinched[p].style.transform = "scale(" + sx + ", " + sy + ")";
        }
        pinchId = requestAnimationFrame(pinchLoop);
      } else {
        for (var q = 0; q < pinched.length; q++) pinched[q].style.transform = "";
        pinchId = 0;
      }
    };

    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY;
        var delta = Math.abs(y - pinchLast);
        pinchLast = y;
        pinchAim = Math.min(1, pinchAim + delta / 55);
        if (!pinchId) pinchId = requestAnimationFrame(pinchLoop);
      },
      { passive: true }
    );
  }
})();
