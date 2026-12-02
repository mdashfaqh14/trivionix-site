/**
 * Site-wide animated background: the Unicorn Studio scene from
 * https://www.aura.build/component/C57A1CA, fixed behind every section.
 *
 * Why an iframe: the Unicorn project has Desktop / Tablet / Mobile breakpoints chosen from the
 * *window* width. Its Desktop version (≥992px) is almost black: the light beam only exists in
 * the Tablet/Mobile versions. So on wide screens we render the scene inside an iframe that
 * is narrower than 992px (which selects the Tablet version) and scale it up to cover the screen.
 * The iframe also never scrolls, so the scene's scroll-away effect can't fade it out.
 *
 * A CSS fallback with the same look shows until the scene has really drawn, and stays if the
 * SDK can't load (offline, blocked CDN, slow network) or WebGL is unavailable.
 */
import './background.css';
import { el, $ } from '../../shared/dom';
import type { BackgroundConfig } from '../../config/types';

const SDK_URL = 'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v1.4.33/dist/unicornStudio.umd.js';
const READY_TIMEOUT_MS = 15000;

const hasWebGL = (): boolean => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

const frameDoc = (projectId: string, bg: string): string => `<!doctype html>
<html><head><meta charset="utf-8">
<style>html,body{margin:0;height:100%;overflow:hidden;background:${bg}}#s{position:fixed;inset:0}</style>
</head><body>
<div id="s" data-us-project="${projectId}"></div>
<script src="${SDK_URL}" onload="UnicornStudio.init()" onerror="document.body.dataset.failed='1'"></script>
</body></html>`;

/** Size the iframe: real width on small screens, `renderWidth` scaled up on wide screens. */
function layout(frame: HTMLIFrameElement, cfg: BackgroundConfig): void {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = cfg.renderWidth > 0 && vw >= cfg.desktopBreakpoint ? Math.min(cfg.renderWidth, vw) : vw;
  const k = vw / w;
  frame.style.width = `${w}px`;
  frame.style.height = `${Math.ceil(vh / k)}px`;
  frame.style.transform = `scale(${k})`;
}

/** Resolve true once the scene inside the iframe has drawn a real canvas (false on failure/timeout). */
function whenDrawn(frame: HTMLIFrameElement, timeoutMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    const start = performance.now();
    const check = (): void => {
      const doc = frame.contentDocument;
      if (doc?.body?.dataset.failed) return resolve(false);
      const c = doc?.querySelector('canvas');
      if (c && c.width > 0 && c.height > 0) return resolve(true);
      if (performance.now() - start > timeoutMs) return resolve(false);
      setTimeout(check, 250);
    };
    check();
  });
}

/** Resolve once the window has a real size (a hidden/minimised window reports 0×0). */
function whenSized(): Promise<void> {
  return new Promise((resolve) => {
    const ok = (): boolean => window.innerWidth > 0 && window.innerHeight > 0;
    if (ok()) return resolve();
    const on = (): void => {
      if (!ok()) return;
      window.removeEventListener('resize', on);
      resolve();
    };
    window.addEventListener('resize', on);
  });
}

async function startScene(root: HTMLElement, host: HTMLElement, cfg: BackgroundConfig, bg: string): Promise<void> {
  if (!hasWebGL()) {
    console.warn('[background] WebGL unavailable – showing the CSS fallback.');
    return;
  }
  await whenSized();

  const frame = document.createElement('iframe');
  frame.className = 'site-bg__frame';
  frame.title = 'Animated background';
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  frame.srcdoc = frameDoc(cfg.unicornProjectId, bg);
  layout(frame, cfg);
  host.appendChild(frame);

  let raf = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => layout(frame, cfg));
  });

  if (await whenDrawn(frame, READY_TIMEOUT_MS)) root.classList.add('is-ready');
  else console.warn('[background] Unicorn Studio scene did not load – keeping the CSS fallback.');
}

/** Background: settings come from `background` in site.config.ts. */
export function createBackground(cfg: BackgroundConfig, pageBg: string): HTMLElement {
  const root = el(`
    <div class="site-bg" aria-hidden="true">
      <div class="site-bg__fallback"><span class="beam"></span><span class="floor"></span></div>
      <div class="site-bg__scene"></div>
      <div class="site-bg__shade"></div>
    </div>`);
  if (!cfg.enabled || !cfg.unicornProjectId) {
    root.classList.add('is-off'); // plain background colour only
    return root;
  }
  // start once main.ts has put the element in the DOM
  queueMicrotask(() => void startScene(root, $(root, '.site-bg__scene'), cfg, pageBg));
  return root;
}
