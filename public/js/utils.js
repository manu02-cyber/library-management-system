// Utility functions (toast, fine calculation, highlight, etc.)
function showToast(message, type = "info") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `fixed bottom-6 right-6 px-4 py-2 rounded shadow-lg z-50 transition duration-300 ${
    type === "success"
      ? "bg-green-600 text-white"
      : type === "error"
      ? "bg-red-600 text-white"
      : "bg-blue-600 text-white"
  }`;
  toast.classList.remove("hidden");
  setTimeout(() => {
    toast.classList.add("hidden");
  }, 2000);
}

function calculateFine(issuedAt, dueAt, returned) {
  if (returned) return 0;
  const now = new Date();
  const dueDate = new Date(dueAt);
  if (now <= dueDate) return 0;
  const daysLate = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
  return daysLate * 10;
}

function highlightMatch(text, query) {
  if (!query) return text;
  return text.replace(new RegExp(`(${query})`, "gi"), '<span class="highlight">$1</span>');
}
