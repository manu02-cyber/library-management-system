// Search bar and search logic

document.getElementById("searchInput").addEventListener("input", function() {
  const query = searchInput.value.trim().toLowerCase();
  if (currentStudent && currentStudent.studentId) {
    studentSearch(query);
  } else {
    liveBookSearch();
  }
});
document.getElementById("searchInput").addEventListener("keydown", function(e) {
  if (e.key === "Enter") {
    handleSearch();
  }
});
document.getElementById("searchButton").addEventListener("click", handleSearch);

async function studentSearch(query) {
  // Filter available books
  const res = await fetch('/api/books');
  const allBooks = await res.json();
  const filteredBooks = allBooks.filter(book =>
    (book.title && book.title.toLowerCase().includes(query)) ||
    (book.author && book.author.toLowerCase().includes(query))
  );
  const availableContainer = document.getElementById('studentBooksContainer');
  availableContainer.innerHTML = '';
  filteredBooks.forEach(book => {
    const card = document.createElement('div');
    card.className = 'bg-white p-4 rounded shadow';
    card.innerHTML = `
      <h4 class="text-lg font-semibold">${book.title}</h4>
      <p class="text-sm text-gray-600 mb-2">Author: ${book.author}</p>
    `;
    availableContainer.appendChild(card);
  });
  if (filteredBooks.length === 0) {
    availableContainer.innerHTML = "<div class='text-gray-500'>No books found.</div>";
  }

  // Filter borrowed books
  const borrowedRes = await fetch(`/api/issue?studentId=${currentStudent.studentId}`);
  const borrowed = await borrowedRes.json();
  const filteredBorrowed = borrowed.filter(entry =>
    (entry.book?.title || '').toLowerCase().includes(query) ||
    (entry.book?.author || '').toLowerCase().includes(query)
  );
  const borrowedContainer = document.getElementById('studentBorrowedContainer');
  borrowedContainer.innerHTML = '';
  filteredBorrowed.forEach(entry => {
    const issuedDate = new Date(entry.issuedAt);
    const dueDate = new Date(issuedDate);
    dueDate.setDate(issuedDate.getDate() + 3);
    const now = new Date();
    let fine = 0;
    if (now > dueDate && !entry.returned) {
      const daysLate = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
      fine = daysLate * 10;
    }
    const card = document.createElement('div');
    card.className = 'bg-white p-4 rounded shadow';
    card.innerHTML = `
      <h4 class="text-lg font-semibold">${entry.book?.title || 'Unknown Book'}</h4>
      <p class="text-sm text-gray-600 mb-2">Author: ${entry.book?.author || 'N/A'}</p>
      <p class="text-xs text-gray-500">Issued: ${issuedDate.toLocaleDateString()}</p>
      <p class="text-xs text-gray-500">Due: ${dueDate.toLocaleDateString()}</p>
      ${fine > 0 ? `<p class='text-xs text-red-600 font-bold'>Fine: ₹${fine}</p>` : ''}
    `;
    borrowedContainer.appendChild(card);
  });
  if (filteredBorrowed.length === 0) {
    borrowedContainer.innerHTML = "<div class='text-gray-500'>No borrowed books found.</div>";
  }
}

