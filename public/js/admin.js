// Admin dashboard and book issue/return logic

let books = [];
let booksLoaded = false;

const booksGroupedContainer = document.getElementById("booksGroupedContainer");
const issuedBooksContainer = document.getElementById("issuedBooksContainer");
const loader = document.getElementById("loader");
const issueModal = document.getElementById("issueModal");
const bookIdInput = document.getElementById("bookId");
const studentNameInput = document.getElementById("studentName");
const studentIdInput = document.getElementById("studentId");

async function fetchBooks() {
  loader.classList.remove("hidden");
  booksGroupedContainer.classList.add("hidden");
  const res = await fetch("/api/books");
  books = await res.json();
  booksLoaded = true;
  displayBooksGrouped();
  loader.classList.add("hidden");
  booksGroupedContainer.classList.remove("hidden");
}

function displayBooksGrouped(filteredBooks = null) {
  const bookList = filteredBooks || books;
  const grouped = {};
  bookList.forEach(book => {
    const sem = book.semester || "Unknown";
    if (!grouped[sem]) grouped[sem] = [];
    grouped[sem].push(book);
  });
  booksGroupedContainer.innerHTML = "";
  for (const [semester, bookArr] of Object.entries(grouped)) {
    const section = document.createElement("div");
    section.className = "mb-10";
    section.innerHTML = `<h3 class="text-xl font-bold mb-4 text-blue-700">${semester} Semester</h3>`;
    const grid = document.createElement("div");
    grid.className = "grid sm:grid-cols-2 md:grid-cols-3 gap-6";
    bookArr.forEach(book => {
      const card = document.createElement("div");
      card.className = "bg-white p-4 rounded shadow transition hover:shadow-lg";
      card.innerHTML = `
        <div class="flex items-center gap-3 mb-2">
          <span class="inline-block text-3xl text-blue-500">📘</span>
          <h4 class="text-lg font-semibold">${book.title}</h4>
        </div>
        <p class="text-sm text-gray-600 mb-2">Author: ${book.author}</p>
        ${isLoggedIn ? `
          <button onclick="openModal('${book._id}')" class="mt-3 bg-green-600 text-white px-3 py-1 rounded shadow hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400 transition">
            <span class="mr-1">➕</span> Issue
          </button>
        ` : ''}
      `;
      grid.appendChild(card);
    });
    section.appendChild(grid);
    booksGroupedContainer.appendChild(section);
  }
}

function openModal(bookId) {
  bookIdInput.value = bookId;
  issueModal.classList.remove("hidden");
}

function closeModal() {
  issueModal.classList.add("hidden");
  studentNameInput.value = "";
  studentIdInput.value = "";
}

function showTab(tabId) {
  document.getElementById("booksTab").classList.add("hidden");
  document.getElementById("dashboardTab").classList.add("hidden");
  document.getElementById("studentPortal").classList.add("hidden");
  document.getElementById("availableBooksSection").classList.add("hidden");

  if (tabId === "availableBooksSection") {
    if (isLoggedIn) {
      showToast("Available Books are only for students.", "error");
      return;
    }
    if (currentStudent && currentStudent.studentId) {
      document.getElementById("availableBooksSection").classList.remove("hidden");
      fetchAvailableBooks();
    }
    return;
  }

  if (tabId === "dashboardTab") {
    if (!isLoggedIn) {
      document.getElementById("loginModal").classList.remove("hidden");
      return;
    }
    if (currentStudent && currentStudent.studentId) {
      showToast("Dashboard is only for admin.", "error");
      return;
    }
    document.getElementById("dashboardTab").classList.remove("hidden");
    fetchIssuedBooks();
  } else if (tabId === "booksTab") {
    document.getElementById("booksTab").classList.remove("hidden");
    fetchBooks();
  } else if (tabId === "studentPortal") {
    document.getElementById("studentPortal").classList.remove("hidden");
    loadStudentBooks();
    loadStudentBorrowed();
  }
}

