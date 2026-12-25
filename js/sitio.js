{
  const TIPOS = { fotorrealista: "Fotorrealista", artistica: "Artística", video: "Vídeo" };
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Escenas: la velocidad sube y baja con suavidad, y solo se dibuja mientras hay movimiento. */
  const escenas = new Set(); let previo = 0, pedido = 0;
  const arrancar = () => { if (!pedido) { previo = 0; pedido = requestAnimationFrame(cuadro); } };
  function cuadro(ahora) {
    const dt = previo ? Math.min((ahora - previo) / 1000, .05) : .016; previo = ahora; pedido = 0;
    let vivo = false;
    for (const e of escenas) {
      const meta = e.activa && e.visible ? 1 : 0;
      e.v += (meta - e.v) * Math.min(dt * 2.5, 1);
      if (!meta && e.v < .004) e.v = 0;
      if (!e.v && !meta) { e.alMover?.(0); continue; }
      vivo = true; e.t += dt * e.v; Lienzo?.(e.lienzo, e.modo, e.t); e.alMover?.(e.v);
    }
    if (vivo) pedido = requestAnimationFrame(cuadro);
  }
  const vista = new IntersectionObserver(xs => { for (const x of xs) { const e = x.target.escena; e.visible = x.isIntersecting; if (e.visible) { Lienzo?.(e.lienzo, e.modo, e.t); if (e.activa) arrancar(); } } }, { rootMargin: "150px" });
  const talla = new ResizeObserver(xs => { for (const x of xs) { const e = x.target.escena; if (e.visible) Lienzo?.(e.lienzo, e.modo, e.t); } });
  function escena(lienzo, modo, alMover) {
    const e = { lienzo, modo, alMover, t: 4 + modo * 3, v: 0, activa: false, visible: false };
    lienzo.escena = e; escenas.add(e); vista.observe(lienzo); talla.observe(lienzo); return e;
  }
  const activar = (e, si) => { e.activa = si; arrancar(); };

  /* Portada: el punto de la marca sube la escalera, los peldaños se pintan y la cuerda se mece. */
  const cabecera = document.querySelector(".portada"), mover = document.getElementById("mover");
  const punto = document.getElementById("punto"), cuerda = document.querySelector(".cuerda");
  const PELDANOS = 13, INICIO = 538, SUELO = 846, PASO = 84, ALTO = 44, RITMO = 1.1;
  const portada = escena(document.querySelector(".escena canvas"), 5, () => {
    const s = (portada.t - portada.t0) * RITMO % (PELDANOS + 1), i = Math.floor(s), f = s - i;
    const salto = Math.max(0, (f - .25) / .75);           // espera un poco en cada peldaño
    punto.setAttribute("cx", (INICIO + (i + salto) * PASO).toFixed(1));
    punto.setAttribute("cy", (SUELO - (i + salto) * ALTO - Math.sin(salto * Math.PI) * 46).toFixed(1));
    cuerda.style.transform = `rotate(${(Math.sin(portada.t * 1.3) * 2.2 * portada.v).toFixed(2)}deg)`;
  });
  portada.t0 = portada.t;
  const ponerPortada = si => {
    if (si) cabecera.classList.remove("sin-pintar");
    activar(portada, si); mover.textContent = si ? "Dejar quieto" : "Poner en movimiento";
  };
  mover.addEventListener("click", () => ponerPortada(!portada.activa));
  if (!calma) { cabecera.classList.add("sin-pintar"); setTimeout(() => ponerPortada(true), 700); }

  /* Galería */
  const galeria = document.querySelector(".galeria"), piezas = [];
  const el = (tag, props = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), props); n.append(...hijos); return n; };
  for (const o of OBRAS) {
    const seMueve = o.video || o.muestra !== undefined;
    const marco = el(seMueve ? "button" : "div", { className: "marco" });
    if (seMueve) {
      marco.type = "button"; marco.setAttribute("aria-pressed", "false"); marco.setAttribute("aria-label", `Reproducir ${o.titulo}. ${o.alt}`);
      const senal = el("span", { className: "senal", textContent: "Reproducir" });
      let poner;
      if (o.video) {
        const v = el("video", { src: o.video, poster: o.portada || "", loop: true, muted: true, playsInline: true, preload: "none" });
        marco.append(v); poner = si => si ? v.play().catch(() => {}) : v.pause();
      } else {
        const l = el("canvas"); marco.append(l); const e = escena(l, o.muestra); poner = si => activar(e, si);
      }
      let fijo = false;
      const animar = si => { poner(si); marco.classList.toggle("viva", si); };
      const estado = si => { animar(si); senal.textContent = si ? "Pausar" : "Reproducir"; };
      marco.addEventListener("click", () => { fijo = !fijo; marco.setAttribute("aria-pressed", fijo); estado(fijo); });
      if (!calma) {
        marco.addEventListener("pointerenter", ev => { if (ev.pointerType === "mouse" && !fijo) animar(true); });
        marco.addEventListener("pointerleave", ev => { if (ev.pointerType === "mouse" && !fijo) animar(false); });
      }
      marco.append(senal);
    } else marco.append(el("img", { src: o.imagen, alt: o.alt, loading: "lazy" }));
    const fig = el("figure", { className: "pieza" + (o.ancha ? " ancha" : "") }, marco,
      el("figcaption", {}, el("strong", { textContent: o.titulo }), el("span", { textContent: TIPOS[o.tipo] })));
    galeria.append(fig); piezas.push([fig, o.tipo]);
  }
  document.getElementById("aviso").hidden = !OBRAS.some(o => o.muestra !== undefined);

  const filtros = document.querySelector(".filtros");
  for (const [clave, texto] of [["", "Todo"], ...Object.entries(TIPOS)]) {
    const b = el("button", { type: "button", textContent: texto });
    b.setAttribute("aria-pressed", clave === "");
    b.addEventListener("click", () => {
      for (const x of filtros.children) x.setAttribute("aria-pressed", x === b);
      for (const [fig, tipo] of piezas) fig.hidden = !!clave && tipo !== clave;
    });
    filtros.append(b);
  }
}
