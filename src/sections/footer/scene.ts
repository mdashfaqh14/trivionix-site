/**
 * WebGL2 footer scene: glowing ground rings, the tree image, a soft glow behind it,
 * the divider line (drawn behind the tree) and a bloom pass.
 */
import { VS_TRI, FS_SCENE, FS_DOWN, FS_UP, FS_COMP } from './shaders';
import { publicUrl } from '../../shared/assets';

/** Settings you can pass from site.config.ts (footer.treeImage / treeSize / bloom). */
export interface FooterSceneOptions {
  treeSrc: string;
  treeSize: number; // tree image width as a fraction of canvas width
  bloom: number;
}

const DEFAULTS = {
  maxWidth: 3840, // internal render width cap
  maxDPR: 2,
  ratio: 0.15, // ground-plane flattening (perspective)
  ringCount: 210,
  autoQuality: true,
};



/** Ring palette: [radius (× scene unit), [r,g,b], intensity] */
const STOPS: ReadonlyArray<[number, [number, number, number], number]> = [
  [0.035, [0, 0, 0], 0.0],
  [0.05, [235, 255, 248], 0.9],
  [0.09, [200, 255, 235], 0.85],
  [0.115, [120, 255, 205], 0.9],
  [0.15, [40, 235, 165], 0.95],
  [0.185, [10, 205, 135], 1.0],
  [0.225, [0, 175, 125], 1.0],
  [0.285, [0, 135, 115], 0.9],
  [0.3, [0, 40, 40], 0.28],
  [0.315, [175, 255, 238], 0.8],
  [0.35, [240, 255, 252], 1.0],
  [0.385, [205, 250, 246], 0.95],
  [0.42, [80, 220, 230], 0.95],
  [0.5, [30, 155, 220], 0.85],
  [0.62, [22, 95, 175], 0.58],
  [0.8, [26, 64, 130], 0.36],
  [1.1, [36, 62, 100], 0.22],
  [1.8, [36, 56, 82], 0.14],
];

interface Target {
  t: WebGLTexture;
  fb: WebGLFramebuffer;
  w: number;
  h: number;
}
interface Ripple {
  x: number;
  y: number;
  t0: number;
}
type Uniforms<K extends string> = Record<K, WebGLUniformLocation | null>;

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

export interface FooterSceneElements {
  footer: HTMLElement;
  canvas: HTMLCanvasElement;
  divider: HTMLElement;
  hint: HTMLElement;
}