async function fetchIssuedBooks() {
  try {
    const res = await fetch('/api/issue');
    if (!res.ok) throw new Error('Failed to fetch issued books');
    const issuedBooks = await res.json();
    issuedBooksContainer.innerHTML = '';

    // Dashboard summary
    const totalIssued = issuedBooks.length;
    const totalReturned = issuedBooks.filter(b => b.returned).length;
    const totalOverdue = issuedBooks.filter(b => !b.returned && calculateFine(b.issuedAt, b.dueAt, b.returned) > 0).length;
    document.getElementById('dashboardSummary').innerHTML = `
      <div class="bg-blue-100 border-l-4 border-blue-500 p-4 rounded shadow flex flex-col items-center">
        <span class="text-2xl">📚</span>
        <div class="text-lg font-bold">${totalIssued}</div>
        <div class="text-sm text-blue-700">Total Issued</div>
      </div>
      <div class="bg-green-100 border-l-4 border-green-500 p-4 rounded shadow flex flex-col items-center">
        <span class="text-2xl">✅</span>
        <div class="text-lg font-bold">${totalReturned}</div>
        <div class="text-sm text-green-700">Returned</div>
      </div>
      <div class="bg-red-100 border-l-4 border-red-500 p-4 rounded shadow flex flex-col items-center">
        <span class="text-2xl">⚠️</span>
        <div class="text-lg font-bold">${totalOverdue}</div>
        <div class="text-sm text-red-700">Overdue</div>
      </div>
    `;

    issuedBooks.forEach(entry => {
      const issuedDate = new Date(entry.issuedAt);
      const dueDate = new Date(issuedDate);
      dueDate.setDate(issuedDate.getDate() + 7);
      const fine = calculateFine(entry.issuedAt, dueDate, entry.returned);
      const overdue = fine > 0 && !entry.returned;
      const returned = entry.returned;
      let borderColor = overdue ? 'border-red-400 bg-red-50' : returned ? 'border-green-400 bg-green-50' : 'border-blue-400 bg-blue-50';
      let icon = overdue ? '⚠️' : returned ? '✅' : '📘';
      const card = document.createElement('div');
      card.className = `p-6 rounded shadow mb-4 border-l-8 ${borderColor}`;
      card.innerHTML = `
        <div class="flex flex-col h-full">
          <div class="flex items-center gap-2 mb-2">
            <span class="text-2xl">${icon}</span>
            <strong class="text-lg text-blue-800">${entry.book?.title || 'Unknown Book'}</strong>
          </div>
          <p class="text-sm text-gray-600 mb-1">Author: ${entry.book?.author || 'N/A'}</p>
          <p class="text-sm text-gray-700 mb-1">Student: <span class="font-semibold">${entry.studentName}</span> <span class="text-xs text-gray-500">(${entry.studentId})</span></p>
          <p class="text-xs text-gray-500 mb-1">Issued: ${issuedDate.toLocaleDateString()}</p>
          <p class="text-xs text-gray-500 mb-1">Due: ${dueDate.toLocaleDateString()}</p>
          ${overdue ? `<p class='text-xs text-red-600 font-bold'>Overdue! Fine: ₹${fine}</p>` : ''}
          ${returned ? `<p class='text-xs text-green-700 font-bold'>Returned</p><button class="mt-3 bg-red-500 text-white px-4 py-2 rounded shadow hover:bg-red-600" onclick="deleteIssuedBook('${entry._id}')">Delete</button>` : ''}
          ${!returned ? `<button class="mt-3 bg-yellow-500 text-white px-4 py-2 rounded shadow hover:bg-yellow-600" onclick="returnBook('${entry._id}')">Return</button>` : ''}
        </div>
      `;
      issuedBooksContainer.appendChild(card);
    });

    // --- Available Slots Table (Admin) ---
    // Group issued books by student
    const maxSlots = 3;
    const studentsMap = {};
    issuedBooks.forEach(entry => {
      if (!studentsMap[entry.studentId]) {
        studentsMap[entry.studentId] = {
          studentName: entry.studentName,
          studentId: entry.studentId,
          borrowed: 0
        };
      }
      if (!entry.returned) {
        studentsMap[entry.studentId].borrowed++;
      }
    });
    // Render table
    const tableRows = Object.values(studentsMap).map(s => `
      <tr>
        <td class="border px-4 py-2">${s.studentName}</td>
        <td class="border px-4 py-2">${s.studentId}</td>
        <td class="border px-4 py-2 text-center">${maxSlots - s.borrowed}</td>
      </tr>
    `).join('');
    const tableHtml = `
      <table class="min-w-full bg-white border rounded">
        <thead>
          <tr>
            <th class="px-4 py-2 border">Student Name</th>
            <th class="px-4 py-2 border">Student ID</th>
            <th class="px-4 py-2 border">Available Slots</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    `;
    document.getElementById('adminAvailableSlotsTable').innerHTML = tableRows ? tableHtml : '<div class="text-gray-500">No students with issued books yet.</div>';
  } catch (err) {
    console.error('Error fetching issued books:', err);
    issuedBooksContainer.innerHTML = '<div class="text-red-600">Failed to load issued books. Please try again later.</div>';
  }
}

async function returnBook(issueId) {
  try {
    const res = await fetch(`/api/issue/${issueId}/return`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('Failed to return book');
    showToast('Book returned successfully!', 'success');
    fetchIssuedBooks();
  } catch (err) {
    showToast('Error returning book', 'error');
    console.error('Return book error:', err);
  }
}

// Delete issued book (only for returned books)
async function deleteIssuedBook(issueId) {
  if (!confirm('Are you sure you want to delete this record?')) return;
  try {
    const res = await fetch(`/api/issue/${issueId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });
    let data = {};
    const contentType = res.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await res.json();
    } else {
      const text = await res.text();
      throw new Error('Server error: ' + text);
    }
    if (!res.ok) throw new Error(data.error || 'Failed to delete record');
    showToast('Record deleted!', 'success');
    fetchIssuedBooks();
  } catch (err) {
    showToast('Error deleting record: ' + (err.message || err), 'error');
    console.error('Delete issued book error:', err);
  }
}
window.deleteIssuedBook = deleteIssuedBook;

window.fetchAvailableBooks = fetchAvailableBooks;
