// Sonda WebGL (solo builds de prueba): mide el tiempo dentro de llamadas WebGL
// costosas (compilar/enlazar shaders, subir texturas, sincronizar con la GPU) y, cuando un
// fotograma tarda más de 40 ms, imprime en qué se fue: "GLPROBE frame=..ms link=..".
(function () {
  // Todo lo que se imprime queda también en window.__glp (para leerlo por JavaScript).
  window.__glp = [];
  const clog = console.log;
  console.log = function () {
    const s = Array.prototype.join.call(arguments, " ");
    if (s.startsWith("GLPROBE") || s.startsWith("HITCH") || s.startsWith("[PERF]") || s.startsWith("[WEB-PERF]") || s.startsWith("DRAWLOG"))
      window.__glp.push((performance.now() / 1000).toFixed(1) + "s " + s);
    return clog.apply(console, arguments);
  };
  // Pestaña oculta o ventana tapada: Chrome limita el dibujo a 1 fps (no es un tirón del juego).
  document.addEventListener("visibilitychange", () =>
    window.__glp.push((performance.now() / 1000).toFixed(1) + "s VIS " + document.visibilityState));
  const P = WebGL2RenderingContext.prototype;
  const names = ["compileShader", "linkProgram", "getProgramParameter", "getShaderParameter",
    "getUniformLocation", "useProgram", "texImage2D", "texSubImage2D", "texImage3D", "compressedTexImage2D",
    "texStorage2D", "generateMipmap", "bufferData", "bufferSubData", "readPixels", "clientWaitSync",
    "getError", "drawElementsInstanced", "drawArraysInstanced", "drawElements", "drawArrays",
    "blitFramebuffer", "framebufferTexture2D", "checkFramebufferStatus", "getSyncParameter"];
  const acc = {}, cnt = {};
  let texs = [];
  const texId = new WeakMap(); let texN = 0;
  for (const n of names) {
    const f = P[n];
    if (!f) continue;
    P[n] = function () {
      const t = performance.now();
      const r = f.apply(this, arguments);
      const d = performance.now() - t;
      acc[n] = (acc[n] || 0) + d;
      cnt[n] = (cnt[n] || 0) + 1;
      if (n === "texImage2D" && arguments.length >= 6) texs.push(arguments[3] + "x" + arguments[4] + (arguments[8] == null ? "N" : "D") + "f" + arguments[2] + "#" + (function(gl){const o=gl.getParameter(gl.TEXTURE_BINDING_2D); if(!o) return 0; if(!texId.has(o)) texId.set(o, ++texN); return texId.get(o);})(this) + "(" + d.toFixed(0) + ")");
      else if (n === "texSubImage2D" && arguments.length >= 6) texs.push("sub" + arguments[4] + "x" + arguments[5]);
      return r;
    };
  }
  // Qué se compila: por cada programa enlazado, los uniforms propios del material (m_*) y los
  // #define de la variante. Se imprime con el fotograma lento.
  const srcOf = new WeakMap(), progSh = new WeakMap();
  let linked = [];
  const ss = P.shaderSource, as = P.attachShader, lp = P.linkProgram;
  P.shaderSource = function (sh, src) { srcOf.set(sh, src); return ss.apply(this, arguments); };
  P.attachShader = function (pr, sh) { const a = progSh.get(pr) || []; a.push(sh); progSh.set(pr, a); return as.apply(this, arguments); };
  P.linkProgram = function (pr) {
    let all = "";
    for (const sh of (progSh.get(pr) || [])) all += srcOf.get(sh) || "";
    const SKIP = ["m_albedo", "m_albedo_texture_size", "m_point_size", "m_roughness", "m_metallic_texture_channel", "m_specular", "m_metallic", "m_uv1_scale", "m_uv1_offset", "m_uv2_scale", "m_uv2_offset"];
    let ul = [...new Set((all.match(/\bm_\w+/g) || []))];
    const uni = (ul[0] === "m_albedo" ? ["STD"].concat(ul.filter(u => !SKIP.includes(u))) : ul.slice(0, 6)).join(",");
    const defs = [...new Set((all.match(/#define (USE_\w+|MODE_\w+|\w*INSTANC\w*|\w*SKELETON\w*|\w*LIGHT\w*|\w*SHADOW\w*|\w*PARTICLE\w*)/g) || []).map(d => d.slice(8)))].slice(0, 10).join("|");
    linked.push("[" + (uni || "std") + " {" + defs + "}]");
    // Todas las #define de la variante (para comparar qué especialización pide la batalla).
    let h = 0;
    for (let k = 0; k < all.length; k++) h = (h * 31 + all.charCodeAt(k)) | 0;
    (window.__glpd = window.__glpd || []).push({ t: performance.now() / 1000, u: uni.slice(0, 60), h: h,
      d: [...new Set((all.match(/#define \w+/g) || []).map(x => x.slice(8)))].join(" ") });
    return lp.apply(this, arguments);
  };
  let last = performance.now();
  function tick() {
    const now = performance.now();
    const frame = now - last;
    last = now;
    if (frame > 40) {
      const parts = Object.keys(acc).filter(k => acc[k] > 2).sort((a, b) => acc[b] - acc[a])
        .map(k => k + "=" + acc[k].toFixed(0) + "ms/" + cnt[k]);
      console.log("GLPROBE frame=" + frame.toFixed(0) + "ms  " + parts.join(" ") +
        "  links=" + (cnt.linkProgram || 0) + " shaders=" + (cnt.compileShader || 0) +
        (linked.length && linked.length <= 12 ? "  " + linked.join(" ") : "") + (texs.length ? "  TEX " + texs.slice(0, 24).join(" ") : ""));
    }
    linked = [];
    texs = [];
    for (const k in acc) { acc[k] = 0; cnt[k] = 0; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