export function mountFooterScene(
  { footer, canvas, divider, hint }: FooterSceneElements,
  opts: FooterSceneOptions,
): void {
  const CFG = { ...DEFAULTS, ...opts, treeSrc: publicUrl(opts.treeSrc) };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const showHint = (msg: string): void => {
    hint.hidden = false;
    hint.textContent = msg;
  };

  const ctx = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!ctx) {
    showHint('This footer needs WebGL2 (any current browser).');
    return;
  }
  const gl: WebGL2RenderingContext = ctx;

  /* ───────── programs ───────── */
  function makeProg(vs: string, fs: string): WebGLProgram {
    const mk = (type: number, src: string): WebGLShader => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error');
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link error');
    return p;
  }
  function locs<K extends string>(p: WebGLProgram, names: readonly K[]): Uniforms<K> {
    const o = {} as Uniforms<K>;
    names.forEach((n) => (o[n] = gl.getUniformLocation(p, n)));
    return o;
  }

  let pScene: WebGLProgram, pDown: WebGLProgram, pUp: WebGLProgram, pComp: WebGLProgram;
  try {
    pScene = makeProg(VS_TRI, FS_SCENE(STOPS.length));
    pDown = makeProg(VS_TRI, FS_DOWN);
    pUp = makeProg(VS_TRI, FS_UP);
    pComp = makeProg(VS_TRI, FS_COMP);
  } catch (err) {
    console.error(err);
    showHint('Shader compile error – see the browser console.');
    return;
  }

  const uS = locs(pScene, [
    'uRes', 'uC', 'uMouse', 'uTreeBase', 'uLine', 'uU', 'uRatio', 'uTreeSq', 'uTime', 'uRot', 'uReveal',
    'uGrow', 'uAct', 'uTreeOn', 'uRingN', 'uFigA', 'uPx', 'uRip', 'uStops', 'uInten', 'uTree',
  ] as const);
  const uD = locs(pDown, ['uT', 'uHP', 'uInv', 'uPre'] as const);
  const uUp = locs(pUp, ['uT', 'uHP', 'uInv', 'uW'] as const);
  const uC = locs(pComp, ['uScene', 'uBloom', 'uRes', 'uBI', 'uTime'] as const);

  /* static uniforms */
  const stopsArr = new Float32Array(STOPS.length * 4);
  const intArr = new Float32Array(STOPS.length);
  STOPS.forEach((s, i) => {
    stopsArr.set([s[0], s[1][0] / 255, s[1][1] / 255, s[1][2] / 255], i * 4);
    intArr[i] = s[2];
  });
  gl.useProgram(pScene);
  gl.uniform4fv(uS.uStops, stopsArr);
  gl.uniform1fv(uS.uInten, intArr);
  gl.uniform1f(uS.uRingN, CFG.ringCount);
  gl.uniform1i(uS.uTree, 0);

  const vao = gl.createVertexArray();
  const drawTri = (): void => {
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /* ───────── HDR render targets ───────── */
  const HDR = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const FMT = HDR ? { i: gl.RGBA16F, t: gl.HALF_FLOAT } : { i: gl.RGBA8, t: gl.UNSIGNED_BYTE };
  function mkTarget(w: number, h: number): Target {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, FMT.i, w, h, 0, gl.RGBA, FMT.t, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, fb, w, h };
  }
  const LV = 5;
  let scene: Target | null = null;
  let bl: Target[] = [];
  function allocTargets(w: number, h: number): void {
    [scene, ...bl].forEach((x) => {
      if (x) {
        gl.deleteTexture(x.t);
        gl.deleteFramebuffer(x.fb);
      }
    });
    scene = mkTarget(w, h);
    bl = [];
    for (let i = 0; i < LV; i++) bl.push(mkTarget(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /* ───────── tree texture ───────── */
  const treeTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, treeTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let T = 0;
  let started = false;
  let treeReady = false;
  let readyAt = 0;
  const img = new Image();
  img.onload = (): void => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, treeTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); // transparent areas -> black
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    treeReady = true;
    readyAt = started ? T : 0;
  };
  img.onerror = (): void => showHint(`Tree image not found: ${CFG.treeSrc} (check footer.treeImage in site.config.ts).`);
  img.src = CFG.treeSrc;

  /* ───────── sizing ───────── */
  let W = 0, H = 0, cssW = 0, scale = 1, quality = 1;
  function resize(): void {
    const r = canvas.getBoundingClientRect();
    cssW = r.width;
    if (!r.width || !r.height) return;
    let s = Math.min(devicePixelRatio || 1, CFG.maxDPR) * quality;
    if (r.width * s > CFG.maxWidth) s = CFG.maxWidth / r.width;
    scale = s;
    W = Math.round(r.width * s);
    H = Math.round(r.height * s);
    canvas.width = W;
    canvas.height = H;
    allocTargets(W, H);
  }

  /* ───────── pointer ───────── */
  const m = { x: 0, y: 0, tx: 0, ty: 0, act: 0, tact: 0, nx: 0, ny: 0, tnx: 0, tny: 0, energy: 0 };
  const rips: (Ripple | null)[] = [null, null, null, null];
  let ripIdx = 0;
  const ripArr = new Float32Array(16);

  function setPointer(e: PointerEvent): void {
    const r = canvas.getBoundingClientRect();
    const k = W / r.width;
    m.tx = (e.clientX - r.left) * k;
    m.ty = (e.clientY - r.top) * k;
    const fr = footer.getBoundingClientRect();
    m.tnx = clamp(((e.clientX - fr.left) / fr.width) * 2 - 1, -1, 1);
    m.tny = clamp(((e.clientY - fr.top) / fr.height) * 2 - 1, -1, 1);
    footer.style.setProperty('--mx', `${e.clientX - fr.left}px`);
    footer.style.setProperty('--my', `${e.clientY - fr.top}px`);
    m.tact = 1;
  }
  footer.addEventListener('pointermove', (e) => {
    const first = m.act < 0.01;
    setPointer(e);
    if (first) {
      m.x = m.tx;
      m.y = m.ty;
    }
    m.energy = Math.min(2, m.energy + Math.hypot(e.movementX || 0, e.movementY || 0) * 0.008);
    footer.classList.add('is-hover');
  });
  footer.addEventListener('pointerleave', () => {
    m.tact = 0;
    m.tnx = 0;
    m.tny = 0;
    footer.classList.remove('is-hover');
  });
  footer.addEventListener('pointerdown', (e) => {
    setPointer(e);
    m.x = m.tx;
    m.y = m.ty;
    rips[ripIdx++ & 3] = { x: m.x, y: m.y, t0: T };
    m.energy = Math.min(2.5, m.energy + 1.2);
  });

  /* ───────── main loop ───────── */
  let last = performance.now(), raf = 0, ema = 16, fc = 0, rotT = 0;
  const bindT = (unit: number, t: WebGLTexture | null): void => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
  };

  function frame(now: number): void {
    raf = requestAnimationFrame(frame);
    if (!W || !scene) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    T += dt;

    if (CFG.autoQuality) {
      ema = ema * 0.95 + dt * 1000 * 0.05;
      if (++fc % 120 === 0 && ema > 21 && quality > 0.5) {
        quality *= 0.82;
        resize();
      }
    }

    const ks = 1 - Math.exp(-dt * 10);
    m.x += (m.tx - m.x) * ks;
    m.y += (m.ty - m.y) * ks;
    m.act += (m.tact - m.act) * (1 - Math.exp(-dt * 6));
    const kp = 1 - Math.exp(-dt * 3);
    m.nx += (m.tnx - m.nx) * kp;
    m.ny += (m.tny - m.ny) * kp;
    m.energy *= Math.exp(-dt * 1.4);
    rotT += dt * (reduceMotion ? 0.2 : 1) * (1 + m.energy * 1.5);

    /* intro timeline */
    const e = clamp((T - 0.2) / 2.8, 0, 1);
    const reveal = (1 - Math.pow(1 - e, 3)) * 1.75;
    const ge = treeReady ? clamp((T - Math.max(0.9, readyAt)) / 3.6, 0, 1) : 0;
    const grow = (1 - Math.pow(1 - ge, 2.2)) * 1.5;
    const figA = clamp((T - 2.4) / 1.5, 0, 1);

    /* layout (+ parallax) */
    const U = Math.min(W, H * 2.128);
    const cx = W / 2 + m.nx * 0.006 * U;
    const cy = H * 0.74 + m.ny * 0.004 * U;
    const ratio = CFG.ratio + m.ny * 0.012;
    const bx = cx + m.nx * 0.004 * U;
    const by = cy - 0.006 * U + m.ny * 0.002 * U;
    const narrow = clamp((900 - cssW) / 500, 0, 1);
    /* tree.webp: crown top at y≈0.06, roots anchor at 0.87 → 0.81 of the image height */
    const sq = Math.min(W * (CFG.treeSize + 0.3 * narrow), (by - 0.03 * H) / 0.81);

    for (let i = 0; i < 4; i++) {
      const r = rips[i];
      const a = r ? T - r.t0 : 9;
      if (r && a < 2.4) ripArr.set([r.x, r.y, a, 1], i * 4);
      else ripArr.set([0, 0, 9, 0], i * 4);
    }

    /* pass 1 – scene → HDR target */
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fb);
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    gl.useProgram(pScene);
    bindT(0, treeTex);
    gl.uniform2f(uS.uRes, W, H);
    gl.uniform2f(uS.uC, cx, cy);
    gl.uniform2f(uS.uMouse, m.x, m.y);
    gl.uniform2f(uS.uTreeBase, bx, by);
    gl.uniform1f(uS.uU, U);
    gl.uniform1f(uS.uRatio, ratio);
    gl.uniform1f(uS.uTreeSq, sq);
    gl.uniform1f(uS.uTime, T);
    gl.uniform1f(uS.uRot, rotT);
    gl.uniform1f(uS.uReveal, reveal);
    gl.uniform1f(uS.uGrow, grow);
    gl.uniform1f(uS.uAct, m.act);
    gl.uniform1f(uS.uTreeOn, treeReady ? 1 : 0);
    {
      const cr = canvas.getBoundingClientRect();
      const dr = divider.getBoundingClientRect();
      const k = W / cr.width;
      gl.uniform4f(uS.uLine, (dr.top - cr.top + 0.5) * k, (dr.left - cr.left) * k, (dr.right - cr.left) * k, 240 * k);
    }
    gl.uniform1f(uS.uFigA, figA);
    gl.uniform1f(uS.uPx, scale);
    gl.uniform4fv(uS.uRip, ripArr);
    drawTri();

    /* bloom – down-sample chain */
    gl.useProgram(pDown);
    gl.uniform1i(uD.uT, 0);
    let src: Target = scene;
    for (let i = 0; i < LV; i++) {
      const dst = bl[i];
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
      gl.viewport(0, 0, dst.w, dst.h);
      bindT(0, src.t);
      gl.uniform2f(uD.uHP, 0.5 / src.w, 0.5 / src.h);
      gl.uniform2f(uD.uInv, 1 / dst.w, 1 / dst.h);
      gl.uniform1f(uD.uPre, i === 0 ? 1 : 0);
      drawTri();
      src = dst;
    }
    /* bloom – additive up-sample */
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(pUp);
    gl.uniform1i(uUp.uT, 0);
    gl.uniform1f(uUp.uW, 0.85);
    for (let i = LV - 2; i >= 0; i--) {
      const s = bl[i + 1];
      const dst = bl[i];
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
      gl.viewport(0, 0, dst.w, dst.h);
      bindT(0, s.t);
      gl.uniform2f(uUp.uHP, 0.5 / s.w, 0.5 / s.h);
      gl.uniform2f(uUp.uInv, 1 / dst.w, 1 / dst.h);
      drawTri();
    }
    gl.disable(gl.BLEND);

    /* composite → screen */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(pComp);
    bindT(0, scene.t);
    bindT(1, bl[0].t);
    gl.uniform1i(uC.uScene, 0);
    gl.uniform1i(uC.uBloom, 1);
    gl.uniform2f(uC.uRes, W, H);
    gl.uniform1f(uC.uBI, CFG.bloom);
    gl.uniform1f(uC.uTime, T);
    drawTri();
    bindT(1, null);
    gl.activeTexture(gl.TEXTURE0);
  }

  /* ───────── boot: only render while the footer is on screen ───────── */
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(
    ([en]) => {
      if (en.isIntersecting) {
        if (!started) {
          started = true;
          T = 0;
          if (treeReady) readyAt = 0;
        }
        last = performance.now();
        if (!raf) raf = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    { threshold: 0.12 },
  ).observe(footer);
  resize();
}
