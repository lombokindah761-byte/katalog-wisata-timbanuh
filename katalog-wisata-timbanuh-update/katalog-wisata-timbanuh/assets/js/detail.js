import {supabase} from './supabase.js';

const root = document.getElementById('detail');
const id = new URLSearchParams(location.search).get('id');
const fallback = 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85';

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));

const safeUrl = value => {
  try {
    const url = new URL(value, location.href);
    return ['http:', 'https:'].includes(url.protocol) ? esc(url.href) : fallback;
  } catch {
    return fallback;
  }
};

if (!supabase) {
  root.innerHTML = '<div class="empty-state">Supabase belum dikonfigurasi. Periksa assets/js/config.js.</div>';
} else if (!id) {
  root.innerHTML = '<div class="empty-state">Destinasi tidak ditemukan. <a href="katalog.html">Kembali ke katalog</a></div>';
} else {
  const {data: d, error} = await supabase.from('destinations').select('*').eq('id', id).single();

  if (error || !d) {
    root.innerHTML = '<div class="empty-state">Destinasi tidak ditemukan. <a href="katalog.html">Kembali ke katalog</a></div>';
  } else {
    const map = d.maps_url && /^https?:\/\//i.test(d.maps_url)
      ? d.maps_url
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.location || 'Desa Timbanuh, Lombok Timur')}`;

    const wa = d.whatsapp ? `https://wa.me/${String(d.whatsapp).replace(/\D/g, '')}` : null;
    const gallery = Array.isArray(d.gallery_urls) ? d.gallery_urls.filter(Boolean) : [];
    const photos = [...new Set([d.image_url, ...gallery].filter(Boolean))];
    if (!photos.length) photos.push(fallback);

    const facilityPhotos = (Array.isArray(d.facility_photos) ? d.facility_photos : [])
      .filter(p => p && typeof p.url === 'string' && /^https?:\/\//i.test(p.url));

    const facilities = String(d.facilities || '')
      .split(/[,;\n]/)
      .map(item => item.trim())
      .filter(Boolean);

    const norm = text => String(text || '').trim().toLowerCase();
    const facilityCards = facilityPhotos;
    const photoNames = new Set(facilityCards.map(p => norm(p.label)).filter(Boolean));
    const chipFacilities = facilities.filter(item => !photoNames.has(norm(item)));

    root.innerHTML = `
      <a class="text-link" href="katalog.html">← Kembali ke destinasi</a>
      <div class="detail-layout">
        <section class="detail-main">
          <section class="detail-photo-section"><h2>Foto Destinasi</h2><div class="detail-gallery">
            <a class="detail-photo-main" href="${safeUrl(photos[0])}" target="_blank" rel="noopener">
              <img src="${safeUrl(photos[0])}" alt="Foto ${esc(d.name)}" loading="eager">
            </a>
            ${photos.length > 1 ? `<div class="detail-photo-grid">${photos.slice(1).map((photo, index) => `
              <a href="${safeUrl(photo)}" target="_blank" rel="noopener">
                <img src="${safeUrl(photo)}" alt="Foto ${esc(d.name)} ${index + 2}" loading="lazy">
              </a>`).join('')}</div>` : ''}
          </div></section>
          <div class="detail-heading">
            <span class="card-meta">${esc(d.category)}</span>
            <h1 class="detail-title">${esc(d.name)}</h1>
            <p class="detail-location">📍 ${esc(d.location || 'Desa Timbanuh')}</p>
          </div>
          <section class="detail-content-block">
            <h2>Deskripsi Destinasi</h2>
            <p>${esc(d.description || 'Informasi deskripsi destinasi belum tersedia.')}</p>
          </section>
          <section class="detail-content-block">
            <h2>Fasilitas</h2>
            ${facilityCards.length ? `<div class="facility-cards">${facilityCards.map((p, index) => `
              <a class="facility-card" href="${safeUrl(p.url)}" target="_blank" rel="noopener">
                <img src="${safeUrl(p.url)}" alt="${esc(p.label || 'Fasilitas ' + (index + 1))} di ${esc(d.name)}" loading="lazy">
                <span>${esc(p.label || 'Fasilitas')}</span>
              </a>`).join('')}</div>` : ''}
            ${chipFacilities.length
              ? `${facilityCards.length ? '<h3 class="facility-sub">Fasilitas lainnya</h3>' : ''}<div class="facility-list">${chipFacilities.map(item => `<span class="facility-chip">✓ ${esc(item)}</span>`).join('')}</div>`
              : ''}
            ${!facilityCards.length && !chipFacilities.length ? '<p class="muted">Informasi fasilitas belum tersedia.</p>' : ''}
          </section>
        </section>
        <aside class="detail-panel">
          <span class="eyebrow">INFORMASI WISATA</span>
          <h2>${esc(d.name)}</h2>
          <div class="detail-info-row"><b>Harga tiket / tarif</b><span>${d.price != null ? 'Rp ' + Number(d.price).toLocaleString('id-ID') : 'Hubungi pengelola'}</span></div>
          <div class="detail-info-row"><b>Jam operasional</b><span>${esc(d.hours || 'Belum tersedia')}</span></div>
          <div class="detail-info-row"><b>Lokasi</b><span>${esc(d.location || 'Desa Timbanuh')}</span></div>
          <a class="btn btn-dark full" href="${map}" target="_blank" rel="noopener">Lihat Lokasi di Google Maps ↗</a>
          ${wa ? `<a class="btn btn-outline full" href="${wa}" target="_blank" rel="noopener">Hubungi WhatsApp ↗</a>` : ''}
        </aside>
      </div>`;
  }
}
