// When the dashboard is embedded in the AI BOS CRM, wear the CRM's current theme so it looks like part of it.
// The parent posts { type: 'aibos-theme', mode, page, sidebar, card, accent, text, border, font } (colours as "r g b").
// Only origins in FRAME_ANCESTORS are listened to. The chat pane keeps its WhatsApp bubbles and wallpaper.
const FONTS = {
  geist: 'Geist',
  inter: 'Inter',
  roboto: 'Roboto',
  poppins: 'Poppins',
  manrope: 'Manrope',
  plex: 'IBM Plex Sans',
};
const RGB = /^\d{1,3} \d{1,3} \d{1,3}$/;
const BLACK = '0 0 0';
const WHITE = '255 255 255';

/** Pure. Mixes two "r g b" colours: t = 0 → a, 1 → b. */
export const mix = (a, b, t) => {
  const bb = b.split(' ').map(Number);
  return a
    .split(' ')
    .map((v, i) => Math.round(Number(v) * (1 - t) + bb[i] * t))
    .join(' ');
};

/** Pure. CSS variables for a theme message, or null when it isn't a valid one. */
export function themeVars(t) {
  const colours = [t?.page, t?.sidebar, t?.card, t?.accent, t?.text, t?.border];
  if (!['light', 'dark'].includes(t?.mode) || !colours.every(c => RGB.test(c)))
    return null;
  const dark = t.mode === 'dark';
  const { page, sidebar, card, accent, text, border } = t;
  const steps = [0.03, 0.06, 0.1, 0.14, 0.2, 0.28, 0.4, 0.58];
  const vars = {
    '--background-color': sidebar,
    '--surface-1': page,
    '--surface-2': card,
    '--surface-active': mix(card, accent, 0.08),
    '--solid-1': card,
    '--solid-2': card,
    '--solid-3': mix(card, text, 0.06),
    '--solid-active': mix(card, accent, 0.1),
    '--card-color': card,
    '--border-weak': border,
    '--border-container': border,
    '--border-strong': mix(border, text, 0.12),
    '--slate-12': text,
    '--slate-11': mix(text, card, 0.3),
    '--blue-9': accent,
    '--blue-10': mix(accent, BLACK, 0.1),
    '--blue-11': dark ? mix(accent, WHITE, 0.35) : mix(accent, BLACK, 0.2),
    '--blue-12': dark ? mix(accent, WHITE, 0.8) : mix(accent, BLACK, 0.6),
  };
  steps.forEach((s, i) => {
    vars[`--blue-${i + 1}`] = mix(card, accent, s);
  });
  vars['--text-blue'] = vars['--blue-12'];
  vars['--border-blue-strong'] = vars['--blue-11'];
  return vars;
}

function applyFont(key) {
  const family = FONTS[key];
  let style = document.getElementById('aibos-embed-font');
  if (!family) {
    style?.remove();
    return;
  }
  const href = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@400;500;600;700&display=swap`;
  if (!document.querySelector(`link[href="${href}"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
  if (!style) {
    style = document.createElement('style');
    style.id = 'aibos-embed-font';
    document.head.appendChild(style);
  }
  style.textContent = `html, body { font-family: '${family}', system-ui, sans-serif !important; }`;
}

export function applyEmbedTheme(t) {
  const vars = themeVars(t);
  if (!vars) return;
  window.aibosEmbedTheme = t; // themeHelper leaves light/dark alone while this is set
  const dark = t.mode === 'dark';
  document.body.classList.toggle('dark', dark);
  document.documentElement.style.setProperty('color-scheme', t.mode);
  // On <body>, which also carries .dark, so these beat both the :root and .dark palettes.
  Object.entries(vars).forEach(([k, v]) =>
    document.body.style.setProperty(k, v)
  );
  applyFont(t.font);
}

export function initEmbedTheme() {
  if (window.parent === window) return;
  const allowed = (window.chatwootConfig?.frameAncestors || '')
    .split(/\s+/)
    .filter(Boolean);
  if (!allowed.length) return;
  window.addEventListener('message', e => {
    if (allowed.includes(e.origin) && e.data?.type === 'aibos-theme')
      applyEmbedTheme(e.data);
  });
  allowed.forEach(origin =>
    window.parent.postMessage({ type: 'aibos-theme-ready' }, origin)
  );
}
