const commandForm = document.querySelector("#sessionCommand");
const commandInput = document.querySelector("#commandInput");
const commandOutput = document.querySelector("#sessionOutput");
const commands = {
  help: { text: "Try whoami, projects, experience, services, resume, github, contact, replay, or clear. Use the arrow keys to recall commands." },
  profile: { text: "Dhrumil Thakar · .NET Developer Intern at Meditab · freelance backend development from Ahmedabad, India." },
  work: { text: "Try the SignalR chat, live polling and shared-expense demos.", link: "#work", label: "Open project demos" },
  experience: { text: "I work on C# application logic, PostgreSQL data operations and troubleshooting across four healthcare products.", link: "#experience", label: "View Meditab experience" },
  services: { text: "I take on scoped .NET APIs, integrations, PostgreSQL tasks and fixes for existing applications.", link: "#services", label: "Explore freelance services" },
  resume: { text: "Download my résumé as a PDF.", link: "assets/Dhrumil_Thakar_Resume.pdf", label: "Download résumé" },
  github: { text: "Browse my public projects on GitHub.", link: "https://github.com/DhrumilThakar", label: "Open GitHub profile" },
  contact: { text: "Tell me the change you need, your stack and your target date.", link: "#contact", label: "Send a project inquiry" },
};

const aliases = { whoami: "profile", projects: "work", ls: "work" };
const history = [];
let historyIndex = 0;

function printCommand(command, response) {
  const row = document.createElement("li");
  const prompt = document.createElement("p");
  prompt.className = "prompt";
  prompt.textContent = `~$ ${command}`;
  const result = document.createElement("p");
  result.className = "response";
  result.textContent = response.text;
  row.append(prompt, result);

  if (response.link) {
    const link = document.createElement("a");
    link.href = response.link;
    link.textContent = response.label;
    const linkLine = document.createElement("p");
    linkLine.className = "response";
    linkLine.append(link);
    row.append(linkLine);
  }

  commandOutput.append(row);
  commandOutput.hidden = false;
  while (commandOutput.children.length > 8) commandOutput.firstElementChild.remove();
  commandOutput.scrollTop = commandOutput.scrollHeight;
}

commandForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const command = commandInput.value.trim().toLowerCase().replace(/^\/+/, "");
  if (!command) return;

  history.push(command);
  if (history.length > 30) history.shift();
  historyIndex = history.length;
  commandInput.value = "";

  if (command === "clear") {
    commandOutput.replaceChildren();
    commandOutput.hidden = true;
  } else if (command === "replay" && !motionPreference.matches) {
    typingToggle.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
    playTranscript();
    return;
  } else {
    const name = Object.hasOwn(aliases, command) ? aliases[command] : command;
    const response = name === "replay"
      ? { text: "Typing animation is off while reduced motion is enabled." }
      : Object.hasOwn(commands, name) ? commands[name] : { text: "Command not recognized. Type help for options." };
    printCommand(command, response);
  }
  commandInput.focus();
});

commandInput.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
  if (!history.length) return;
  event.preventDefault();
  const offset = event.key === "ArrowUp" ? -1 : 1;
  historyIndex = Math.min(history.length, Math.max(0, historyIndex + offset));
  commandInput.value = history[historyIndex] ?? "";
});

commandForm.hidden = false;

const transcript = document.querySelector(".transcript");
const typingToggle = document.querySelector("#typingToggle");
const commandDetail = document.querySelector("#commandDetail");
const terminalJump = document.querySelector("#terminalJump");
const transcriptFooter = document.querySelector(".transcript-footer");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const entries = [...transcript.querySelectorAll(".entry")];
const steps = entries.flatMap((entry) => [
  { element: entry, type: false },
  ...[...entry.querySelectorAll(
    ":scope > .prompt, :scope > .response, :scope > .transcript-list > .response, :scope > .entry-detail, :scope > .contact-links"
  )].map((element) => ({
    element,
    type: element.matches(".prompt, .response"),
  })),
]);

let stepIndex = 0;
let frameId = 0;
let pauseId = 0;
let preview = null;
let playing = false;

function finishTranscript() {
  playing = false;
  cancelAnimationFrame(frameId);
  clearTimeout(pauseId);
  preview?.remove();
  preview = null;
  steps.forEach(({ element }) => { element.hidden = false; });
  commandDetail.hidden = false;
  transcriptFooter.hidden = false;
  typingToggle.textContent = "Replay typing";
}

function openSectionDetails(target) {
  const details = document.getElementById(target.dataset.sectionDetails);
  if (details) details.open = true;
}

transcript.addEventListener("click", (event) => {
  const anchor = event.target.closest('a[href^="#"]');
  if (!anchor || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const target = document.getElementById(anchor.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (playing) finishTranscript();
  openSectionDetails(target);
  if (location.hash !== anchor.hash) window.history.pushState(null, "", anchor.hash);
  target.scrollIntoView({ behavior: "instant", block: "start" });
  const heading = target.querySelector('[tabindex="-1"]');
  heading?.focus({ preventScroll: true });
});

terminalJump.hidden = false;
terminalJump.addEventListener("click", (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (playing) finishTranscript();
  if (location.hash !== "#commandDetail") window.history.pushState(null, "", "#commandDetail");
  commandDetail.scrollIntoView();
  commandInput.focus({ preventScroll: true });
});

function revealStep() {
  if (!playing) return;

  const step = steps[stepIndex++];
  if (!step) {
    finishTranscript();
    return;
  }
  const { element, type } = step;
  if (!type) {
    element.hidden = false;
    revealStep();
    return;
  }

  const isCommand = element.classList.contains("prompt");
  const speed = isCommand ? 42 : 16;
  const text = element.textContent.trim().replace(/\s+/g, " ");
  preview = document.createElement("div");
  preview.className = `${element.className} typing-line`;
  preview.setAttribute("aria-hidden", "true");
  element.before(preview);
  const startedAt = performance.now();

  function frame(now) {
    const count = Math.max(0, Math.floor((now - startedAt) / speed));
    if (count >= text.length) {
      preview.remove();
      preview = null;
      element.hidden = false;
      pauseId = setTimeout(revealStep, isCommand ? 205 : 125);
      return;
    }
    preview.textContent = text.slice(0, count);
    frameId = requestAnimationFrame(frame);
  }

  frameId = requestAnimationFrame(frame);
}

function playTranscript() {
  if (motionPreference.matches) return;

  playing = true;
  stepIndex = 0;
  steps.forEach(({ element }) => { element.hidden = true; });
  commandDetail.hidden = true;
  transcriptFooter.hidden = true;
  typingToggle.textContent = "Skip typing";
  pauseId = setTimeout(revealStep, 230);
}

typingToggle.hidden = motionPreference.matches;
typingToggle.addEventListener("click", () => {
  if (playing) finishTranscript();
  else playTranscript();
});
document.addEventListener("keydown", (event) => {
  if (playing && event.key === "Escape") finishTranscript();
});
window.addEventListener("hashchange", () => {
  if (playing) finishTranscript();
  const target = document.getElementById(location.hash.slice(1));
  if (!target) return;
  openSectionDetails(target);
  target.scrollIntoView({ behavior: "instant", block: "start" });
});
motionPreference.addEventListener("change", () => {
  typingToggle.hidden = motionPreference.matches;
  if (playing && motionPreference.matches) finishTranscript();
});

if (location.hash || motionPreference.matches) {
  finishTranscript();
  const target = document.getElementById(location.hash.slice(1));
  if (target) openSectionDetails(target);
} else {
  playTranscript();
}
