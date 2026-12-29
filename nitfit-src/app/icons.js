// Every icon of the app, drawn like Apple's own (SF Symbols). They take the text colour of the place they stand in.
const iconLine = (d, w) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
  (w || 1.9) +
  '" stroke-linecap="round" stroke-linejoin="round">' +
  d +
  "</svg>";
const iconFilled = d => '<svg viewBox="0 0 24 24" fill="currentColor">' + d + "</svg>";
const ICON = {
  pause: iconFilled(
    '<rect x="6.2" y="4.6" width="4.1" height="14.8" rx="1.3"/><rect x="13.7" y="4.6" width="4.1" height="14.8" rx="1.3"/>'
  ),
  play: iconFilled('<path d="M7.6 5.4v13.2c0 1 1.1 1.6 1.9 1.1l10.1-6.6c.8-.5.8-1.7 0-2.2L9.5 4.3c-.8-.5-1.9.1-1.9 1.1z"/>'),
  skip: iconFilled(
    '<path d="M4.6 6.3v11.4c0 .9 1 1.4 1.7.9l8.2-5.7c.6-.4.6-1.4 0-1.8L6.3 5.4c-.7-.5-1.7 0-1.7.9z"/><rect x="16.4" y="5.3" width="3" height="13.4" rx="1.2"/>'
  ),
  close: iconLine('<path d="M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/>', 2),
  plus: iconLine('<path d="M12 4.8v14.4M4.8 12h14.4"/>', 2),
  info: iconLine('<circle cx="12" cy="12" r="9"/><path d="M10.4 10.8H12v5.6M10.2 16.4h3.6"/>', 1.8).replace(
    "</svg>",
    '<circle cx="11.9" cy="7.7" r="1.2" fill="currentColor" stroke="none"/></svg>'
  ),
  history: iconLine('<path d="M4.1 12a7.9 7.9 0 1 0 2.3-5.6"/><path d="M6.5 3.4v3.2h3.2"/><path d="M12 7.9v4.4l3 1.9"/>', 1.85),
  note: iconLine(
    '<path d="M11.2 4.6H7.1a2.6 2.6 0 0 0-2.6 2.6v9.7a2.6 2.6 0 0 0 2.6 2.6h9.7a2.6 2.6 0 0 0 2.6-2.6v-4.1"/><path d="M17.3 4.1a1.7 1.7 0 0 1 2.5 2.5l-7.7 7.7-3.3.8.8-3.3z"/>',
    1.8
  ),
  calendar: iconLine(
    '<rect x="3.7" y="4.9" width="16.6" height="15.2" rx="3"/><path d="M3.7 9.6h16.6M8 3.2v3.2M16 3.2v3.2"/>',
    1.8
  ).replace(
    "</svg>",
    '<g fill="currentColor" stroke="none"><circle cx="8.2" cy="13.2" r="1"/><circle cx="12" cy="13.2" r="1"/><circle cx="15.8" cy="13.2" r="1"/><circle cx="8.2" cy="16.6" r="1"/><circle cx="12" cy="16.6" r="1"/></g></svg>'
  ),
  swap: iconLine('<path d="M4.9 11.2a7.2 7.2 0 0 1 12.5-4.4"/><path d="M19.1 12.8a7.2 7.2 0 0 1-12.5 4.4"/>', 1.85).replace(
    "</svg>",
    '<g fill="currentColor"><path d="M19.4 4.4v4.6h-4.6z"/><path d="M4.6 19.6V15h4.6z"/></g></svg>'
  ),
  flame: iconLine(
    '<path d="M12 20.8c-3.6 0-6.3-2.5-6.3-6 0-2.9 1.9-4.9 3.4-6.6.3 1.5 1.2 2.6 2.4 3-.4-3.1 1.1-5.8 3.3-7.6.3 2.5 1.6 4.2 2.9 5.8 1 1.2 1.5 2.5 1.5 4.3 0 4.1-3 7.1-7.2 7.1z"/>',
    1.8
  ),
  dots: iconFilled('<circle cx="5.4" cy="12" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="18.6" cy="12" r="1.75"/>'),
  menu: iconLine('<path d="M4.4 7h15.2M4.4 12h15.2M4.4 17h15.2"/>', 1.9),
  trash: iconLine(
    '<path d="M4.4 6.6h15.2M9.4 6.6V5.1c0-.9.7-1.6 1.6-1.6h2c.9 0 1.6.7 1.6 1.6v1.5"/><path d="M6.4 6.6l.8 12.1c.1 1.1 1 1.9 2 1.9h5.6c1 0 1.9-.8 2-1.9l.8-12.1M10.1 10.4v6.4M13.9 10.4v6.4"/>',
    1.8
  ),
  gear: iconLine(
    '<path d="M18.94 10.10 L21.26 10.38 L21.26 13.62 L18.94 13.90 L18.25 15.57 L19.69 17.41 L17.41 19.69 L15.57 18.25 L13.90 18.94 L13.62 21.26 L10.38 21.26 L10.10 18.94 L8.43 18.25 L6.59 19.69 L4.31 17.41 L5.75 15.57 L5.06 13.90 L2.74 13.62 L2.74 10.38 L5.06 10.10 L5.75 8.43 L4.31 6.59 L6.59 4.31 L8.43 5.75 L10.10 5.06 L10.38 2.74 L13.62 2.74 L13.90 5.06 L15.57 5.75 L17.41 4.31 L19.69 6.59 L18.25 8.43Z"/><circle cx="12" cy="12" r="3.1"/>',
    1.6
  ),
  superset: iconLine(
    '<path d="M10.4 13.6a3.7 3.7 0 0 0 5.2 0l3-3a3.7 3.7 0 0 0-5.2-5.2l-1.3 1.3"/><path d="M13.6 10.4a3.7 3.7 0 0 0-5.2 0l-3 3a3.7 3.7 0 0 0 5.2 5.2l1.3-1.3"/>',
    1.9
  ),
  arrowDown: iconLine('<path d="M12 4.4v15M6.3 13.7l5.7 5.7 5.7-5.7"/>', 1.9),
  dumbbell: iconFilled(
    '<rect x="1.8" y="9.1" width="2.7" height="5.8" rx="1.2"/><rect x="4.9" y="6.6" width="3.3" height="10.8" rx="1.5"/><rect x="8" y="10.9" width="8" height="2.2" rx=".6"/><rect x="15.8" y="6.6" width="3.3" height="10.8" rx="1.5"/><rect x="19.5" y="9.1" width="2.7" height="5.8" rx="1.2"/>'
  ),
  list: iconLine('<path d="M9.2 6.6h10.6M9.2 12h10.6M9.2 17.4h10.6"/>', 1.9).replace(
    "</svg>",
    '<g fill="currentColor"><circle cx="4.9" cy="6.6" r="1.4"/><circle cx="4.9" cy="12" r="1.4"/><circle cx="4.9" cy="17.4" r="1.4"/></g></svg>'
  ),
  addExercise: iconLine('<path d="M4.2 6.4h12.6M4.2 11.6h9M4.2 16.8h6M17.6 13.6v7.2M14 17.2h7.2"/>', 1.9),
  restart: iconLine('<path d="M19.1 12A7.1 7.1 0 1 1 12 4.9"/>', 2.1).replace(
    "</svg>",
    '<path fill="currentColor" d="M15.3 4.9l-4.1-2.9v5.8z"/></svg>'
  ),
  back: iconLine('<path d="M14.8 5.4L8.2 12l6.6 6.6"/>', 2.3),
  share: iconLine(
    '<path d="M12 14.6V3.6M8.2 7.2L12 3.4l3.8 3.8"/><path d="M8.6 10H7.2c-1.2 0-2.2 1-2.2 2.2v6.6c0 1.2 1 2.2 2.2 2.2h9.6c1.2 0 2.2-1 2.2-2.2v-6.6c0-1.2-1-2.2-2.2-2.2h-1.4"/>',
    1.8
  ),
  undo: iconLine('<path d="M8.8 14.6L4.4 10.2l4.4-4.4"/><path d="M4.6 10.2h9.6a5.6 5.6 0 0 1 0 11.2h-3.4"/>', 1.9),
  duplicate: iconLine(
    '<rect x="8.4" y="8.4" width="11.6" height="11.6" rx="2.4"/><path d="M15.6 8.4V6.4c0-1.3-1.1-2.4-2.4-2.4H6.4C5.1 4 4 5.1 4 6.4v6.8c0 1.3 1.1 2.4 2.4 2.4h2"/>',
    1.8
  ),
  flag: iconLine('<path d="M5.6 21V4.4"/><path d="M5.6 4.6c4.2-1.8 6.6 1.8 12.6 0v9.6c-6 1.8-8.4-1.8-12.6 0"/>', 1.8),
  bars: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20v-6M12 20V6M18 20v-9"/></svg>',
  chevRow:
    '<svg class="chev" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l6 6-6 6"/></svg>',
  chevSmallDown:
    '<svg class="dn" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5l3 3 3-3"/></svg>',
  dumbbellLine:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.3 14.6l3.1 3.1M14.6 6.3l3.1 3.1M9.4 14.6l5.2-5.2M4.1 16.8l3.1 3.1M16.8 4.1l3.1 3.1M5.2 12.5l6.3 6.3M12.5 5.2l6.3 6.3"/></svg>',
  removeRed:
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e8453c"/><path d="M7 12h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  rotate:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 00-14.6-4.5M4 4v3.5h3.5M4 13a8 8 0 0014.6 4.5M20 20v-3.5h-3.5"/></svg>',
  targetFilled:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M6.3 13.1l3.8 4.6L17.8 6.5"/></svg>',
  chevCard:
    '<svg class="w7s-ch" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg>',
};
