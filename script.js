const API_URL = 'http://localhost:3001/api/films';
const filmsTableBody = document.getElementById('filmsTableBody');
const filmModal = new bootstrap.Modal(document.getElementById('filmModal'));
const filmForm = document.getElementById('filmForm');
const filmIdInput = document.getElementById('filmId');
const modalTitle = document.getElementById('filmModalLabel');
const saveButton = document.getElementById('saveButton');
const alertMessage = document.getElementById('alertMessage');

// =======================================================
// === 1. READ (GET) - Mengambil Data ====================
// =======================================================
async function fetchFilms() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('Gagal memuat film: ' + response.statusText);
        }
        const films = await response.json();
        renderFilms(films);
    } catch (error) {
        console.error('Error fetching film:', error);
        filmTableBody.innerHTML = `<tr><td colspan="4" class="text-center text-danger">Gagal terhubung ke API: ${error.message}</td></tr>`;
    }
}
function renderFilms(films) {
    filmsTableBody.innerHTML = '';
    if (films.length === 0) {
        filmsTableBody.innerHTML = '<tr><td colspan="4" class="text-center">Belum ada data film.</td></tr>';
        return;
    }
    films.forEach(film => {
        const row = filmsTableBody.insertRow();
        row.insertCell().textContent = film.id_media;
        row.insertCell().textContent = film.judul;
        row.insertCell().textContent = film.tahun_rilis;
        row.insertCell().textContent = film.genre;
        const actionsCell = row.insertCell();
         // Tombol Edit
        const editBtn = document.createElement('button');
        editBtn.className = 'btn btn-sm btn-info me-2';
        editBtn.textContent = 'Edit';
        editBtn.onclick = () => prepareEdit(film.id_media, film.judul, film.tahun_rilis, film.genre);
        actionsCell.appendChild(editBtn);
        // Tombol Hapus
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-sm btn-danger';
        deleteBtn.textContent = 'Hapus';
        deleteBtn.onclick = () => deleteFilm(film.id_media, film.judul);
        actionsCell.appendChild(deleteBtn);
    });
}

// =======================================================
// === 2. CREATE & UPDATE (POST & PUT) ===================
// =======================================================
filmForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id_media = filmIdInput.value;
    const judul = document.getElementById('judul').value;
    const tahun_rilis = document.getElementById('tahun_rilis').value;
    const genre = document.getElementById('genre').value;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id_media}` : API_URL;
    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, author })
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Gagal menyimpan film.');
        }

        const actionText = id ? 'diperbarui' : 'ditambahkan';
        showAlert(`Film berhasil ${actionText}!`, 'success');

        filmModal.hide();
        fetchFilms(); // Muat ulang data
        filmForm.reset();
    } catch (error) {
        console.error('Error saat menyimpan film:', error);
        showAlert(`Gagal menyimpan film: ${error.message}`, 'danger');
    }
});
function prepareCreate() {
    modalTitle.textContent = 'Tambah Film Baru';
    saveButton.textContent = 'Tambah';
    filmIdInput.value = '';
    filmForm.reset();
}
function prepareEdit(id, judul, author) {
    modalTitle.textContent = 'Edit Film';
    saveButton.textContent = 'Perbarui';
    filmIdInput.value = id;
    document.getElementById('judul').value = judul;
    document.getElementById('tahun_rilis').value = tahun_rilis;
    document.getElementById('genre').value = genre;
    filmModal.show();
}

// =======================================================
// === 3. DELETE (DELETE) ================================
// =======================================================
async function deleteFilm(id_media, judul) {
    if (!confirm(`Yakin ingin menghapus film: "${judul}" (ID: ${id_media})?`)) {
        return;
    }
    try {
        const response = await fetch(`${API_URL}/${id_media}`, {
            method: 'DELETE'
        });
        if (response.status === 204) { 
            showAlert(`film "${judul}" berhasil dihapus.`, 'warning');
            fetchFilms(); 
        } else if (response.status === 404) {
            showAlert(`film dengan ID ${id} tidak ditemukan.`, 'danger');
        } else {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Gagal menghapus film.');
        }
    } catch (error) {
        console.error('Error saat menghapus film:', error);
        showAlert(`Gagal menghapus film: ${error.message}`, 'danger');
    }
}

// =======================================================
// === UTILITAS ==========================================
// =======================================================
function showAlert(message, type) {
    alertMessage.textContent = message;
    alertMessage.className = `alert alert-${type}`;
    alertMessage.classList.remove('d-none');
    setTimeout(() => {
        alertMessage.classList.add('d-none');
    }, 3000);
}
document.addEventListener('DOMContentLoaded', fetchFilms);
