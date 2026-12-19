// Single, consistent 24-unit line icon set.
const icons = {
 chevron:'<path d="m6 9 6 6 6-6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 undo:'<path d="m9 5-6 6 6 6M3 11h11a6 6 0 0 1 6 6v2"/>',
 redo:'<path d="m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6v2"/>',
 remix:'<path d="M3 6h2.5c5.7 0 7.4 12 13 12H21M3 18h2.5c2.4 0 4-2.1 5.1-4m3-4.4C15.2 7.2 16.5 6 18.5 6H21m-3.5-3.5L21 6l-3.5 3.5m0 5L21 18l-3.5 3.5"/>',
 export:'<path d="M12 3v12m-5-5 5 5 5-5M3.5 15v3.5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V15"/>',
 brush:'<path d="M8.4 13.4C10 10.4 17.1 3.1 19.8 2.6c1-.1 1.8.7 1.6 1.7-.5 2.7-7.8 9.8-10.7 11.3m-2.3-2.2c-5.6-.6-2.9 5.1-6.2 6.9 4.9 1.4 9.2-.6 8.5-4.7z"/>',
 wash:'<path d="M12 2.5C9.3 6.6 5 10.4 5 14.4a7 7 0 0 0 14 0c0-4-4.3-7.8-7-11.9Z"/><path d="M8.5 14.5a3.8 3.8 0 0 0 3.3 3.6"/>',
 rect:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/>',
 erase:'<path d="m3 12.7 9.7-9.6a2.2 2.2 0 0 1 3.1 0l5.1 5.1a2.2 2.2 0 0 1 0 3.1L11.2 21H8l-5-5.1a2.2 2.2 0 0 1 0-3.2Zm3.8-3.8 8.3 8.3M11 21h10"/>',
 picker:'<path d="m13.5 6.5 3.2-3.2a2.83 2.83 0 1 1 4 4l-3.2 3.2m-6.8-6.8 9.6 9.6m-7.9-7.9-8.3 8.3c-1.4 1.4-.1 3-1.6 6.6a.9.9 0 0 0 1.2 1.2c3.6-1.5 5.2-.2 6.6-1.6l8.3-8.3"/>',
 hand:'<path d="M7.7 12.5V5.3a1.65 1.65 0 0 1 3.3 0V11m0-5.7V3.6a1.65 1.65 0 0 1 3.3 0V11m0-5.8a1.65 1.65 0 0 1 3.3 0v6.3m0-3.3a1.65 1.65 0 0 1 3.3 0v6c0 5-2.7 7.8-7.4 7.8H13c-3.4 0-5.1-1.4-6.6-3.5L2.7 13a1.8 1.8 0 0 1 2.9-2.1l2.1 2.3"/>',
 fit:'<path d="M3.5 9V4.5a1 1 0 0 1 1-1H9m6 0h4.5a1 1 0 0 1 1 1V9m0 6v4.5a1 1 0 0 1-1 1H15m-6 0H4.5a1 1 0 0 1-1-1V15"/>',
 grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 minus:'<path d="M5 12h14"/>',
 clear:'<path d="M3 6h18M9 6V3h6v3m-10.1 0 1 13a2 2 0 0 0 2 2h8.2a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7"/>',
 reset:'<path d="M3.8 10a8.3 8.3 0 1 1 .9 6M3.8 4.5V10H9"/>',
 saved:'<path d="M7.8 18.5H6a5 5 0 0 1-.9-9.9 7 7 0 0 1 13.3-.4 5.2 5.2 0 0 1-.4 10.3h-1.8"/><path d="m8.3 13.5 2.5 2.6 5-5.3"/>',
 recolor:'<path d="M3.6 10a8.5 8.5 0 0 1 15.9-2M20 3.8V9h-5.2M20.4 14a8.5 8.5 0 0 1-15.9 2M4 20.2V15h5.2"/>',
 help:'<circle cx="12" cy="12" r="9.2"/><path d="M8.9 9a3.1 3.1 0 0 1 6.2.3c0 2.6-3.1 2.5-3.1 4.7m0 3h.01"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="2.4"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="m5 21 10-10 6 6"/>',
 file:'<path d="M13.5 2.5H6a1.5 1.5 0 0 0-1.5 1.5v16A1.5 1.5 0 0 0 6 21.5h12a1.5 1.5 0 0 0 1.5-1.5V8.5zM13.5 2.5v6h6M9 13h6M9 17h4"/>',
 open:'<path d="M3.5 18V5.5a1 1 0 0 1 1-1h5l3 3H20a1 1 0 0 1 1 1V11M3.5 19l2.3-8h16l-2.3 8.6a1 1 0 0 1-1 .7H4.4a1 1 0 0 1-.9-1.3Z"/>',
 pencil:'<path d="m15.5 4.5 4 4M3 21l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16z"/>',
 settings:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/>',
 palette:'<circle cx="7" cy="12" r="4.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="4.5" opacity=".65" fill="currentColor" stroke="none"/><circle cx="17" cy="12" r="4.5" opacity=".35" fill="currentColor" stroke="none"/>',
 single:'<circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/>',
 keyboard:'<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M5.5 9H6m3.5 0h.2m4.1 0h.2m4 0h.4M5.5 12h.4m3.6 0h.2m4.1 0h.2m4 0h.4M8 15.4h8"/>',
 fill:'<rect x="4" y="4" width="16" height="16" rx="2" stroke="none" fill="currentColor"/>'
}
export const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" class="icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
export function initIcons(root=document) {
  root.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
}
