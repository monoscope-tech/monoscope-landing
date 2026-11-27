// Event pages: show session times in the reader's timezone and build .ics downloads from data attributes.
const fmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
document.querySelectorAll('[data-local-time]').forEach((el) => {
  const d = new Date(el.dataset.localTime);
  if (!isNaN(d)) { el.title = el.textContent; el.textContent = fmt.format(d); }
});
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-ics]');
  if (!b) return;
  const esc = (s) => s.replace(/[\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const { title, start, end, url, desc } = b.dataset;
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//monoscope//events//EN', 'BEGIN:VEVENT', `UID:${start}-${url.replace(/\W/g, '')}@monoscope.tech`,
    `DTSTAMP:${stamp}`, `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(desc)}`, `URL:${url}`, `LOCATION:${url}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: `${title.replace(/[^\w]+/g, '-').toLowerCase()}.ics` });
  a.click();
  URL.revokeObjectURL(a.href);
});
