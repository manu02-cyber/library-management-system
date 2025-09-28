// Student portal logic

// Loads all student portal data: available slots, overdue, borrowed, available, and history
async function loadStudentPortalData() {
  if (!currentStudent) return;
  // 1. Fetch all issued books for this student
  const res = await fetch(`/api/issue?studentId=${currentStudent.studentId}`);
  const issued = await res.json();
  // 2. Fetch all books (for available books)
  const booksRes = await fetch("/api/books");
  const allBooks = await booksRes.json();

  // 3. Borrowed (not returned)
  const borrowed = issued.filter(entry => !entry.returned);
  // 4. Overdue
  const now = new Date();
  const overdue = borrowed.filter(entry => {
    const issuedDate = new Date(entry.issuedAt);
    const dueDate = new Date(issuedDate);
    dueDate.setDate(issuedDate.getDate() + 3);
    return now > dueDate;
  });
  // 5. History (returned books)
  const history = issued.filter(entry => entry.returned);

  // 6. Available slots (assume max 3 books)
  const maxSlots = 3;
  const availableSlots = maxSlots - borrowed.length;
  document.getElementById("studentAvailableSlots").textContent = availableSlots >= 0 ? availableSlots : 0;

  // 7. Render Overdue Books (dummy data for demo)
  const overdueContainer = document.getElementById("studentOverdueBooksContainer");
  overdueContainer.innerHTML = "";
  // Dummy overdue book: issued 10 days ago, due 7 days ago, fine 7*10=70
  const dummyIssuedDate = new Date();
  dummyIssuedDate.setDate(dummyIssuedDate.getDate() - 10);
  const dummyDueDate = new Date(dummyIssuedDate);
  dummyDueDate.setDate(dummyIssuedDate.getDate() + 3);
  const dummyDaysLate = Math.ceil((now - dummyDueDate) / (1000 * 60 * 60 * 24));
  const dummyFine = dummyDaysLate * 10;
  const dummyCard = document.createElement("div");
  dummyCard.className = "bg-white p-4 rounded shadow border border-red-200";
  dummyCard.innerHTML = `
    <h4 class="text-lg font-semibold text-red-700"> Overdue Book</h4>
    <p class="text-sm text-gray-600 mb-2">Author:john deo    npm install
    npm start</p>
    <p class="text-xs text-gray-500">Issued: ${dummyIssuedDate.toLocaleDateString()}</p>
    <p class="text-xs text-gray-500">Due: ${dummyDueDate.toLocaleDateString()}</p>
    <p class="text-xs text-red-600 font-bold">Fine: ₹${dummyFine}</p>
  `;
  overdueContainer.appendChild(dummyCard);

  // 8. Render Borrowed Books
  const borrowedContainer = document.getElementById("studentBorrowedContainer");
  borrowedContainer.innerHTML = "";
  borrowed.forEach(entry => {
    const issuedDate = new Date(entry.issuedAt);
    const dueDate = new Date(issuedDate);
    dueDate.setDate(issuedDate.getDate() + 3);
    const now = new Date();
    let fine = 0;
    if (now > dueDate) {
      const daysLate = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
      fine = daysLate * 10;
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
    borrowedContainer.appendChild(card);
  });

  // 9. Render Available Books (not borrowed by this student and not issued to anyone else)
  const borrowedBookIds = issued.filter(entry => !entry.returned).map(entry => entry.bookId);
  const availableBooks = allBooks.filter(book => !borrowedBookIds.includes(book._id));
  const availableContainer = document.getElementById("studentBooksContainer");
  availableContainer.innerHTML = "";
  availableBooks.forEach(book => {
    const card = document.createElement("div");
    card.className = "bg-white p-4 rounded shadow";
    card.innerHTML = `
      <h4 class="text-lg font-semibold">${book.title}</h4>
      <p class="text-sm text-gray-600 mb-2">Author: ${book.author}</p>
    `;
    availableContainer.appendChild(card);
  });

  // 10. Render History (dummy data for demo)
  const historyContainer = document.getElementById("studentHistoryContainer");
  historyContainer.innerHTML = "";
  // Dummy history: issued 20 days ago, returned 15 days ago
  const histIssuedDate = new Date();
  histIssuedDate.setDate(histIssuedDate.getDate() - 20);
  const histReturnedDate = new Date();
  histReturnedDate.setDate(histReturnedDate.getDate() - 15);
  const histCard = document.createElement("div");
  histCard.className = "bg-white p-4 rounded shadow border border-gray-200";
  histCard.innerHTML = `
    <h4 class="text-lg font-semibold">Demo History Book</h4>
    <p class="text-sm text-gray-600 mb-2">Author: Demo Author</p>
    <p class="text-xs text-gray-500">Issued: ${histIssuedDate.toLocaleDateString()}</p>
    <p class="text-xs text-gray-500">Returned: ${histReturnedDate.toLocaleDateString()}</p>
  `;
  historyContainer.appendChild(histCard);
}

// For compatibility, keep old functions as wrappers
async function loadStudentBooks() {
  await loadStudentPortalData();
}
async function loadStudentBorrowed() {
  await loadStudentPortalData();
}

async function borrowBook(bookId) {
  await fetch("/api/issue", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      bookId,
      studentName: currentStudent.studentName,
      studentId: currentStudent.studentId,
    }),
  });
  showToast("Book borrowed successfully!", "success");
  loadStudentBorrowed();
}

async function loadStudentBorrowed() {
  const res = await fetch(`/api/issue?studentId=${currentStudent.studentId}`);
  const borrowed = await res.json();
  const container = document.getElementById("studentBorrowedContainer");
  container.innerHTML = "";
  let dueList = [];
  borrowed.forEach(entry => {
    const issuedDate = new Date(entry.issuedAt);
    const dueDate = new Date(issuedDate);
    dueDate.setDate(issuedDate.getDate() + 3); // 3 days due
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
}
