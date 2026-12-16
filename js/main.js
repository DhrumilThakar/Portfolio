const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

function syncTheme() {
  const dark = root.dataset.theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? "#111211" : "#f2f2eb";
}

syncTheme();
themeToggle.hidden = false;
themeToggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("portfolio-terminal-theme", root.dataset.theme);
  } catch {
    // The theme still works when storage is unavailable.
  }
  syncTheme();
});

const inquiry = document.getElementById("inquiry");
const projectType = document.getElementById("projectType");
document.querySelectorAll("[data-project]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    inquiry.open = true;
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
const submitInquiry = form.querySelector('[type="submit"]');
const draftActions = document.getElementById("draftActions");
const draftLink = document.getElementById("draftLink");
const draftText = document.getElementById("draftText");
const copyDraft = document.getElementById("copyDraft");
const contactAddress = document.querySelector(".contact-email").getAttribute("href");

function showInquiryDraft(fields) {
  const project = fields.projectType;
  const body = [
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Project type: ${project}`,
    "",
    fields.message,
  ].join("\n");
  const params = new URLSearchParams({
    subject: `Portfolio inquiry — ${project}`,
    body: body.replace(/\r?\n/g, "\r\n"),
  });
  draftLink.href = `${contactAddress}?${params.toString().replace(/\+/g, "%20")}`;
  draftText.value = body;
  draftActions.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitInquiry.disabled) return;

  const fields = Object.fromEntries(new FormData(form));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  submitInquiry.disabled = true;
  draftActions.hidden = true;
  formStatus.textContent = "Sending your inquiry…";

  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(fields),
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) throw new Error("Inquiry delivery unconfirmed");

    const current = new FormData(form);
    const unchanged = Object.entries(fields).every(([name, value]) => current.get(name) === value);
    if (unchanged) form.reset();
    formStatus.textContent = unchanged
      ? "Thanks, your project inquiry was sent."
      : "Your inquiry was sent. New edits are still in the form.";
  } catch {
    showInquiryDraft(fields);
    formStatus.textContent = "I couldn’t confirm delivery. Try again or open an email draft.";
  } finally {
    clearTimeout(timeout);
    submitInquiry.disabled = false;
  }
});

form.addEventListener("input", () => {
  draftActions.hidden = true;
  if (!submitInquiry.disabled) formStatus.textContent = "";
});

if (navigator.clipboard?.writeText) {
  copyDraft.hidden = false;
  copyDraft.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(draftText.value);
      formStatus.textContent = "Inquiry copied. Paste it into an email to Dhrumil.";
    } catch {
      draftText.select();
      formStatus.textContent = "Copy the selected text and paste it into your email app.";
    }
  });
}

document.getElementById("year").textContent = new Date().getFullYear();
