/* Curseur personnalisé, carrousel, révélation du portrait et mesures.
   Aucune dépendance. Tout s'arrête avec prefers-reduced-motion. */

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
    var angled = window.matchMedia("(min-width: 821px)");
    var canSpin = function () {
      return !still.matches;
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
        aim -= 0.075;
      }
      angle += (aim - angle) * 0.12;
      paint();

      var lively = canSpin() && (held || Math.abs(cast) > 0.03 || Math.abs(aim - angle) > 0.01);
      raf = seen && lively ? requestAnimationFrame(spin) : 0;
    };

    var kick = function () {
      if (!raf) raf = requestAnimationFrame(spin);
    };

    radiusFor();
    paint();
    kick();

    var relayout = function () {
      radiusFor();
      paint();
      kick();
    };

    window.addEventListener("resize", relayout, { passive: true });

    if (angled.addEventListener) {
      angled.addEventListener("change", relayout);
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

    // filet de sécurité : si l'observateur ne se déclenche pas, le défilement relance la rotation
    window.addEventListener(
      "scroll",
      function () {
        if (raf || !canSpin()) return;
        var box = stage.getBoundingClientRect();
        if (box.top < window.innerHeight && box.bottom > 0) {
          seen = true;
          kick();
        }
      },
      { passive: true }
    );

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

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) kick();
    });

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

  if (dot && cursorRing && fine.matches && !still.matches) {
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
  }

  /* --------- portrait : nappe liquide qui révèle l'original ------- */

  var portrait = document.getElementById("portrait");
  var liquidCanvas = document.getElementById("portrait-liquid");

  if (portrait && liquidCanvas && liquidCanvas.getContext && fine.matches && !still.matches) {
    var layer = liquidCanvas.getContext("2d");
    var maskCanvas = document.createElement("canvas");
    var gooCanvas = document.createElement("canvas");
    var maskCtx = maskCanvas.getContext("2d");
    var gooCtx = gooCanvas.getContext("2d");
    var photo = new Image();
    var ready = false;
    var width = 1;
    var height = 1;
    var ratio = 1;
    var wantX = 0.5;
    var wantY = 0.34;
    var blobX = 0.5;
    var blobY = 0.5;
    var size = 0;
    var sizeAim = 0;
    var driftX = 0;
    var driftY = 0;
    var live = true;
    var loopId = 0;
    var clock = 0;
    var lobes = 7;
    var i;

    photo.onload = function () {
      ready = true;
      paint();
    };
    photo.src = "/assets/img/portrait-color.webp";

    var measure = function () {
      var box = portrait.getBoundingClientRect();
      ratio = Math.min(1, 560 / Math.max(box.width, 1));
      width = Math.max(1, Math.round(box.width * ratio));
      height = Math.max(1, Math.round(box.height * ratio));
      liquidCanvas.width = width;
      liquidCanvas.height = height;
      maskCanvas.width = width;
      maskCanvas.height = height;
      gooCanvas.width = width;
      gooCanvas.height = height;
    };

    var paint = function () {
      layer.clearRect(0, 0, width, height);
      if (!ready || size < 0.004) return;

      var cover = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
      var dw = photo.naturalWidth * cover;
      var dh = photo.naturalHeight * cover;

      layer.save();
      layer.filter = "saturate(1.06) contrast(1.03) brightness(1.02)";
      layer.drawImage(photo, (width - dw) / 2, (height - dh) / 2, dw, dh);
      layer.restore();

      var short = Math.min(width, height);
      var base = Math.max(14, size * short);
      var cx = blobX * width + driftX * base;
      var cy = blobY * height + driftY * base;

      maskCtx.clearRect(0, 0, width, height);
      maskCtx.fillStyle = "#fff";
      for (i = 0; i < lobes; i++) {
        var turn = clock * (0.42 + i * 0.05) + i * 0.9;
        var orbit = base * (0.26 + 0.1 * Math.sin(clock * 0.8 + i * 1.3));
        var lx = cx + Math.cos(turn) * orbit;
        var ly = cy + Math.sin(turn * 1.13) * orbit * 0.84;
        var lr = base * (0.34 + 0.13 * Math.sin(clock * 1.7 + i * 2.1));
        maskCtx.beginPath();
        maskCtx.arc(lx, ly, lr, 0, Math.PI * 2);
        maskCtx.fill();
      }

      // seuil de goutte : flou puis empilement jusqu'à saturation de l'alpha
      gooCtx.clearRect(0, 0, width, height);
      gooCtx.globalCompositeOperation = "source-over";
      gooCtx.filter = "blur(" + Math.max(6, Math.round(base * 0.16)) + "px)";
      gooCtx.drawImage(maskCanvas, 0, 0);
      gooCtx.filter = "none";
      gooCtx.drawImage(maskCanvas, 0, 0);
      gooCtx.drawImage(maskCanvas, 0, 0);
      gooCtx.drawImage(maskCanvas, 0, 0);

      layer.save();
      layer.globalCompositeOperation = "destination-in";
      layer.drawImage(gooCanvas, 0, 0);
      layer.restore();
    };

    var run = function () {
      clock += 0.016;
      blobX += (wantX - blobX) * 0.16;
      blobY += (wantY - blobY) * 0.16;
      size += (sizeAim - size) * 0.12;
      driftX *= 0.88;
      driftY *= 0.88;
      paint();

      var moving =
        Math.abs(wantX - blobX) > 0.0015 ||
        Math.abs(wantY - blobY) > 0.0015 ||
        Math.abs(sizeAim - size) > 0.002 ||
        Math.abs(driftX) > 0.002 ||
        Math.abs(driftY) > 0.002;

      loopId = live && (moving || size > 0.004) ? requestAnimationFrame(run) : 0;
    };

    var start = function () {
      if (!loopId) loopId = requestAnimationFrame(run);
    };

    var aim = function (event) {
      var box = portrait.getBoundingClientRect();
      var nx = (event.clientX - box.left) / Math.max(box.width, 1);
      var ny = (event.clientY - box.top) / Math.max(box.height, 1);
      driftX = Math.max(-0.25, Math.min(0.25, (nx - wantX) * 2.4));
      driftY = Math.max(-0.25, Math.min(0.25, (ny - wantY) * 2.4));
      wantX = nx;
      wantY = ny;
      sizeAim = 0.3;
      start();
    };

    measure();

    portrait.addEventListener("pointermove", aim, { passive: true });
    portrait.addEventListener("pointerenter", aim);
    portrait.addEventListener("pointerleave", function () {
      sizeAim = 0;
      driftX = 0;
      driftY = 0;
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
          if (live && size > 0.004) start();
        },
        { threshold: 0.1 }
      ).observe(portrait);
    } else {
      live = true;
    }
  }

  /* ------------- trois mesures : pilotées par le défilement --------- */

  var statPanel = document.querySelector(".stats");
  var counters = document.querySelectorAll(".stat .count");
  var statBars = document.querySelectorAll(".stat .bar i");

  if (statPanel && counters.length) {
    var decimal = document.documentElement.lang === "en" ? "." : ",";

    var format = function (el, value) {
      var dec = parseInt(el.getAttribute("data-decimals") || "0", 10);
      return value.toFixed(dec).replace(".", decimal) + (el.getAttribute("data-suffix") || "");
    };

    var paintStats = function (p) {
      var c;
      for (c = 0; c < counters.length; c++) {
        var to = parseFloat(counters[c].getAttribute("data-to"));
        counters[c].textContent = format(counters[c], to * p);
      }
      for (c = 0; c < statBars.length; c++) {
        var level = parseFloat(statBars[c].getAttribute("data-level") || "0") / 100;
        statBars[c].style.transform = "scaleY(" + (level * p).toFixed(4) + ")";
      }
    };

    var readStats = function () {
      if (still.matches) {
        paintStats(1);
        return;
      }
      var box = statPanel.getBoundingClientRect();
      var from = window.innerHeight;
      var to = window.innerHeight * 0.62;
      var p = (from - box.bottom) / (from - to);
      p = Math.max(0, Math.min(1, p));
      paintStats(p * p * (3 - 2 * p));
    };

    paintStats(0);
    readStats();
    window.addEventListener("scroll", readStats, { passive: true });
    window.addEventListener("resize", readStats, { passive: true });
  }

  /* --------------------- pincement de la page ---------------------- */

  var pinchMain = document.getElementById("main") || document.querySelector("main");
  var pinchFoot = document.querySelector(".foot");

  if (pinchMain && !still.matches) {
    var impulse = 0;
    var squeeze = 0;
    var pinchId = 0;
    var lastY = window.scrollY;

    var paintPinch = function () {
      if (squeeze < 0.0015) {
        pinchMain.style.transform = "";
        if (pinchFoot) pinchFoot.style.transform = "";
        return;
      }
      var sx = "scale(" + (1 - squeeze * 0.1).toFixed(4) + ", " + (1 - squeeze * 0.05).toFixed(4) + ")";
      pinchMain.style.transform = sx;
      if (pinchFoot) pinchFoot.style.transform = sx;
    };

    var pinchFrame = function () {
      impulse *= 0.9;
      squeeze += (impulse - squeeze) * 0.28;
      paintPinch();

      if (squeeze > 0.0015 || impulse > 0.0015) {
        pinchId = requestAnimationFrame(pinchFrame);
      } else {
        impulse = 0;
        squeeze = 0;
        paintPinch();
        pinchId = 0;
      }
    };

    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY;
        var delta = Math.abs(y - lastY);
        lastY = y;
        impulse = Math.min(1, impulse + delta / 55);
        if (!pinchId) pinchId = requestAnimationFrame(pinchFrame);
      },
      { passive: true }
    );
  }
})();
