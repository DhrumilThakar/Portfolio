const tabs = document.querySelector("#labTabs");
const tabButtons = [...tabs.querySelectorAll("button")];
const panels = tabButtons.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

function selectProject(index, moveFocus = false) {
  tabButtons.forEach((tab, i) => {
    const selected = i === index;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[i].hidden = !selected;
  });
  if (moveFocus) tabButtons[index].focus();
}

tabs.setAttribute("role", "tablist");
tabButtons.forEach((tab, i) => {
  tab.setAttribute("role", "tab");
  panels[i].setAttribute("role", "tabpanel");
  panels[i].querySelector(".lab-workspace").hidden = false;
  panels[i].setAttribute("aria-labelledby", tab.id);
  tab.addEventListener("click", () => selectProject(i));
});

tabs.addEventListener("keydown", (event) => {
  const index = tabButtons.indexOf(event.target);
  if (index === -1) return;

  const lastIndex = tabButtons.length - 1;
  const destinations = {
    ArrowLeft: index === 0 ? lastIndex : index - 1,
    ArrowRight: index === lastIndex ? 0 : index + 1,
    Home: 0,
    End: lastIndex,
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  selectProject(destinations[event.key], true);
});

selectProject(0);
tabs.hidden = false;

const chatForm = document.querySelector("#chatForm");
const chatLog = document.querySelector("#chatLog");
const messageInput = document.querySelector("#demoMessage");
const sampleMessage = document.querySelector("#sampleMessage");
chatForm.hidden = false;

sampleMessage.addEventListener("click", () => {
  messageInput.value = "Ready. Did you get this?";
  chatForm.requestSubmit();
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = messageInput.value.trim();
  if (!message) {
    messageInput.focus();
    return;
  }

  const sent = document.createElement("li");
  sent.textContent = message;
  const reply = document.createElement("li");
  reply.className = "chat-reply";
  reply.textContent = "Demo participant received your message.";
  chatLog.append(sent, reply);
  while (chatLog.children.length > 6) chatLog.firstElementChild.remove();
  chatLog.scrollTop = chatLog.scrollHeight;
  chatForm.reset();
  messageInput.focus();
});

const pollChoices = document.querySelector("#pollChoices");
const voteButtons = [...pollChoices.querySelectorAll("[data-vote]")];
const pollStatus = document.querySelector("#pollStatus");
const resetPoll = document.querySelector("#resetPoll");
const initialVotes = [5, 3, 2];
let votes = [...initialVotes];
let selectedVote = null;

function renderVotes() {
  const total = votes.reduce((sum, value) => sum + value, 0);
  voteButtons.forEach((button, i) => {
    button.style.setProperty("--vote-share", `${(votes[i] / total) * 100}%`);
    button.querySelector(".vote-count").textContent = `${votes[i]} / ${total}`;
    button.setAttribute("aria-disabled", String(selectedVote !== null));
    button.dataset.selected = String(i === selectedVote);
  });
}

voteButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    if (selectedVote !== null) return;
    selectedVote = index;
    votes[index] += 1;
    renderVotes();
    pollStatus.textContent = "Vote recorded. This sample accepts one vote until reset.";
    resetPoll.hidden = false;
  });
});

resetPoll.addEventListener("click", () => {
  votes = [...initialVotes];
  selectedVote = null;
  renderVotes();
  pollStatus.textContent = "Sample poll reset.";
  voteButtons[0].focus();
  resetPoll.hidden = true;
});

renderVotes();
pollChoices.hidden = false;

const expenseForm = document.querySelector("#expenseForm");
const amountInput = document.querySelector("#demoAmount");
const peopleInput = document.querySelector("#demoPeople");
const expenseResult = document.querySelector("#expenseResult");
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

function showSplit() {
  const amountInPaise = Math.round(amountInput.valueAsNumber * 100);
  const people = peopleInput.valueAsNumber;
  const share = Math.floor(amountInPaise / people);
  const extraPaisaShares = amountInPaise % people;
  if (extraPaisaShares === 0) {
    expenseResult.textContent = `${rupees.format(share / 100)} each for ${people} people.`;
    return;
  }

  expenseResult.textContent = `${extraPaisaShares} × ${rupees.format((share + 1) / 100)} and ${people - extraPaisaShares} × ${rupees.format(share / 100)}.`;
}

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  showSplit();
});
showSplit();
expenseForm.hidden = false;
