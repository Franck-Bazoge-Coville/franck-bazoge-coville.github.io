/** Places you can jump to, shared by the hero terminal (`open <name>`) and the ⌘K palette. */
export const SECTIONS = [
  { id: 'yoddit', name: 'yoddit', label: 'Yoddit', group: 'Projects', keys: 'kubernetes ci cd devops pipeline featured grafana' },
  { id: 'cyedin', name: 'cyedin', label: 'CYedin', group: 'Projects', keys: 'laravel react internship platform' },
  { id: 'facerec', name: 'eigenfaces', label: 'Eigenfaces', group: 'Projects', keys: 'facial recognition java pca' },
  { id: 'samedis', name: 'samedis', label: 'Samedis Neige', group: 'Projects', keys: 'php client ski association' },
  { id: 'lab', name: 'lab', label: 'Security lab work', group: 'Sections', keys: 'crypto tls web security cyberattacks' },
  { id: 'about', name: 'about', label: 'About', group: 'Sections', keys: 'skills languages timeline' },
  { id: 'contact', name: 'contact', label: 'Contact', group: 'Sections', keys: 'email linkedin cv github' },
];

export const findSection = (q) => {
  const s = q.trim().toLowerCase();
  return SECTIONS.find((x) => x.name === s || x.id === s || x.label.toLowerCase() === s);
};

/** Scroll to a section and keep the URL in sync. */
export function goTo(id) {
  const el = id === 'top' ? document.body : document.getElementById(id);
  if (!el) return;
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (id === 'top') window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  else el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`);
}
