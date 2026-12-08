const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

function syncTheme() {
  const dark = root.dataset.theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? "#1a1625" : "#f8f8f5";
}

syncTheme();
themeToggle.hidden = false;
themeToggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("portfolio-theme", root.dataset.theme);
  } catch {
    // The theme still works when storage is unavailable.
  }
  syncTheme();
});

const mobileMenu = document.getElementById("mobileMenu");
const menuSummary = mobileMenu.querySelector("summary");

mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.open = false;
  });
});

mobileMenu.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu.open) {
    mobileMenu.open = false;
    menuSummary.focus();
  }
});

document.addEventListener("click", (event) => {
  if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
});

const projectType = document.getElementById("projectType");
document.querySelectorAll("[data-project]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    projectType.value = link.dataset.project;
  });
});

const copyEmail = document.getElementById("copyEmail");
if (navigator.clipboard?.writeText) {
  const copyStatus = document.getElementById("copyStatus");
  let resetCopyLabel;
  copyEmail.hidden = false;
  copyEmail.addEventListener("click", async () => {
    clearTimeout(resetCopyLabel);
    try {
      await navigator.clipboard.writeText(copyEmail.dataset.email);
      copyEmail.textContent = "Copied";
      copyStatus.textContent = "Email address copied";
    } catch {
      copyEmail.textContent = "Couldn’t copy";
      copyStatus.textContent = "Copy failed. You can select the email address above.";
    }
    resetCopyLabel = setTimeout(() => {
      copyEmail.textContent = "Copy email";
      copyStatus.textContent = "";
    }, 2500);
  });
}

const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitButton = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  submitButton.disabled = true;
  formStatus.dataset.state = "pending";
  formStatus.textContent = "Sending your inquiry…";

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("Inquiry was rejected");
    form.reset();
    formStatus.dataset.state = "success";
    formStatus.textContent = "Thanks, your inquiry was sent.";
  } catch {
    formStatus.dataset.state = "error";
    formStatus.textContent = "Your inquiry couldn’t be sent. Please try again or use the email address above.";
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById("year").textContent = new Date().getFullYear();
