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
  var spinBox = ring ? ring.parentElement : null;

  if (ring && stage) {
    var cards = Array.prototype.slice.call(ring.querySelectorAll(".lab-card"));
    var total = cards.length || 1;
    var step = 360 / total;
    var turn = 0;
    var held = false;
    var grabX = 0;
    var grabTurn = 0;
    var dragged = 0;

    ring.style.setProperty("--step", step.toFixed(3) + "deg");

    // le rayon dépend de la largeur réelle d'une carte, pas d'une constante
    var radiusFor = function () {
      var card = cards[0];
      if (!card) return;
      var w = card.offsetWidth || 240;
      var r = Math.round(w / 2 / Math.tan(Math.PI / total) + 16);
      ring.style.setProperty("--radius", r + "px");
    };

    var paintTurn = function () {
      ring.style.setProperty("--turn", turn.toFixed(2) + "deg");
    };

    // la rotation de base est une animation CSS : elle continue même si le
    // script est occupé ou l'onglet repasse au premier plan
    radiusFor();
    paintTurn();

    window.addEventListener("resize", radiusFor, { passive: true });

    var prev = document.getElementById("lab-prev");
    var next = document.getElementById("lab-next");

    if (prev) {
      prev.addEventListener("click", function () {
        turn += step;
        paintTurn();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        turn -= step;
        paintTurn();
      });
    }

    stage.addEventListener("pointerdown", function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      held = true;
      dragged = 0;
      grabX = event.clientX;
      grabTurn = turn;
      if (spinBox) spinBox.classList.add("is-held");
    });

    stage.addEventListener("pointermove", function (event) {
      if (!held) return;
      var dx = event.clientX - grabX;
      dragged = Math.max(dragged, Math.abs(dx));
      turn = grabTurn + dx * 0.3;
      paintTurn();
    });

    var release = function () {
      if (!held) return;
      held = false;
      if (spinBox) spinBox.classList.remove("is-held");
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

  /* ------------------- curseur : carte à gratter -------------------- */

  if (fine.matches && !still.matches && document.body) {
    var scratch = document.createElement("canvas");
    scratch.className = "scratch";
    scratch.setAttribute("aria-hidden", "true");
    document.body.appendChild(scratch);

    var wax = scratch.getContext("2d");
    var scratchW = window.innerWidth;
    var scratchH = window.innerHeight;
    var lastX = 0;
    var lastY = 0;
    var travelled = 0;
    var inked = false;
    var palette = ["#ff6b35", "#bce0fd", "#1e6091", "#f0f6fc"];

    var sizeScratch = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      scratchW = window.innerWidth;
      scratchH = window.innerHeight;
      var w = Math.max(1, Math.round(scratchW * dpr));
      var h = Math.max(1, Math.round(scratchH * dpr));
      if (scratch.width === w && scratch.height === h) return;

      // la griffure déjà faite est recopiée : elle survit au redimensionnement
      var kept = null;
      if (scratch.width > 1 && scratch.height > 1) {
        kept = document.createElement("canvas");
        kept.width = scratch.width;
        kept.height = scratch.height;
        kept.getContext("2d").drawImage(scratch, 0, 0);
      }

      scratch.width = w;
      scratch.height = h;

      if (kept) wax.drawImage(kept, 0, 0, w, h);
      wax.setTransform(dpr, 0, 0, dpr, 0, 0);
      wax.lineCap = "round";
      wax.lineJoin = "round";
    };

    // le trait s'empile sans jamais s'effacer : la trace reste pour la session
    var scratchTo = function (x, y) {
      var dx = x - lastX;
      var dy = y - lastY;
      var dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 260) {
        lastX = x;
        lastY = y;
        return;
      }

      travelled += dist;
      var tone = palette[Math.floor(travelled / 620) % palette.length];

      wax.globalCompositeOperation = "lighter";

      wax.globalAlpha = 0.075;
      wax.strokeStyle = tone;
      wax.lineWidth = 28 + Math.sin(travelled * 0.015) * 6;
      wax.beginPath();
      wax.moveTo(lastX, lastY);
      wax.lineTo(x, y);
      wax.stroke();

      // le fil clair au centre du sillon
      wax.globalAlpha = 0.1;
      wax.strokeStyle = "#f0f6fc";
      wax.lineWidth = 2;
      wax.beginPath();
      wax.moveTo(lastX, lastY);
      wax.lineTo(x, y);
      wax.stroke();

      wax.globalAlpha = 0.11;
      wax.strokeStyle = "#bce0fd";
      wax.lineWidth = 7;
      wax.beginPath();
      wax.moveTo(lastX - 7, lastY + 5);
      wax.lineTo(x - 7, y + 5);
      wax.stroke();

      wax.globalAlpha = 0.08;
      wax.strokeStyle = "#ff6b35";
      wax.lineWidth = 3;
      wax.beginPath();
      wax.moveTo(lastX + 8, lastY - 4);
      wax.lineTo(x + 8, y - 4);
      wax.stroke();

      if (dist > 1.2) {
        wax.globalAlpha = 0.55;
        for (var f = 0; f < 2; f++) {
          var around = Math.random() * Math.PI * 2;
          var reach = 6 + Math.random() * 16;
          wax.fillStyle = Math.random() > 0.45 ? "#f0f6fc" : "#ff6b35";
          wax.fillRect(x + Math.cos(around) * reach, y + Math.sin(around) * reach, 1.6, 1.6);
        }
      }

      wax.globalAlpha = 1;
      wax.globalCompositeOperation = "source-over";
      lastX = x;
      lastY = y;
    };

    sizeScratch();
    window.addEventListener("resize", sizeScratch, { passive: true });

    document.addEventListener(
      "pointermove",
      function (event) {
        if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;

        if (!inked) {
          inked = true;
          lastX = event.clientX;
          lastY = event.clientY;
          doc.classList.add("scratch-live");
          return;
        }

        scratchTo(event.clientX, event.clientY);
      },
      { passive: true }
    );

    window.addEventListener("blur", function () {
      inked = false;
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

  /* ------------------ pincement : élastique sur la page -------------- */

  var pinchMain = document.getElementById("main") || document.querySelector("main");
  var pinchFoot = document.querySelector(".foot");

  if (pinchMain && !still.matches) {
    var pinchNodes = pinchFoot ? [pinchMain, pinchFoot] : [pinchMain];
    var pinchTops = [];
    var pinchImpulse = 0;
    var pinchSqueeze = 0;
    var pinchId = 0;
    var pinchLast = window.scrollY;

    // positions au repos : mesurées hors transformation pour éviter la boucle
    var pinchMeasure = function () {
      pinchTops = pinchNodes.map(function (el) {
        return el.getBoundingClientRect().top + window.scrollY;
      });
    };

    var pinchPaint = function () {
      var on = pinchSqueeze > 0.0015;
      var tilt = "perspective(340px) rotateX(-" + (pinchSqueeze * 2.6).toFixed(3) + "deg)";

      for (var n = 0; n < pinchNodes.length; n++) {
        var el = pinchNodes[n];
        if (!on) {
          el.style.transform = "";
          el.style.transformOrigin = "";
          continue;
        }
        // l'axe reste collé au haut de l'écran : le haut garde sa largeur,
        // le milieu et le bas se resserrent comme une bande élastique
        el.style.transformOrigin = "50% " + Math.round(window.scrollY - pinchTops[n]) + "px";
        el.style.transform = tilt;
      }
    };

    var pinchFrame = function () {
      pinchImpulse *= 0.9;
      pinchSqueeze += (pinchImpulse - pinchSqueeze) * 0.3;
      pinchPaint();

      if (pinchSqueeze > 0.0015 || pinchImpulse > 0.0015) {
        pinchId = requestAnimationFrame(pinchFrame);
      } else {
        pinchImpulse = 0;
        pinchSqueeze = 0;
        pinchPaint();
        pinchId = 0;
      }
    };

    pinchMeasure();
    window.addEventListener("load", pinchMeasure);
    window.addEventListener(
      "resize",
      function () {
        if (pinchSqueeze < 0.0015) pinchMeasure();
      },
      { passive: true }
    );

    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY;
        pinchImpulse = Math.min(1, pinchImpulse + Math.abs(y - pinchLast) / 70);
        pinchLast = y;
        if (!pinchId) pinchId = requestAnimationFrame(pinchFrame);
      },
      { passive: true }
    );
  }
})();
