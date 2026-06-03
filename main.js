// Struktur Data dan Konstan
const books = [];
const RENDER_EVENT = 'render-book';
const SAVED_EVENT = 'saved-book';
const STORAGE_KEY = 'BOOKSHELF_APPS';
let searchQuery = ''; // Menyimpan kata kunci pencarian

// Fungsi untuk menghasilkan ID unik berdasarkan timestamp
function generateId() {
  return +new Date();
}

// Fungsi untuk membuat objek buku baru
function generateBookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year: Number(year), // Memastikan tipe data year adalah number
    isComplete
  };
}

// Fungsi untuk mencari buku berdasarkan ID
function findBook(bookId) {
  for (const bookItem of books) {
    if (bookItem.id === bookId) {
      return bookItem;
    }
  }
  return null;
}

// Fungsi untuk mencari index buku dalam array
function findBookIndex(bookId) {
  for (const index in books) {
    if (books[index].id === bookId) {
      return index;
    }
  }
  return -1;
}

// Mengecek dukungan Local Storage pada browser
function isStorageExist() {
  if (typeof (Storage) === undefined) {
    alert('Browser kamu tidak mendukung local storage');
    return false;
  }
  return true;
}

// Menyimpan data ke Local Storage
function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

// Memuat data dari Local Storage saat aplikasi pertama kali dibuka
function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (data !== null) {
    for (const book of data) {
      books.push(book);
    }
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
}

// Fungsi untuk merender elemen HTML setiap item buku (Wajib menggunakan data-testid)
function makeBook(bookObject) {
  const { id, title, author, year, isComplete } = bookObject;

  const textTitle = document.createElement('h3');
  textTitle.innerText = title;
  textTitle.setAttribute('data-testid', 'bookItemTitle');

  const textAuthor = document.createElement('p');
  textAuthor.innerText = `Penulis: ${author}`;
  textAuthor.setAttribute('data-testid', 'bookItemAuthor');

  const textYear = document.createElement('p');
  textYear.innerText = `Tahun: ${year}`;
  textYear.setAttribute('data-testid', 'bookItemYear');

  const buttonContainer = document.createElement('div');

  // Tombol Pindah Rak
  const toggleCompleteButton = document.createElement('button');
  toggleCompleteButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
  toggleCompleteButton.innerText = isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
  toggleCompleteButton.addEventListener('click', function () {
    if (isComplete) {
      undoBookFromCompleted(id);
    } else {
      addBookToCompleted(id);
    }
  });

  // Tombol Hapus
  const deleteButton = document.createElement('button');
  deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteButton.innerText = 'Hapus Buku';
  deleteButton.addEventListener('click', function () {
    removeBook(id);
  });

  // Tombol Edit (Kriteria Opsional 2)
  const editButton = document.createElement('button');
  editButton.setAttribute('data-testid', 'bookItemEditButton');
  editButton.innerText = 'Edit Buku';
  editButton.addEventListener('click', function () {
    editBook(id);
  });

  buttonContainer.append(toggleCompleteButton, deleteButton, editButton);

  // Container Buku Utama
  const container = document.createElement('div');
  container.setAttribute('data-bookid', id);
  container.setAttribute('data-testid', 'bookItem');
  container.append(textTitle, textAuthor, textYear, buttonContainer);

  return container;
}

// Logika menambah buku dari form
function addBook() {
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = document.getElementById('bookFormYear').value;
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  const generatedID = generateId();
  const bookObject = generateBookObject(generatedID, title, author, year, isComplete);
  books.push(bookObject);

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// Logika memindah ke rak "Selesai dibaca"
function addBookToCompleted(bookId) {
  const bookTarget = findBook(bookId);
  if (bookTarget == null) return;

  bookTarget.isComplete = true;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// Logika memindah ke rak "Belum selesai dibaca"
function undoBookFromCompleted(bookId) {
  const bookTarget = findBook(bookId);
  if (bookTarget == null) return;

  bookTarget.isComplete = false;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// Logika menghapus buku
function removeBook(bookId) {
  const bookTarget = findBookIndex(bookId);
  if (bookTarget === -1) return;

  books.splice(bookTarget, 1);
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// Logika mengedit buku via prompt browser
function editBook(bookId) {
  const bookTarget = findBook(bookId);
  if (bookTarget == null) return;

  const newTitle = prompt('Masukkan Judul Baru:', bookTarget.title);
  const newAuthor = prompt('Masukkan Penulis Baru:', bookTarget.author);
  const newYear = prompt('Masukkan Tahun Baru:', bookTarget.year);

  // Pastikan user tidak menekan 'Cancel' pada prompt
  if (newTitle !== null && newAuthor !== null && newYear !== null) {
    bookTarget.title = newTitle || bookTarget.title;
    bookTarget.author = newAuthor || bookTarget.author;
    bookTarget.year = Number(newYear) || bookTarget.year;

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
  }
}

// Event Listeners Utama
document.addEventListener('DOMContentLoaded', function () {
  const submitForm = document.getElementById('bookForm');
  submitForm.addEventListener('submit', function (event) {
    event.preventDefault();
    addBook();
    submitForm.reset(); // Mengosongkan form setelah input
  });

  // Fitur Pencarian (Kriteria Opsional 1)
  const searchForm = document.getElementById('searchBook');
  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    searchQuery = document.getElementById('searchBookTitle').value.toLowerCase();
    document.dispatchEvent(new Event(RENDER_EVENT));
  });

  if (isStorageExist()) {
    loadDataFromStorage();
  }
});

// Event Listener Render Data
document.addEventListener(RENDER_EVENT, function () {
  const uncompletedBookList = document.getElementById('incompleteBookList');
  const listCompleted = document.getElementById('completeBookList');

  // Bersihkan elemen sebelum dirender ulang
  uncompletedBookList.innerHTML = '';
  listCompleted.innerHTML = '';

  for (const bookItem of books) {
    // Melewatkan render jika tidak cocok dengan query pencarian
    if (searchQuery !== '' && !bookItem.title.toLowerCase().includes(searchQuery)) {
      continue;
    }

    const bookElement = makeBook(bookItem);
    if (!bookItem.isComplete) {
      uncompletedBookList.append(bookElement);
    } else {
      listCompleted.append(bookElement);
    }
  }
});