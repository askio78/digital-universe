const glyphs = {
  shape:
    '<path d="M4 15.5C4 7 11 4 19 4M4 19c7 0 15-3.5 15-13M6.8 16.8l10-10"/><circle cx="4.5" cy="18.8" r="2.2"/><rect x="16.9" y="2" width="4.3" height="4.3" rx=".5"/><path d="M4 13V7m0 0-2 2m2-2 2 2"/>',
  grid: '<path d="m12 2 9.3 5.1v9.8L12 22l-9.3-5.1V7.1L12 2Zm0 20V12M2.7 7.1 12 12l9.3-4.9M7.3 4.6l9.3 5v9.8M7.3 19.4V9.6l9.3-5M2.7 12l9.3 5 9.3-5"/>',
  save: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  tour: '<path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="m10 9 5 3-5 3Z" fill="currentColor"/>',
  eye: '<path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3.2"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5m-20 5 10 5 10-5"/>',
  waves:
    '<path d="M2 10q2.5 2.6 5 0t5 0 5 0 5 0M2 15q2.5 2.6 5 0t5 0 5 0 5 0M2 20q2.5 2.6 5 0t5 0 5 0 5 0"/><circle cx="15.9" cy="3.8" r="1.6"/>',
  sound: '<path d="M11 4 6 9H3v6h3l5 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
  muted: '<path d="M11 4 6 9H3v6h3l5 5zM16 9l5 6m0-6-5 6"/>',
  photo:
    '<path d="M3.8 6.8H7L8.7 4h6.6L17 6.8h3.2A1.8 1.8 0 0 1 22 8.6v9.1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.6c0-1 .8-1.8 1.8-1.8Z"/><circle cx="12" cy="13" r="4"/><path d="M18.8 9.6h.1"/>',
  expand:
    '<path d="M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5M3 15v5a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-5"/>',
  shrink: '<path d="M8 3v5H3m18 0h-5V3M8 21v-5H3m18 0h-5v5"/>',
  help: '<circle cx="12" cy="12" r="9.3"/><path d="M9.3 9.2a2.7 2.7 0 1 1 4.3 2.2C12.4 12.2 12 12.5 12 14m0 3v.1"/>',
  pause: '<path d="M8.7 5.9v12.2m6.6-12.2v12.2" stroke-width="3.1"/>',
  play: '<path d="M6.8 4.7v14.6L19 12Z" fill="currentColor"/>',
  home: '<path d="M4.4 10a8 8 0 1 1 .9 6M4 4.5V10h5.5"/><circle cx="12.1" cy="12" r="1.5"/>',
  orbit:
    '<path d="M17.9 7.7a10 10 0 0 0-.26-1.39C16.6 2.17 12-1.56 8.52 6c-2.13 4.6-2.9 12.02.2 14.91 2.13 1.99 5.3.54 7.09-3.17M19.8 10.45c1.8.9 2.74 2.3 2.02 3.33C20.6 15.47 16.72 16.95 12 17c-5.67.06-10-1.94-10-4.38 0-2.41 4.06-4.46 10-4.46h2.34M12 5.65l2.9 2.4-2.64 2.6"/>',
  pin: '<circle cx="6.1" cy="17.9" r="3.2"/><path d="m8.45 15.54 7.8-7.8H22M11.4 20.5H21"/><circle cx="16.9" cy="7.7" r="4.3"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  left: '<path d="m14.7 5-7 7 7 7"/>',
  right: '<path d="m9.3 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  spark:
    '<path d="M12 2q0 7-6 8 6 1 6 8 1-7 7-8-6-1-7-8ZM5 14q0 3-3 4 3 0 3 4 0-4 3-4-3-1-3-4Zm15-1q0 3-2.5 3 2.5 0 2.5 3 0-3 2.5-3Q20 16 20 13Z"/>',
}
export function icon(el, name) {
  el.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    glyphs[name] +
    '</svg>'
}
export function initIcons() {
  document.querySelectorAll('[data-icon]').forEach((el) => {
    icon(el, el.dataset.icon)
    if (el.hasAttribute('aria-label')) el.title = el.getAttribute('aria-label')
  })
}