function liveBookSearch() {
  const query = searchInput.value.trim().toLowerCase();
  if (!booksLoaded) return;
  if (!query) {
    displayBooksGrouped();
    return;
  }
  // Filter by Book ID, Title, or Author (case-insensitive)
  const filteredBooks = books.filter(book => {
    return (
      (book._id && book._id.toLowerCase().includes(query)) ||
      (book.title && book.title.toLowerCase().includes(query)) ||
      (book.author && book.author.toLowerCase().includes(query))
    );
  });
  booksGroupedContainer.innerHTML = "";
  if (filteredBooks.length === 0) {
    booksGroupedContainer.innerHTML = "<div class='text-gray-500'>No books found.</div>";
    return;
  }
  // Group by semester as before
  const grouped = {};
  filteredBooks.forEach(book => {
    const sem = book.semester || "Unknown";
    if (!grouped[sem]) grouped[sem] = [];
    grouped[sem].push(book);
  });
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
          <h4 class="text-lg font-semibold">${highlightMatch(book.title, query)}</h4>
        </div>
        <p class="text-sm text-gray-600 mb-2">Author: ${highlightMatch(book.author || '', query)}</p>
        <p class="text-xs text-gray-500 mb-2">Book ID: ${highlightMatch(book._id || '', query)}</p>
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

async function handleSearch() {
  const query = searchInput.value.trim();
  document.getElementById("dashboardTab").classList.remove("hidden");
  document.getElementById("booksTab").classList.add("hidden");
  document.getElementById("studentPortal").classList.add("hidden");
  document.getElementById("availableBooksSection").classList.add("hidden");

  if (!query) {
    await fetchBooks();
    await fetchIssuedBooks();
    if (currentStudent) await loadStudentBorrowed();
    return;
  }

  // Search available books (by title or author)
  const booksRes = await fetch(`/api/books?search=${encodeURIComponent(query)}`);
  const filteredBooks = await booksRes.json();
  displayBooksGrouped(filteredBooks);

  let issuedBooks = [];
  if (currentStudent && currentStudent.studentId) {
    // Student: only their own issued books, filter by book title, student name, or student ID
    const issuedRes = await fetch(`/api/issue?studentId=${currentStudent.studentId}`);
    const allIssued = await issuedRes.json();
    issuedBooks = allIssued.filter(entry =>
      (entry.book?.title || "").toLowerCase().includes(query.toLowerCase()) ||
      (entry.studentName || "").toLowerCase().includes(query.toLowerCase()) ||
      (entry.studentId || "").toLowerCase().includes(query.toLowerCase())
    );
    // Dynamically update student borrowed books UI
    const container = document.getElementById("studentBorrowedContainer");
    container.innerHTML = "";
    let dueList = [];
    issuedBooks.forEach(entry => {
      const issuedDate = new Date(entry.issuedAt);
      const dueDate = new Date(issuedDate);
      dueDate.setDate(issuedDate.getDate() + 3);
      const now = new Date();
      let fine = 0;
      if (now > dueDate && !entry.returned) {
        const daysLate = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
        fine = daysLate * 10;
        dueList.push({ ...entry, dueDate, fine });
      }
      const card = document.createElement("div");
      card.className = "bg-white p-4 rounded shadow";
      card.innerHTML = `
        <h4 class="text-lg font-semibold">${entry.book?.title || "Unknown Book"}</h4>
        <p class="text-sm text-gray-600 mb-2">Author: ${entry.book?.author || "N/A"}</p>
        <p class="text-xs text-gray-500">Issued: ${issuedDate.toLocaleDateString()}</p>
        <p class="text-xs text-gray-500">Due: ${dueDate.toLocaleDateString()}</p>
        ${fine > 0 ? `<p class="text-xs text-red-600 font-bold">Fine: ₹${fine}</p>` : ""}
      `;
      container.appendChild(card);
    });
    // Show due notification
    const dueNotification = document.getElementById("studentDueNotification");
    if (dueList.length > 0) {
      dueNotification.innerHTML = `
        <div class="bg-yellow-100 border-l-4 border-yellow-500 p-4 rounded mb-4">
          <h4 class="font-bold text-yellow-800 mb-2">⚠️ You have overdue books!</h4>
          <ul class="list-disc pl-5">
            ${dueList.map(entry => `
              <li>
                <span class="font-semibold">${entry.book?.title || "Unknown Book"}</span>
                - Fine: ₹${entry.fine}
                (Due: ${entry.dueDate.toLocaleDateString()})
              </li>
            `).join("")}
          </ul>
        </div>
      `;
    } else {
      dueNotification.innerHTML = "";
    }
    document.getElementById("studentPortal").classList.remove("hidden");
    document.getElementById("dashboardTab").classList.add("hidden");
    document.getElementById("booksTab").classList.add("hidden");
    document.getElementById("availableBooksSection").classList.add("hidden");
    return;
  } else {
    // Admin: fetch all issued books and filter by book title, student name, or student ID
    const issuedRes = await fetch('/api/issue');
    const allIssued = await issuedRes.json();
    issuedBooks = allIssued.filter(entry =>
      (entry.book?.title || "").toLowerCase().includes(query.toLowerCase()) ||
      (entry.studentName || "").toLowerCase().includes(query.toLowerCase()) ||
      (entry.studentId || "").toLowerCase().includes(query.toLowerCase())
    );
  }

  issuedBooksContainer.innerHTML = "";
  if (issuedBooks.length === 0) {
    issuedBooksContainer.innerHTML = "<div class='text-gray-500 text-lg'>No issued books found.</div>";
    return;
  }
  let firstMatch = null;
  issuedBooks.forEach(entry => {
    const dueDate = new Date(entry.issuedAt);
    dueDate.setDate(dueDate.getDate() + 3); // 3 days due
    const now = new Date();
    let fine = 0;
    if (now > dueDate && !entry.returned) {
      const daysLate = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
      fine = daysLate * 10;
    }
    const card = document.createElement("div");
    card.className = "bg-white p-5 rounded shadow border-2 border-yellow-400 bg-yellow-50";
    card.setAttribute("data-issue-id", entry._id);
    const highlight = (text, query) =>
      query ? text.replace(new RegExp(`(${query})`, "gi"), '<span class="highlight">$1</span>') : text;
    card.innerHTML = `
      <h3 class="text-lg font-bold text-blue-700">${highlight(entry.book?.title || "Unknown Book", query)}</h3>
      <p class="text-sm text-gray-600">Author: ${highlight(entry.book?.author || "N/A", query)}</p>
      <p class="text-sm text-gray-700 mt-2">Issued To: <strong>${highlight(entry.studentName, query)}</strong> (${highlight(entry.studentId, query)})</p>
      <p class="text-xs text-gray-500 mt-1">Issued: ${new Date(entry.issuedAt).toLocaleDateString()}</p>
      <p class="text-xs text-gray-500">Due: ${dueDate.toLocaleDateString()}</p>
      ${fine > 0 ? `<p class="text-xs text-red-600 font-bold">Fine: ₹${fine}</p>` : ""}
      <button onclick="returnBook('${entry._id}')" class="mt-3 bg-yellow-500 text-white px-3 py-1 rounded shadow hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition">
        <span class="mr-1">↩️</span> Return
      </button>
      ${entry.returned ? `<button onclick="deleteEntry('${entry._id}')" class="mt-2 bg-red-600 text-white px-3 py-1 rounded shadow hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 transition"><span class="mr-1">🗑️</span> Delete</button>` : ""}
    `;
    issuedBooksContainer.appendChild(card);
    if (!firstMatch) firstMatch = card;
  });
  if (firstMatch) {
    const rect = firstMatch.getBoundingClientRect();
    const searchRect = searchInput.getBoundingClientRect();
    if (rect.top < searchRect.bottom || rect.bottom > window.innerHeight) {
      window.scrollTo({
        top: window.scrollY + rect.top - searchRect.height - 24,
        behavior: "smooth"
      });
    }
  }
}
