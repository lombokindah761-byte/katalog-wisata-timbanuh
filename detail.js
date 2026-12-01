
import { supabase } from './supabase.js';

const root = document.getElementById('detail');
const id = new URLSearchParams(location.search).get('id');

const esc = x => String(x || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

if (!supabase) {
    root.innerHTML =
        '<div class="empty-state">Supabase belum dikonfigurasi. Lihat README.md.</div>';
} else if (!id) {
    root.innerHTML =
        '<div class="empty-state">Destinasi tidak ditemukan. <a href="katalog.html">Kembali ke katalog</a></div>';
} else {
    const { data: d, error } = await supabase
        .from('destinations')
        .select('*')
        .eq('id', id)
        .single();

    if (error || !d) {
        root.innerHTML =
            '<div class="empty-state">Destinasi tidak ditemukan. <a href="katalog.html">Kembali ke katalog</a></div>';
    } else {
        const map = d.google_maps_url
            ? d.google_maps_url
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.location)}`;

        const wa = d.whatsapp
            ? `https://wa.me/${d.whatsapp.replace(/\D/g, '')}`
            : null;

        root.innerHTML = `
            <a class="text-link" href="katalog.html">
                ← Kembali ke katalog
            </a>

            <div class="detail-grid" style="margin-top:25px">

                <div>
                    <img
                        class="detail-img"
                        src="${esc(d.image_url || 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=80')}"
                        alt="${esc(d.name)}"
                    >

                    <h1 class="detail-title">
                        ${esc(d.name)}
                    </h1>

                    <span class="card-meta">
                        ${esc(d.category)}
                    </span>

                    <p>
                        ${esc(d.description || 'Belum ada deskripsi destinasi.')}
                    </p>

                    <h3>Fasilitas</h3>

                    <p>
                        ${esc(d.facilities || 'Informasi fasilitas belum tersedia.')}
                    </p>
                </div>

                <aside class="detail-panel">
                    <h3>Informasi wisata</h3>

                    <p>
                        <b>Lokasi</b><br>
                        ${esc(d.location)}
                    </p>

                    <p>
                        <b>Harga</b><br>
                        ${d.price != null
                            ? 'Rp ' + Number(d.price).toLocaleString('id-ID')
                            : 'Hubungi pengelola'}
                    </p>

                    <p>
                        <b>Jam operasional</b><br>
                        ${esc(d.hours || 'Belum tersedia')}
                    </p>

                    <a
                        class="btn btn-dark full"
                        href="${esc(map)}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Lihat Google Maps ↗
                    </a>

                    ${wa ? `
                        <a
                            class="btn btn-outline full"
                            href="${esc(wa)}"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Hubungi WhatsApp ↗
                        </a>
                    ` : ''}
                </aside>

            </div>
        `;
    }
}
