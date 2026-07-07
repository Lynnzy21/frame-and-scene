// ============================================
// Frame & Scene — Form Ulasan
// Validasi custom + penyimpanan localStorage
// ============================================

const STORAGE_KEY = 'frameScene_reviews';
const DRAFT_KEY = 'frameScene_reviewDraft';

const form = document.getElementById('review-form');
const nameInput = document.getElementById('reviewer-name');
const titleInput = document.getElementById('review-title');
const ratingSelect = document.getElementById('review-rating');
const textInput = document.getElementById('review-text');

const errorName = document.getElementById('error-name');
const errorTitle = document.getElementById('error-title');
const errorRating = document.getElementById('error-rating');
const errorText = document.getElementById('error-text');

const successMsg = document.getElementById('form-success');
const reviewList = document.getElementById('review-list');
const reviewEmpty = document.getElementById('review-empty');

// ── Helper: ambil data dari localStorage ──
function getReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Gagal membaca localStorage:', err);
    return [];
  }
}

// ── Helper: simpan data ke localStorage ──
function saveReviews(reviews) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    return true;
  } catch (err) {
    console.error('Gagal menyimpan ke localStorage:', err);
    return false;
  }
}

// ── Draft: simpan isian form yang BELUM disubmit, supaya tidak hilang saat refresh ──
function saveDraft() {
  const draft = {
    name: nameInput.value,
    title: titleInput.value,
    rating: ratingSelect.value,
    text: textInput.value
  };
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch (err) {
    console.error('Gagal menyimpan draft:', err);
  }
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    const draft = JSON.parse(raw);
    nameInput.value = draft.name || '';
    titleInput.value = draft.title || '';
    ratingSelect.value = draft.rating || '';
    textInput.value = draft.text || '';
  } catch (err) {
    console.error('Gagal memuat draft:', err);
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch (err) {
    console.error('Gagal menghapus draft:', err);
  }
}

// ── Helper: escape teks agar aman dirender sebagai HTML ──
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ── Render satu bintang rating jadi simbol ★ ──
function renderStars(rating) {
  const n = parseInt(rating, 10);
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

// ── Render semua ulasan ke halaman ──
// Bisa dipanggil dengan data langsung (setelah submit) atau tanpa argumen (baca dari localStorage)
function renderReviews(reviewsData) {
  const reviews = reviewsData || getReviews();

  // Hapus semua card lama (kecuali elemen "empty state")
  reviewList.querySelectorAll('.review-card').forEach(el => el.remove());

  if (reviews.length === 0) {
    reviewEmpty.style.display = 'block';
    return;
  }

  reviewEmpty.style.display = 'none';

  // Tampilkan yang terbaru duluan
  reviews.slice().reverse().forEach(review => {
    const card = document.createElement('div');
    card.className = 'review-card';
    card.innerHTML = `
      <div class="review-card-head">
        <h4>${escapeHTML(review.title)}</h4>
        <span class="review-stars">${renderStars(review.rating)}</span>
      </div>
      <p class="review-body">${escapeHTML(review.text)}</p>
      <p class="review-meta">— ${escapeHTML(review.name)} · ${escapeHTML(review.date)}</p>
    `;
    reviewList.appendChild(card);
  });
}

// ── Validasi tiap field, return pesan error atau '' jika valid ──
function validateName(value) {
  if (value.trim() === '') return 'Nama wajib diisi.';
  if (value.trim().length < 2) return 'Nama minimal 2 karakter.';
  return '';
}

function validateTitle(value) {
  if (value.trim() === '') return 'Judul film/foto wajib diisi.';
  return '';
}

function validateRating(value) {
  if (value === '') return 'Silakan pilih rating.';
  return '';
}

function validateReviewText(value) {
  if (value.trim() === '') return 'Ulasan wajib diisi.';
  if (value.trim().length < 10) return 'Ulasan minimal 10 karakter.';
  return '';
}

// ── Tampilkan / bersihkan pesan error pada satu field ──
function setFieldError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add('invalid');
  } else {
    inputEl.classList.remove('invalid');
  }
}

// ── Validasi real-time saat user mengetik / memilih ──
nameInput.addEventListener('input', () => {
  setFieldError(nameInput, errorName, validateName(nameInput.value));
  saveDraft();
});
titleInput.addEventListener('input', () => {
  setFieldError(titleInput, errorTitle, validateTitle(titleInput.value));
  saveDraft();
});
ratingSelect.addEventListener('change', () => {
  setFieldError(ratingSelect, errorRating, validateRating(ratingSelect.value));
  saveDraft();
});
textInput.addEventListener('input', () => {
  setFieldError(textInput, errorText, validateReviewText(textInput.value));
  saveDraft();
});

// ── Submit form ──
form.addEventListener('submit', function (e) {
  e.preventDefault();

  const nameError = validateName(nameInput.value);
  const titleError = validateTitle(titleInput.value);
  const ratingError = validateRating(ratingSelect.value);
  const textError = validateReviewText(textInput.value);

  setFieldError(nameInput, errorName, nameError);
  setFieldError(titleInput, errorTitle, titleError);
  setFieldError(ratingSelect, errorRating, ratingError);
  setFieldError(textInput, errorText, textError);

  const isValid = !nameError && !titleError && !ratingError && !textError;

  if (!isValid) {
    successMsg.textContent = '';
    return;
  }

  const newReview = {
    name: nameInput.value.trim(),
    title: titleInput.value.trim(),
    rating: ratingSelect.value,
    text: textInput.value.trim(),
    date: new Date().toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric'
    })
  };

  const reviews = getReviews();
  reviews.push(newReview);
  const saved = saveReviews(reviews);

  // Render langsung dari array yang baru di-push, tidak bergantung pada baca ulang localStorage
  renderReviews(reviews);

  form.reset();
  clearDraft();
  [nameInput, titleInput, ratingSelect, textInput].forEach(el => el.classList.remove('invalid'));
  [errorName, errorTitle, errorRating, errorText].forEach(el => el.textContent = '');

  if (saved) {
    successMsg.textContent = '✓ Ulasan berhasil dikirim, terima kasih!';
  } else {
    successMsg.textContent = '⚠ Ulasan ditampilkan, tapi localStorage di browser ini tidak tersedia sehingga tidak tersimpan permanen.';
  }
  setTimeout(() => { successMsg.textContent = ''; }, 5000);
});

// ── Saat halaman dimuat: pulihkan draft form + render ulasan yang sudah tersimpan ──
document.addEventListener('DOMContentLoaded', () => {
  loadDraft();
  renderReviews();
});