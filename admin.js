
import { supabase } from './supabase.js';
import { STORAGE_BUCKET } from './config.js';

// ===============================
// ELEMENT
// ===============================
const loginPanel = document.getElementById('loginPanel');
const dashboard = document.getElementById('dashboard');
const msg = document.getElementById('loginMessage');
const formMsg = document.getElementById('formMessage');
const form = document.getElementById('destinationForm');

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

const loginButton = document.getElementById('login');
const logoutButton = document.getElementById('logout');

const list = document.getElementById('adminList');

const editId = document.getElementById('editId');
const nameInput = document.getElementById('name');
const catInput = document.getElementById('cat');
const locationInput = document.getElementById('location');
const descriptionInput = document.getElementById('description');
const priceInput = document.getElementById('price');
const hoursInput = document.getElementById('hours');
const facilitiesInput = document.getElementById('facilities');

const googleMapsInput = document.getElementById('googleMaps');
const mapsPreview = document.getElementById('mapsPreview');

const waInput = document.getElementById('wa');
const photoInput = document.getElementById('photo');
const photoPreview = document.getElementById('photoPreview');

const cancelButton = document.getElementById('cancel');
const saveButton = document.getElementById('save');

// ===============================
// PREVIEW LINK GOOGLE MAPS
// ===============================
googleMapsInput.addEventListener('input', () => {
    const url = googleMapsInput.value.trim();

    if (url) {
        mapsPreview.innerHTML = `
            <a href="${safe(url)}"
               target="_blank"
               rel="noopener noreferrer">
               Buka lokasi Google Maps ↗
            </a>
        `;
    } else {
        mapsPreview.innerHTML = '';
    }
});

// ===============================
// PREVIEW FOTO
// ===============================
photoInput.addEventListener('change', () => {
    const file = photoInput.files[0];

    photoPreview.innerHTML = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
        photoPreview.innerHTML =
            '<p class="message">File harus berupa gambar.</p>';
        photoInput.value = '';
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        photoPreview.innerHTML =
            '<p class="message">Foto maksimal 5 MB.</p>';
        photoInput.value = '';
        return;
    }

    const image = document.createElement('img');

    image.src = URL.createObjectURL(file);
    image.alt = 'Preview foto destinasi';
    image.style.maxWidth = '250px';
    image.style.width = '100%';
    image.style.borderRadius = '12px';
    image.style.marginTop = '10px';

    photoPreview.appendChild(image);
});

// ===============================
// CEK SUPABASE
// ===============================
if (!supabase) {
    msg.textContent =
        'Supabase belum dikonfigurasi. Periksa config.js.';

    loginButton.disabled = true;
} else {

    // ===============================
    // LOGIN
    // ===============================
    loginButton.onclick = async () => {
        msg.textContent = 'Memeriksa login...';
        loginButton.disabled = true;

        try {
            const email = emailInput.value.trim();
            const password = passwordInput.value;

            if (!email || !password) {
                msg.textContent = 'Email dan password wajib diisi.';
                return;
            }

            const { data, error } =
                await supabase.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (error) {
                msg.textContent = 'Login gagal: ' + error.message;
                return;
            }

            if (data.session) {
                msg.textContent = 'Login berhasil.';
                await show();
            }

        } catch (err) {
            msg.textContent =
                'Terjadi kesalahan: ' + err.message;
        } finally {
            loginButton.disabled = false;
        }
    };

    // ===============================
    // LOGOUT
    // ===============================
    logoutButton.onclick = async () => {
        await supabase.auth.signOut();
        show();
    };

    // ===============================
    // STATUS LOGIN
    // ===============================
    supabase.auth.onAuthStateChange(() => {
        show();
    });

    show();
}

// ===============================
// TAMPILAN LOGIN / DASHBOARD
// ===============================
async function show() {
    if (!supabase) return;

    const {
        data: { session },
        error
    } = await supabase.auth.getSession();

    if (error) {
        msg.textContent = error.message;
        return;
    }

    loginPanel.classList.toggle('hidden', !!session);
    dashboard.classList.toggle('hidden', !session);

    if (session) {
        loadList();
    }
}

// ===============================
// MEMUAT DATA DESTINASI
// ===============================
async function loadList() {
    const { data, error } = await supabase
        .from('destinations')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        list.innerHTML =
            '<p class="message">Gagal memuat daftar: ' +
            safe(error.message) +
            '</p>';
        return;
    }

    list.innerHTML = data.length
        ? data.map(d => `
            <div class="admin-item">
                <img src="${safe(d.image_url || 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=300&q=70')}"
                     alt="${safe(d.name)}">

                <div class="admin-item-info">
                    <b>${safe(d.name)}</b>
                    <small>${safe(d.category)} · ${safe(d.location)}</small>
                </div>

                <button class="btn btn-outline" data-edit="${d.id}">
                    Edit
                </button>

                <button class="btn btn-outline" data-del="${d.id}">
                    Hapus
                </button>
            </div>
        `).join('')
        : '<p class="muted">Belum ada destinasi. Tambahkan melalui form.</p>';

    list.querySelectorAll('[data-edit]').forEach(button => {
        button.onclick = () => {
            const destination = data.find(
                d => String(d.id) === button.dataset.edit
            );

            if (destination) {
                edit(destination);
            }
        };
    });

    list.querySelectorAll('[data-del]').forEach(button => {
        button.onclick = () => del(button.dataset.del);
    });
}

