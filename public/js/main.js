// Main entry point: window.onload, event listeners, and initialization

window.onload = async () => {
  await fetchAvailableBooks();
  document.getElementById("welcomeModal").classList.remove("hidden");
  document.getElementById("studentPortal").classList.add("hidden");
  document.getElementById("booksTab").classList.add("hidden");
  document.getElementById("dashboardTab").classList.add("hidden");
  document.getElementById("availableBooksSection").classList.add("hidden");
  updateNavbarButtons();
};

document.getElementById("dashboardTabBtn").onclick = function() {
  showTab('dashboardTab');
};
document.getElementById("booksTabBtn").onclick = function() {
  showTab('booksTab');
};

function showStudentLogin() {
  document.getElementById("welcomeContent").style.display = "none";
  document.getElementById("studentLoginFormContainer").style.display = "block";
  document.getElementById("adminLoginFormContainer").style.display = "none";
}

function showAdminLogin() {
  document.getElementById("welcomeContent").style.display = "none";
  document.getElementById("studentLoginFormContainer").style.display = "none";
  document.getElementById("adminLoginFormContainer").style.display = "block";
}

window.showStudentLogin = showStudentLogin;
window.showAdminLogin = showAdminLogin;

// --- LOGIN FORM HANDLERS ---
window.addEventListener('DOMContentLoaded', () => {
  // Make studentsList available globally for admin.js
  if (typeof studentsList !== 'undefined') {
    window.studentsList = studentsList;
  }
  // Student Login
  document.getElementById("studentLoginForm").onsubmit = function(e) {
    e.preventDefault();
    const id = document.getElementById("studentLoginId").value.trim();
    const name = document.getElementById("studentLoginName").value.trim().toUpperCase();
    const found = studentsList.find(s => s.id === id && s.name.toUpperCase() === name);
    if (found) {
      currentStudent = { studentId: id, studentName: found.name };
      document.getElementById("studentLoginError").classList.add("hidden");
      document.getElementById("welcomeModal").classList.add("hidden");
      document.getElementById("studentPortal").classList.remove("hidden");
      document.getElementById("studentNameDisplay").textContent = found.name;
      if (typeof loadStudentPortalData === 'function') {
        loadStudentPortalData();
      }
      updateNavbarButtons();
    } else {
      document.getElementById("studentLoginError").classList.remove("hidden");
    }
  };

  // Admin Login
  document.querySelector("#adminLoginFormContainer form").onsubmit = async function(e) {
    e.preventDefault();
    const username = document.getElementById("loginUser").value.trim();
    const password = document.getElementById("loginPass").value.trim();
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      isLoggedIn = true;
      document.getElementById("loginError").classList.add("hidden");
      document.getElementById("welcomeModal").classList.add("hidden");
      document.getElementById("booksTab").classList.remove("hidden");
      document.getElementById("dashboardTab").classList.remove("hidden");
      showTab('booksTab'); // Show Books to Issue first after admin login
      updateNavbarButtons();
    } else {
      document.getElementById("loginError").classList.remove("hidden");
    }
  };

  // Show/hide navbar buttons based on login state
  function updateNavbarButtons() {
    const booksTabBtn = document.getElementById("booksTabBtn");
    const dashboardTabBtn = document.getElementById("dashboardTabBtn");
    if (isLoggedIn) {
      booksTabBtn.classList.remove("hidden");
      dashboardTabBtn.classList.remove("hidden");
    } else {
      booksTabBtn.classList.add("hidden");
      dashboardTabBtn.classList.add("hidden");
    }
  }

  // Handle book issue: after issuing, show dashboard
  const issueForm = document.getElementById('issueForm');
  if (issueForm) {
    issueForm.onsubmit = async function(e) {
      e.preventDefault();
      const bookId = document.getElementById('bookId').value;
      const studentId = document.getElementById('studentId').value.trim();
      const studentName = document.getElementById('studentName').value.trim();
      // Validate student ID and name
      const found = studentsList.find(s => s.id === studentId && s.name.toUpperCase() === studentName.toUpperCase());
      if (!found) {
        showToast('Invalid student ID or name. Please check and try again.', 'error');
        return;
      }
      await fetch('/api/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, studentId, studentName })
      });
      closeModal();
      showTab('dashboardTab'); // Switch to dashboard after issuing
    };
  }
});
