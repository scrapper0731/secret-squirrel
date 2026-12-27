/* ============ EDIT YOUR DETAILS HERE ============ */
const SITE = {
  email: "Secretsquirrelbb-vacation@yahoo.com",   // shows in the footer when filled in
  phone: ""    // shows in the footer when filled in
};
/* ================================================= */
{
const $ = i => document.getElementById(i), all = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* press the squirrels and they hide, then peek back up */
let hide; $('print').addEventListener('click', () => { const p = $('print'); p.firstElementChild.style.animation = 'none'; p.getBoundingClientRect(); p.classList.add('duck'); clearTimeout(hide); hide = setTimeout(() => p.classList.remove('duck'), 1300); });

/* nearby */
const PLACES = [
 ['Old Fort Harrod State Park','fort','A full-scale replica of the 1774 fort, with costumed craftspeople weaving and working tin.','Log blockhouse and palisade wall at Old Fort Harrod'],
 ['Shaker Village of Pleasant Hill','shaker','Three thousand acres of trails, farm animals and wagon rides around a Shaker community.','Shaker wash house with a brick hearth, work table and ladder-back chairs hung on the wall'],
 ['Herrington Lake','lake','The deepest lake in Kentucky. Rent a boat, or fish for crappie and bass.','Wooded hillside above Herrington Lake, seen from a boat']
];
$('strip').innerHTML = PLACES.map(([n,f,t,a],i) => `<article class="${i?'':'on'}"><button class="pic" type="button" aria-label="Enlarge photo of ${n}"><img src="images/${f}.jpg" alt="${a}"></button><h3>${n}</h3><p>${t}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(n+' Harrodsburg KY')}" target="_blank" rel="noopener" aria-label="Map for ${n}">Map</a></article>`).join('');
const widen = a => all('.strip article').forEach(x => x.classList.toggle('on', x === a));
all('.pic').forEach(b => { for (const e of ['click','pointerenter','focus']) b.addEventListener(e, () => widen(b.parentElement)); });

/* clips play only while on screen; the button stops them all */
const vids = all('.clips video'); let paused = calm;
const play = v => { v.muted = true; v.play().catch(() => {}); };
const io = new IntersectionObserver(es => es.forEach(e => { e.target.seen = e.isIntersecting; e.isIntersecting && !paused ? play(e.target) : e.target.pause(); }), {threshold:.2});
vids.forEach(v => io.observe(v));
const label = () => $('pause').textContent = paused ? 'Play videos' : 'Pause videos'; label();
$('pause').addEventListener('click', () => { paused = !paused; label(); vids.forEach(v => paused ? v.pause() : v.seen && play(v)); });
const contact = [SITE.email, SITE.phone].filter(Boolean).join(', '); if (contact) $('contact').textContent = contact;
}