// ===============================
// MENGAMANKAN TEKS
// ===============================
function safe(value = '') {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[character]));
}

// ===============================
// VALIDASI LINK GOOGLE MAPS
// ===============================
function validateMapsUrl(value) {
    if (!value) return null;

    try {
        const url = new URL(value);

        if (url.protocol !== 'https:') {
            throw new Error('Link Google Maps harus menggunakan HTTPS.');
        }

        const host = url.hostname.toLowerCase();

        const allowed =
            host === 'google.com' ||
            host.endsWith('.google.com') ||
            host === 'maps.google.com' ||
            host === 'maps.app.goo.gl' ||
            host === 'goo.gl';

        if (!allowed) {
            throw new Error(
                'Masukkan link Google Maps yang valid.'
            );
        }

        return url.href;

    } catch (error) {
        if (error.message.includes('Google Maps')) {
            throw error;
        }

        throw new Error('Link Google Maps tidak valid.');
    }
}

// ===============================
// EDIT DESTINASI
// ===============================
function edit(destination) {
    editId.value = destination.id;

    nameInput.value = destination.name || '';
    catInput.value = destination.category || '';
    locationInput.value = destination.location || '';
    descriptionInput.value = destination.description || '';
    priceInput.value = destination.price ?? '';
    hoursInput.value = destination.hours || '';
    facilitiesInput.value = destination.facilities || '';

    googleMapsInput.value =
        destination.google_maps_url || '';

    mapsPreview.innerHTML = destination.google_maps_url
        ? `<a href="${safe(destination.google_maps_url)}"
             target="_blank"
             rel="noopener noreferrer">
             Buka lokasi Google Maps ↗
           </a>`
        : '';

    waInput.value = destination.whatsapp || '';

    photoInput.value = '';
    photoPreview.innerHTML = '';

    cancelButton.hidden = false;
    saveButton.textContent = 'Update destinasi';

    form.scrollIntoView({
        behavior: 'smooth'
    });
}

// ===============================
// BATAL EDIT
// ===============================
cancelButton.onclick = () => {
    form.reset();

    editId.value = '';
    cancelButton.hidden = true;
    saveButton.textContent = 'Simpan destinasi';

    formMsg.textContent = '';
    mapsPreview.innerHTML = '';
    photoPreview.innerHTML = '';
};

// ===============================
// TAMBAH / UPDATE DESTINASI
// ===============================
form.onsubmit = async event => {
    event.preventDefault();

    saveButton.disabled = true;
    formMsg.textContent = 'Menyimpan...';

    try {
        // Validasi link Google Maps
        const google_maps_url =
            validateMapsUrl(googleMapsInput.value.trim());

        let image_url = null;
        const file = photoInput.files[0];

        // ===============================
        // UPLOAD FOTO
        // ===============================
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                throw new Error('Foto maksimal 5 MB.');
            }

            if (!file.type.startsWith('image/')) {
                throw new Error('File harus berupa gambar.');
            }

            const ext = file.name.split('.').pop().toLowerCase();
            const path = `${crypto.randomUUID()}.${ext}`;

            const { error: uploadError } = await supabase
                .storage
                .from(STORAGE_BUCKET)
                .upload(path, file, {
                    upsert: false,
                    contentType: file.type
                });

            if (uploadError) throw uploadError;

            const { data } = supabase
                .storage
                .from(STORAGE_BUCKET)
                .getPublicUrl(path);

            image_url = data.publicUrl;
        }

        // ===============================
        // DATA DESTINASI
        // ===============================
        const record = {
            name: nameInput.value.trim(),
            category: catInput.value,
            location: locationInput.value.trim(),
            description: descriptionInput.value.trim(),

            price: priceInput.value
                ? Number(priceInput.value)
                : null,

            hours: hoursInput.value.trim(),
            facilities: facilitiesInput.value.trim(),

            google_maps_url: google_maps_url,

            // Kolom lama tetap dipertahankan,
            // tetapi tidak digunakan oleh form.
            latitude: null,
            longitude: null,

            whatsapp: waInput.value.trim() || null
        };

        if (image_url) {
            record.image_url = image_url;
        }

        // ===============================
        // UPDATE / INSERT
        // ===============================
        let error;

        if (editId.value) {
            ({ error } = await supabase
                .from('destinations')
                .update(record)
                .eq('id', editId.value));
        } else {
            ({ error } = await supabase
                .from('destinations')
                .insert(record));
        }

        if (error) throw error;

        formMsg.textContent =
            'Berhasil menyimpan data destinasi.';

        form.reset();

        editId.value = '';
        cancelButton.hidden = true;
        saveButton.textContent = 'Simpan destinasi';

        mapsPreview.innerHTML = '';
        photoPreview.innerHTML = '';

        await loadList();

    } catch (error) {
        formMsg.textContent =
            error.message || 'Terjadi kesalahan.';
    } finally {
        saveButton.disabled = false;
    }
};

// ===============================
// HAPUS DESTINASI
// ===============================
async function del(id) {
    if (!confirm('Hapus destinasi ini?')) return;

    const { error } = await supabase
        .from('destinations')
        .delete()
        .eq('id', id);

    if (error) {
        alert('Gagal menghapus: ' + error.message);
    } else {
        await loadList();
    }
}
