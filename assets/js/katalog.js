import {supabase} from './supabase.js';

const GROUPS = {
  camp: ['Camp Area', 'Camping Area'],
  air: ['Air Terjun']
};
const fallback = 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=800&q=80';
const $ = id => document.getElementById(id);
const search = $('search'), status = $('status'), chips = document.querySelectorAll('.kt-chip');
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rupiah = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const groupOf = cat => Object.keys(GROUPS).find(g => GROUPS[g].includes(cat));

let rows = [], group = 'semua', exact = '';

function safeImg(u) {
  try { const url = new URL(u); return ['http:', 'https:'].includes(url.protocol) ? esc(url.href) : fallback; }
  catch { return fallback; }
}
function priceText(d) {
  return d.price == null ? 'Tiket hubungi pengelola' : `Tiket ${rupiah(d.price)}`;
}
function card(d) {
  return `<a class="kt-card" href="detail.html?id=${encodeURIComponent(d.id)}"><img src="${safeImg(d.image_url)}" alt="${esc(d.name)}" loading="lazy"><div class="kt-card-body"><h3>${esc(d.name)}</h3><p>${esc(priceText(d))}</p></div></a>`;
}
function setGroup(g) {
  group = g;
  chips.forEach(c => { const on = c.dataset.group === g; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on); });
}
function render() {
  const q = search.value.trim().toLowerCase();
  const match = d => (!exact || d.category === exact || (exact === 'Camp Area' && d.category === 'Camping Area'))
    && `${d.name} ${d.location || ''} ${d.description || ''}`.toLowerCase().includes(q);
  let shown = 0;
  for (const g of Object.keys(GROUPS)) {
    const list = (group === 'semua' || group === g) ? rows.filter(d => groupOf(d.category) === g && match(d)) : [];
    $('grid-' + g).innerHTML = list.map(d => card(d)).join('');
    $('sec-' + g).hidden = !list.length;
    shown += list.length;
  }
  status.textContent = shown ? '' : 'Destinasi tidak ditemukan.';
}

chips.forEach(c => c.addEventListener('click', () => { exact = ''; setGroup(c.dataset.group); render(); }));
search.addEventListener('input', render);

if (!supabase) {
  status.textContent = 'Supabase belum dikonfigurasi. Lihat README.md.';
} else {
  const {data, error} = await supabase.from('destinations').select('*').order('created_at', {ascending: false});
  if (error) {
    status.textContent = 'Gagal memuat katalog. Periksa setup database.';
  } else {
    rows = data || [];
    const params = new URL(location.href).searchParams;
    const kat = params.get('kategori');
    if (kat) { const g = groupOf(kat) || ''; if (g) { setGroup(g); if (groupOf(kat)) exact = kat; } }
    if (params.get('q')) search.value = params.get('q');
    render();
  }
}
