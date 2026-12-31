(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  /* ------------------------------------------------------------------------
     Inline Lucide-style SVG Icon Helper (24x24, 1.8 stroke)
     ------------------------------------------------------------------------ */
  const ICONS = {
    workflow: `<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/></svg>`,
    brain: `<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h6"/></svg>`,
    activity: `<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></svg>`,
    radar: `<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.07 4.93A10 10 0 0 0 6.99 3.34"/><path d="M4 6h.01"/><path d="M2.29 9.62A10 10 0 1 0 21.31 8.35"/><path d="M16.24 7.76A6 6 0 1 0 8.23 16.67"/><path d="M12 18h.01"/><path d="M17.99 11.66A6 6 0 0 1 15.77 16.67"/><circle cx="12" cy="12" r="2"/><path d="m13.41 10.59 5.66-5.66"/></svg>`,
    terminal: `<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>`,
    server: `<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></svg>`,
    cloud: `<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
  };

  /* ------------------------------------------------------------------------
     Theme Toggle (Light / Dark) — Genie Lamp WebGL2 / Canvas Transition
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const DARK_BG = "#121513";
  let swapping = false;

  function applyTheme(theme) {
    root.dataset.theme = theme;
    try {
      localStorage.setItem("sv-portfolio-theme", theme);
    } catch (_) {
      /* ignore storage restrictions */
    }
    const isDark = theme === "dark";
    const warmThemeAssets = () => {
    getStylesCss();
    getFontsCss();
    document.querySelectorAll("img[src]").forEach((img) => {
      const src = img.getAttribute("src");
      if (src) asDataUrl(src);
    });
  };
  setTimeout(warmThemeAssets, 600);

  if (themeBtn) {
      themeBtn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      themeBtn.setAttribute("aria-pressed", String(isDark));
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? DARK_BG : "#157347");
    }
  }

  let initialTheme = "light";
  try {
    const saved = localStorage.getItem("sv-portfolio-theme");
    if (saved === "dark" || saved === "light") initialTheme = saved;
  } catch (_) {
    /* ignore */
  }
  applyTheme(initialTheme);

  const assetCache = new Map();
  const asDataUrl = (url) => {
    if (!url) return Promise.resolve("");
    if (url.startsWith("data:")) return Promise.resolve(url);
    if (!assetCache.has(url)) {
      assetCache.set(
        url,
        fetch(url)
          .then((r) => {
            if (!r.ok) throw new Error("fetch failed");
            return r.blob();
          })
          .then(
            (blob) =>
              new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
              })
          )
          .catch(() => {
            assetCache.delete(url);
            return "";
          })
      );
    }
    return assetCache.get(url);
  };

  const LOCAL_FONTS = [
    ["Space Grotesk", "400 700", "./assets/fonts/space-grotesk.woff2"],
    ["DM Sans", "400 700", "./assets/fonts/dm-sans.woff2"],
    ["DM Mono", "400", "./assets/fonts/dm-mono-400.woff2"],
    ["DM Mono", "500", "./assets/fonts/dm-mono-500.woff2"],
  ];

  let fontsCssPromise = null;
  const getFontsCss = () => {
    if (!fontsCssPromise) {
      fontsCssPromise = Promise.all(
        LOCAL_FONTS.map(async ([fam, weight, url]) => {
          const dataUrl = await asDataUrl(url);
          if (!dataUrl) return "";
          return `@font-face{font-family:"${fam}";font-style:normal;font-weight:${weight};src:url(${dataUrl}) format("woff2");}`;
        })
      )
        .then((rules) => rules.join("\n"))
        .catch(() => {
          fontsCssPromise = null;
          return "";
        });
    }
    return fontsCssPromise;
  };

  let stylesCssPromise = null;
  const getStylesCss = () => {
    if (!stylesCssPromise) {
      stylesCssPromise = fetch("./assets/css/styles.css")
        .then((r) => {
          if (!r.ok) throw new Error("css fetch failed");
          return r.text();
        })
        .catch(() => {
          stylesCssPromise = null;
          let text = "";
          for (const sheet of document.styleSheets) {
            try {
              for (const rule of sheet.cssRules) text += rule.cssText + "\n";
            } catch (_) {
              /* ignore cross-origin stylesheets */
            }
          }
          return text;
        });
    }
    return stylesCssPromise;
  };

  const darkPicture = async (W, H, dpr) => {
    const iw = window.innerWidth || W;
    const NS = "http://www.w3.org/1999/xhtml";
    const htmlEl = document.createElementNS(NS, "html");
    htmlEl.setAttribute("lang", "en");
    htmlEl.setAttribute("data-theme", "dark");

    const body = document.createElementNS(NS, "body");
    body.style.cssText = `position:relative;width:${W}px;height:${H}px;margin:0;overflow:hidden;background:${DARK_BG};color:#f0f2ed;`;

    const wait = [];
    const put = (el, fixed) => {
      if (!el) return;
      const b = el.getBoundingClientRect();
      if (b.bottom < -40 || b.top > H + 40 || !b.width || getComputedStyle(el).display === "none") return;

      const clone = el.cloneNode(true);
      const srcMedia = [...el.querySelectorAll("img,canvas")];
      const dstMedia = [...clone.querySelectorAll("img,canvas")];

      srcMedia.forEach((s, i) => {
        const d = dstMedia[i];
        const r = s.getBoundingClientRect();
        if (s.tagName === "IMG") {
          d.removeAttribute("loading");
          d.removeAttribute("srcset");
          const src = s.getAttribute("src");
          d.removeAttribute("src");
          if (r.bottom > -40 && r.top < H + 40 && src) {
            wait.push(
              asDataUrl(src).then((dataUrl) => {
                if (dataUrl) d.src = dataUrl;
              })
            );
          }
        } else if (s.tagName === "CANVAS") {
          const img = document.createElementNS(NS, "img");
          img.style.cssText = "width:100%;height:100%;display:block;object-fit:cover;";
          try {
            if (r.bottom > -40 && r.top < H + 40) img.src = s.toDataURL("image/png");
          } catch (_) {
            /* ignore tainted canvas */
          }
          d.replaceWith(img);
        }
      });

      const fe = el.firstElementChild;
      if (
        !fixed &&
        fe &&
        parseFloat(getComputedStyle(el).paddingTop) === 0 &&
        Math.abs(fe.getBoundingClientRect().top - b.top) < 1
      ) {
        clone.firstElementChild.style.marginTop = "0";
      }

      clone.style.position = "absolute";
      if (!fixed) {
        clone.style.left = b.left + "px";
        clone.style.top = b.top + "px";
        clone.style.width = b.width + "px";
        clone.style.height = b.height + "px";
        clone.style.minHeight = "0";
      } else {
        const clonedBtn = clone.querySelector("#theme-toggle");
        if (clonedBtn) clonedBtn.style.visibility = "hidden";
      }
      body.appendChild(clone);
    };

    document.querySelectorAll("main > *, footer.footer").forEach((el) => put(el, false));
    put(document.querySelector("header.nav"), true);
    const modal = document.getElementById("project-modal");
    if (modal && modal.classList.contains("open")) put(modal, true);

    const styleEl = document.createElementNS(NS, "style");
    const [fontsCss, rawCss] = await Promise.all([getFontsCss(), getStylesCss()]);
    const cssText = rawCss
      .replace(/@font-face\s*\{[^}]*\}/g, "")
      .replace(/:root\[data-theme="dark"\]/g, 'html[data-theme="dark"]')
      .replace(/:root/g, "html");
    styleEl.textContent =
      fontsCss + "\n" + cssText + "\n*{transition:none!important;animation:none!important;}";

    await Promise.all(wait);
    htmlEl.appendChild(styleEl);
    htmlEl.appendChild(body);

    const xml = `<svg xmlns="http://www.w3.org/2000/svg" width="${iw}" height="${H}" viewBox="0 0 ${iw} ${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${new XMLSerializer().serializeToString(
      htmlEl
    )}</foreignObject></svg>`;

    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
    await img.decode();

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = DARK_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, W, H, 0, 0, canvas.width, canvas.height);
    return canvas;
  };

  const clamp01 = (t) => Math.min(1, Math.max(0, t));
  const mix = (a, b, t) => a + (b - a) * t;
  const soft = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const genieShape = (W, H, bx, by, q) => {
    const bend = clamp01(q / 0.62);
    const pull = clamp01((q - 0.2) / 0.8);
    const s = pull * pull * (3 - 2 * pull) * mix(0.55, 1, pull);
    const top = mix(0, by, easeInOutCubic(clamp01(bend * 1.25)));
    const bot = mix(H, by, s);
    const neck = mix(9, 3, s);
    const le = mix(0, bx - neck, Math.pow(s, 1.15));
    const re = mix(W, bx + neck, Math.pow(s, 0.72));
    const at = (y) => {
      const v = clamp01((y - by) / Math.max(1, bot - by));
      const k = soft(v) * 0.8 + v * v * 0.2;
      const b = easeInOutCubic(clamp01(bend * 1.55 - v * 0.55));
      return [mix(le, mix(bx - neck, le, k), b), mix(re, mix(bx + neck, re, k), b)];
    };
    return {
      top,
      bot,
      at,
      shade: 0.45 * Math.min(1, bend * 3),
      seen: Math.min(H, (bot - top) / mix(1, 0.5, s)),
    };
  };

  let glKit = null;
  const makeGL = () => {
    const c = document.createElement("canvas");
    const g = c.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!g) return null;

    const compile = (type, src) => {
      const sh = g.createShader(type);
      g.shaderSource(sh, src);
      g.compileShader(sh);
      return sh;
    };

    const p = g.createProgram();
    g.attachShader(
      p,
      compile(
        g.VERTEX_SHADER,
        `#version 300 es
in vec4 a;in float d;uniform vec2 size;out vec2 e;out float v;out float below;
void main(){e=a.zw;v=clamp(d,0.,1.);below=d;gl_Position=vec4(a.x/size.x*2.-1.,1.-a.y/size.y*2.,0.,1.);}`
      )
    );
    g.attachShader(
      p,
      compile(
        g.FRAGMENT_SHADER,
        `#version 300 es
precision highp float;in vec2 e;in float v;in float below;uniform vec2 size,cut;uniform float dpr,shade,len;uniform sampler2D pic;out vec4 o;
void main(){float x=gl_FragCoord.x/dpr,w=max(e.y-e.x,.5);
float side=min(x-e.x,e.y-x),end=(1.-below)*len,ins=clamp(side*dpr+.5,0.,1.)*clamp(end*dpr+.5,0.,1.);
vec2 far=max(vec2(-side,-end),0.);float k=1.-clamp(length(far)/34.,0.,1.),dark=shade*.62*k*k*(1.-ins);
vec3 col=texture(pic,vec2(clamp((x-e.x)/w,0.,1.),cut.x+v*cut.y)).rgb;
o=vec4(col*ins,ins+dark);}`
      )
    );
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    g.useProgram(p);

    const N = 96;
    const data = new Float32Array((N + 4) * 2 * 5);
    const buf = g.createBuffer();
    const U = (n) => g.getUniformLocation(p, n);
    const u = { size: U("size"), cut: U("cut"), dpr: U("dpr"), shade: U("shade"), len: U("len") };

    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW);
    const A = g.getAttribLocation(p, "a");
    const D = g.getAttribLocation(p, "d");
    g.enableVertexAttribArray(A);
    g.vertexAttribPointer(A, 4, g.FLOAT, false, 20, 0);
    g.enableVertexAttribArray(D);
    g.vertexAttribPointer(D, 1, g.FLOAT, false, 20, 16);

    const tex = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, tex);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    c.addEventListener("webglcontextlost", () => {
      glKit = null;
    });

    return {
      c,
      load(pic) {
        g.bindTexture(g.TEXTURE_2D, tex);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, pic);
        if (g.getError()) throw new Error("texImage2D failed");
        g.generateMipmap(g.TEXTURE_2D);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
      },
      draw(W, H, dpr, bx, by, q) {
        const { top, bot, at, shade, seen } = genieShape(W, H, bx, by, q);
        const len = bot - top;
        const pad = 34;
        g.viewport(0, 0, c.width, c.height);
        g.clearColor(0, 0, 0, 0);
        g.clear(g.COLOR_BUFFER_BIT);
        if (len < 1) return;

        let n = 0;
        const put = (y, d) => {
          const [l, r] = at(Math.min(y, bot));
          for (const x of [l - pad, r + pad]) {
            data[n++] = x;
            data[n++] = y;
            data[n++] = l;
            data[n++] = r;
            data[n++] = d;
          }
        };
        for (let i = 0; i <= N; i++) put(mix(top, bot, i / N), i / N);
        put(bot + pad, 1 + pad / len);

        g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, n));
        g.uniform2f(u.size, W, H);
        g.uniform2f(u.cut, (H - seen) / H, seen / H);
        g.uniform1f(u.dpr, dpr);
        g.uniform1f(u.shade, shade);
        g.uniform1f(u.len, len);
        g.drawArrays(g.TRIANGLE_STRIP, 0, n / 5);
      },
    };
  };

  const getKit = () => {
    if (glKit === null) {
      try {
        glKit = makeGL() || false;
      } catch (_) {
        glKit = false;
      }
    }
    return glKit;
  };

  const genieFrame2D = (ctx, pic, W, H, dpr, bx, by, q) => {
    const { top, bot, at, seen } = genieShape(W, H, bx, by, q);
    const from = H - seen;
    const step = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W * dpr, H * dpr);
    if (bot - top < 1) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let y = top; y < bot; y += step) {
      const v = (y - top) / (bot - top);
      const h = Math.min(step, bot - y);
      const [l, r] = at(y + h / 2);
      const sy = (from + v * seen) * dpr;
      const sh = Math.max(0.5, (h / (bot - top)) * seen * dpr);
      ctx.drawImage(pic, 0, Math.min(sy, pic.height - sh), pic.width, sh, l, y, r - l, h + 0.6);
    }
  };

  let shot = null;
  const shoot = () => {
    const W = root.clientWidth;
    const H = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const key = [W, H, window.scrollX, window.scrollY].join();
    if (!shot || shot.key !== key || performance.now() - shot.t > 4000) {
      shot = { key, W, H, dpr, t: performance.now(), pic: darkPicture(W, H, dpr).catch(() => null) };
    }
    return shot;
  };

  const warmThemeAssets = () => {
    getStylesCss();
    getFontsCss();
    document.querySelectorAll("img[src]").forEach((img) => {
      const src = img.getAttribute("src");
      if (src) asDataUrl(src);
    });
  };
  setTimeout(warmThemeAssets, 600);

  if (themeBtn) {
    themeBtn.addEventListener("pointerdown", () => {
      if (!swapping && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        getKit();
        shoot();
      }
    });

    themeBtn.addEventListener("click", async () => {
      if (swapping) return;
      swapping = true;

      const toLight = root.dataset.theme === "dark";
      const nextTheme = toLight ? "light" : "dark";
      const done = () => {
        root.classList.remove("swap");
        swapping = false;
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        root.classList.add("swap");
        applyTheme(nextTheme);
        setTimeout(done, 60);
        return;
      }

      const b = themeBtn.getBoundingClientRect();
      const bx = b.left + themeBtn.offsetWidth / 2;
      const by = b.top + themeBtn.offsetHeight / 2;
      themeBtn.classList.add("on");
      const { W, H, dpr, pic: job } = shoot();

      const pic = await Promise.race([job, new Promise((r) => setTimeout(r, 2500, null))]);
      root.classList.add("swap");

      const end = () => {
        themeBtn.classList.remove("on");
        requestAnimationFrame(() => requestAnimationFrame(done));
      };

      if (!pic) {
        root.classList.add("fade");
        applyTheme(nextTheme);
        setTimeout(() => {
          root.classList.remove("fade");
          end();
        }, 600);
        return;
      }

      let canvas;
      let draw;
      const size = () => {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      };

      try {
        const k = getKit();
        if (!k) throw new Error("no webgl2");
        canvas = k.c;
        size();
        k.load(pic);
        draw = (q) => k.draw(W, H, dpr, bx, by, q);
      } catch (_) {
        glKit = false;
        canvas = document.createElement("canvas");
        size();
        const ctx = canvas.getContext("2d");
        draw = (q) => genieFrame2D(ctx, pic, W, H, dpr, bx, by, q);
      }

      canvas.id = "genie";
      canvas.style.opacity = "1";
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";

      const lamp = document.createElement("button");
      lamp.type = "button";
      lamp.className = "icon-btn theme-lamp";
      lamp.setAttribute("aria-hidden", "true");
      lamp.tabIndex = -1;
      lamp.dataset.lampTheme = toLight ? "dark" : "light";
      lamp.style.left = b.left + "px";
      lamp.style.top = b.top + "px";
      lamp.style.width = b.width + "px";
      lamp.style.height = b.height + "px";
      lamp.innerHTML = themeBtn.innerHTML
        .replace('id="theme-icon-moon"', 'class="lamp-moon"')
        .replace('id="theme-icon-sun"', 'class="lamp-sun"');

      const T = toLight ? 900 : 950;
      draw(toLight ? 0 : 1);
      themeBtn.style.visibility = "hidden";
      document.body.appendChild(canvas);
      document.body.appendChild(lamp);
      lamp.getBoundingClientRect();
      lamp.dataset.lampTheme = nextTheme;
      lamp.classList.add("on");
      if (toLight) applyTheme("light");

      let past = 0;
      let last = 0;
      let wait = 1;
      const run = (t) => {
        if (wait-- > 0) {
          last = t;
          draw(toLight ? 0 : 1);
          requestAnimationFrame(run);
          return;
        }
        past += Math.min(34, t - last);
        last = t;
        const k = clamp01(past / T);
        draw(toLight ? k : 1 - k);
        if (k < 1) {
          requestAnimationFrame(run);
          return;
        }
        if (!toLight) {
          draw(0);
          applyTheme("dark");
        }
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            canvas.remove();
            themeBtn.style.visibility = "";
            lamp.remove();
            end();
          })
        );
      };
      requestAnimationFrame(run);
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("primary-nav");
  const menuIconOpen = document.getElementById("menu-icon-open");
  const menuIconClose = document.getElementById("menu-icon-close");

  function setMenuOpen(isOpen) {
    if (!navLinks || !menuBtn) return;
    navLinks.classList.toggle("open", isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    if (menuIconOpen && menuIconClose) {
      menuIconOpen.style.display = isOpen ? "none" : "block";
      menuIconClose.style.display = isOpen ? "block" : "none";
    }
  }

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      setMenuOpen(!navLinks.classList.contains("open"));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });
  }

  /* ------------------------------------------------------------------------
     Projects Rendering & Category Filtering
     ------------------------------------------------------------------------ */
  const projectsGrid = document.getElementById("projects-grid");
  const filterBtns = document.querySelectorAll(".filter-btn");
  let activeFilter = "All";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function observeProjectCards() {
    const cards = document.querySelectorAll(".project");
    if (!("IntersectionObserver" in window)) {
      cards.forEach((c) => c.classList.add("in-view"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    cards.forEach((card) => observer.observe(card));
  }

  function renderProjects(category) {
    if (!projectsGrid) return;
    const filtered =
      category === "All"
        ? data.projects
        : data.projects.filter((p) => p.category === category);

    if (filtered.length === 0) {
      projectsGrid.innerHTML = `
        <article class="project featured in-view">
          <div class="project-visual">
            <span class="project-visual-num">FUTURE SLOT / ${escapeHtml(category)}</span>
            <div class="project-visual-title">
              <span>CLOUD &amp;</span>
              <span class="indent"><em>LINUX</em></span>
            </div>
            <div class="mini-dashboard">
              <div class="mini-dashboard-row"><span>STATUS</span><span>READY TO ADD</span></div>
              <div class="mini-dashboard-row"><span>FILE</span><span>ASSETS/JS/DATA.JS</span></div>
            </div>
          </div>
          <div class="project-info">
            <div>
              <div class="project-kicker">EXTENSIBLE PROJECT SLOT</div>
              <h3>Upcoming ${escapeHtml(category)} Projects</h3>
              <p>Currently pursuing a Skill Diploma in Cloud Computing alongside hands-on Linux and networking practice. New infrastructure and cloud lab projects can be added directly in <code>assets/js/data.js</code>.</p>
            </div>
            <div class="tag-row">
              <span>LINUX ADMINISTRATION</span>
              <span>CLOUD INFRASTRUCTURE</span>
              <span>NETWORKING</span>
            </div>
          </div>
        </article>`;
      return;
    }

    projectsGrid.innerHTML = filtered
      .map((project, idx) => {
        const isFeatured = Boolean(project.featured) && category === "All";
        const tagsHtml = project.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join("");

        const visualContent = isFeatured
          ? `
            <span class="project-visual-num">${escapeHtml(project.num)}</span>
            <div class="project-visual-title">
              <span>${escapeHtml(project.visualLines ? project.visualLines[0] : project.title)}</span>
              <span class="indent"><em>${escapeHtml(project.visualLines ? project.visualLines[1] : "")}</em></span>
            </div>
            <div class="mini-dashboard">
              ${(project.dashboardRows || [])
                .map(
                  (row) =>
                    `<div class="mini-dashboard-row"><span>${escapeHtml(row.label)}</span><span>${escapeHtml(row.value)}</span></div>`
                )
                .join("")}
            </div>`
          : `
            <span class="project-visual-num">${escapeHtml(project.num)}</span>
            <div class="project-glyph-wrap">
              <div class="project-glyph">${ICONS[project.icon] || ICONS.terminal}</div>
            </div>`;

        const repoLinkHtml = project.githubUrl
          ? `<a class="text-link" href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>`
          : `<a class="text-link" href="${escapeHtml(data.profile.github)}" target="_blank" rel="noopener noreferrer">GitHub Profile ↗</a>`;

        return `
          <article class="project ${isFeatured ? "featured" : ""}" style="transition-delay: ${Math.min(idx * 45, 180)}ms;">
            <div class="project-visual">${visualContent}</div>
            <div class="project-info">
              <div>
                <div class="project-kicker">${escapeHtml(project.kicker)}</div>
                <h3>${escapeHtml(project.title)}</h3>
                <p>${escapeHtml(project.shortDesc)}</p>
              </div>
              <div class="tag-row">${tagsHtml}</div>
              <div class="project-links">
                <button type="button" class="project-action-btn" data-project-id="${escapeHtml(project.id)}">
                  Project Details ↗
                </button>
                ${repoLinkHtml}
              </div>
            </div>
          </article>`;
      })
      .join("");

    observeProjectCards();

    projectsGrid.querySelectorAll("[data-project-id]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectModal(btn.getAttribute("data-project-id")));
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-filter") || "All";
      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle("active", isCurrent);
        b.setAttribute("aria-pressed", String(isCurrent));
      });
      renderProjects(activeFilter);
    });
  });

  renderProjects(activeFilter);

  /* ------------------------------------------------------------------------
     Project Detail Modal
     ------------------------------------------------------------------------ */
  const modal = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalKicker = document.getElementById("modal-kicker");
  const modalTitle = document.getElementById("modal-title");
  const modalScreenshot = document.getElementById("modal-screenshot");
  const modalDesc = document.getElementById("modal-desc");
  const modalBullets = document.getElementById("modal-bullets");
  const modalTags = document.getElementById("modal-tags");
  const modalActions = document.getElementById("modal-actions");
  let lastFocusedEl = null;

  function openProjectModal(projectId) {
    const project = data.projects.find((p) => p.id === projectId);
    if (!project || !modal) return;
    lastFocusedEl = document.activeElement;

    modalKicker.textContent = project.kicker;
    modalTitle.textContent = project.title;
    modalDesc.textContent = project.shortDesc;
    modalBullets.innerHTML = project.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
    modalTags.innerHTML = project.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join("");

    if (project.screenshot) {
      modalScreenshot.innerHTML = `<img src="${escapeHtml(project.screenshot)}" alt="${escapeHtml(project.title)} screenshot">`;
    } else {
      modalScreenshot.innerHTML = `
        <span class="mono" style="color: var(--red); margin-bottom: 6px;">SCREENSHOT SLOT READY</span>
        <span style="color: var(--muted); font-size: 0.9rem;">Add an image path to <code>screenshot</code> for <strong>${escapeHtml(project.title)}</strong> in <code>assets/js/data.js</code> to display a preview here.</span>`;
    }

    const repoButton = project.githubUrl
      ? `<a class="btn-accent" href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer">Open GitHub Repository ↗</a>`
      : `<a class="btn-outline" href="${escapeHtml(data.profile.github)}" target="_blank" rel="noopener noreferrer">GitHub Profile (Repo Link Slot Ready) ↗</a>`;

    modalActions.innerHTML = `${repoButton}`;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeProjectModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProjectModal();
      setMenuOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     Certifications Rendering
     ------------------------------------------------------------------------ */
  const certsGrid = document.getElementById("certs-grid");
  if (certsGrid) {
    certsGrid.innerHTML = data.certifications
      .map((cert) => {
        const footerHtml = cert.credentialUrl
          ? `<div class="cert-footer">
              <span class="cert-slot-label">${cert.imageUrl ? "Certificate Attached" : "Verified"}</span>
              <a class="text-link" href="${escapeHtml(cert.credentialUrl)}" target="_blank" rel="noopener noreferrer">View Credential ↗</a>
            </div>`
          : "";

        return `
          <article class="cert-card">
            <div>
              <div class="cert-top">
                <span class="cert-idx">${escapeHtml(cert.num)}</span>
                <span class="cert-date">${escapeHtml(cert.date)}</span>
              </div>
              <h3>${escapeHtml(cert.title)}</h3>
              <p class="cert-issuer">${escapeHtml(cert.issuer)}</p>
            </div>
            ${footerHtml}
          </article>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Active Nav Link Highlight & Sticky Header State on Scroll
     ------------------------------------------------------------------------ */
  const headerNav = document.querySelector(".nav");
  if (headerNav) {
    const syncNavScroll = () => {
      headerNav.classList.toggle("scrolled", window.scrollY > 24);
    };
    syncNavScroll();
    window.addEventListener("scroll", syncNavScroll, { passive: true });
  }

  const navAnchors = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navAnchors.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }
})();
