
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
const mapsUrlInput = document.getElementById('mapsUrl');
const waInput = document.getElementById('wa');
const photoInput = document.getElementById('photo');
const facilityFilesInput = document.getElementById('facilityFiles');
const facilityExisting = document.getElementById('facilityExisting');
const facilityNew = document.getElementById('facilityNew');

const cancelButton = document.getElementById('cancel');
const saveButton = document.getElementById('save');

// ===============================
// CEK SUPABASE
// ===============================
if (!supabase) {
    msg.textContent = 'Supabase belum dikonfigurasi. Periksa config.js.';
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

            const { data, error } = await supabase.auth.signInWithPassword({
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
            msg.textContent = 'Terjadi kesalahan: ' + err.message;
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
// FOTO FASILITAS
// ===============================
const MAX_FACILITY_PHOTOS = 12;
const facilityNamesList = document.getElementById('facilityNames');
function updateFacilityNames() {
    const names = String(facilitiesInput.value || '').split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    facilityNamesList.innerHTML = names.map(n => `<option value="${safe(n)}">`).join('');
}
facilitiesInput.addEventListener('input', updateFacilityNames);
let facilityPhotos = [];
let facilityChanged = false;

function renderFacilityExisting() {
    facilityExisting.innerHTML = facilityPhotos.map((p, i) => `
        <div class="fp-row">
            <img src="${safe(p.url)}" alt="">
            <input data-fp-label="${i}" value="${safe(p.label || '')}" list="facilityNames" placeholder="Nama fasilitas" maxlength="60" aria-label="Nama fasilitas">
            <button type="button" class="btn btn-outline" data-fp-del="${i}">Hapus</button>
        </div>`).join('');

    facilityExisting.querySelectorAll('[data-fp-label]').forEach(input => {
        input.oninput = () => {
            facilityPhotos[Number(input.dataset.fpLabel)].label = input.value;
            facilityChanged = true;
        };
    });
    facilityExisting.querySelectorAll('[data-fp-del]').forEach(button => {
        button.onclick = () => {
            facilityPhotos.splice(Number(button.dataset.fpDel), 1);
            facilityChanged = true;
            renderFacilityExisting();
        };
    });
}

function resetFacility() {
    facilityPhotos = [];
    facilityChanged = false;
    facilityExisting.innerHTML = '';
    facilityNew.innerHTML = '';
    facilityFilesInput.value = '';
}

facilityFilesInput.onchange = () => {
    const files = Array.from(facilityFilesInput.files || []);
    facilityNew.innerHTML = files.map((file, i) => `
        <div class="fp-row">
            <img src="${URL.createObjectURL(file)}" alt="">
            <input data-fp-new="${i}" list="facilityNames" placeholder="Nama fasilitas (mis. Toilet)" maxlength="60" aria-label="Nama fasilitas untuk ${safe(file.name)}">
        </div>`).join('');
};

async function uploadFile(file, folder = '') {
    if (file.size > 5 * 1024 * 1024) {
        throw new Error(`Foto "${file.name}" melebihi 5 MB.`);
    }
    if (!file.type.startsWith('image/')) {
        throw new Error(`File "${file.name}" bukan gambar.`);
    }
    const ext = ((file.name.split('.').pop() || 'jpg').toLowerCase()).replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `${folder}${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    return data.publicUrl;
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
    mapsUrlInput.value = destination.maps_url || '';
    waInput.value = destination.whatsapp || '';

    resetFacility();
    facilityPhotos = (Array.isArray(destination.facility_photos) ? destination.facility_photos : [])
        .filter(p => p && /^https?:\/\//i.test(p.url || ''))
        .map(p => ({ url: p.url, label: p.label || '' }));
    renderFacilityExisting();
    updateFacilityNames();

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
    resetFacility();
};

// ===============================
// TAMBAH / UPDATE DESTINASI
// ===============================
form.onsubmit = async event => {
    event.preventDefault();

    saveButton.disabled = true;
    formMsg.textContent = 'Menyimpan...';

    try {
        const pastedMap = mapsUrlInput.value.trim();
        if (pastedMap) {
            let parsedMap;
            try { parsedMap = new URL(pastedMap); } catch { throw new Error('Link Google Maps tidak valid. Tempel link lengkap dari tombol Bagikan.'); }
            if (!['https:', 'http:'].includes(parsedMap.protocol) || !/(google\.[^/]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(parsedMap.hostname + parsedMap.pathname)) {
                throw new Error('Masukkan link Google Maps yang disalin dari fitur Bagikan.');
            }
        }
        let image_url = null;
        const files = Array.from(photoInput.files || []);
        const uploadedUrls = [];

        // ===============================
        // UPLOAD FOTO GALERI
        // ===============================
        for (const file of files) {
            if (file.size > 5 * 1024 * 1024) {
                throw new Error(`Foto "${file.name}" melebihi 5 MB.`);
            }
            if (!file.type.startsWith('image/')) {
                throw new Error(`File "${file.name}" bukan gambar.`);
            }

            const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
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

            uploadedUrls.push(data.publicUrl);
        }

        if (uploadedUrls.length) image_url = uploadedUrls[0];

        // ===============================
        // UPLOAD FOTO FASILITAS
        // ===============================
        const facilityFiles = Array.from(facilityFilesInput.files || []);
        if (facilityPhotos.length + facilityFiles.length > MAX_FACILITY_PHOTOS) {
            throw new Error(`Maksimal ${MAX_FACILITY_PHOTOS} foto fasilitas per destinasi.`);
        }
        const newFacility = [];
        for (const [i, file] of facilityFiles.entries()) {
            const url = await uploadFile(file, 'fasilitas/');
            const label = (facilityNew.querySelector(`[data-fp-new="${i}"]`)?.value || '').trim();
            newFacility.push({ url, label });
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
            maps_url: mapsUrlInput.value.trim() || null,
            whatsapp: waInput.value.trim() || null
        };

        if (facilityChanged || newFacility.length) {
            record.facility_photos = [...facilityPhotos, ...newFacility]
                .map(p => ({ url: p.url, label: (p.label || '').trim() }));
        }

        if (image_url) {
            record.image_url = image_url;
            record.gallery_urls = uploadedUrls;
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

        formMsg.textContent = 'Berhasil menyimpan data destinasi.';

        form.reset();
        resetFacility();
        editId.value = '';
        cancelButton.hidden = true;
        saveButton.textContent = 'Simpan destinasi';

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
