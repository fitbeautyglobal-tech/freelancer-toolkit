"use strict";

const byId = (id) => document.getElementById(id);
const numberValue = (id) => {
  const value = Number(byId(id).value);
  return Number.isFinite(value) && value >= 0 ? value : 0;
};
const money = (value, currency = "USD") => {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return value.toFixed(2);
  }
};
const setText = (id, value) => { byId(id).textContent = value; };

function downloadTextFile(content, filename) {
  if (!content.trim()) return false;
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

function updateProjectEstimate() {
  const hours = numberValue("project-hours");
  const rate = numberValue("project-rate");
  const buffer = Math.min(numberValue("project-buffer"), 100);
  const base = hours * rate;
  const extra = base * buffer / 100;
  setText("project-result", money(base + extra));
  setText("project-breakdown", "Base " + money(base) + " + " + money(extra) + " buffer");
}
["project-hours", "project-rate", "project-buffer"].forEach(id => byId(id).addEventListener("input", updateProjectEstimate));
byId("project-reset").addEventListener("click", () => {
  byId("project-hours").value = 20;
  byId("project-rate").value = 40;
  byId("project-buffer").value = 10;
  updateProjectEstimate();
});

function updateHourlyEstimate() {
  const income = numberValue("income-goal");
  const expenses = numberValue("monthly-expenses");
  const hours = numberValue("billable-hours");
  const result = hours > 0 ? (income + expenses) / hours : null;
  setText("hourly-result", result === null ? "Enter billable hours" : money(result));
  setText("hourly-breakdown", hours > 0
    ? "(" + money(income) + " + " + money(expenses) + ") ÷ " + hours + " hours"
    : "Billable hours must be greater than zero.");
}
["income-goal", "monthly-expenses", "billable-hours"].forEach(id => byId(id).addEventListener("input", updateHourlyEstimate));
byId("hourly-reset").addEventListener("click", () => {
  byId("income-goal").value = 3000;
  byId("monthly-expenses").value = 300;
  byId("billable-hours").value = 100;
  updateHourlyEstimate();
});

const today = new Date();
const dateInput = byId("invoice-date");
dateInput.value = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function safeValue(id, fallback) {
  const value = byId(id).value.trim();
  return value || fallback;
}
function updateInvoice() {
  const currency = byId("invoice-currency").value;
  const quantity = Math.max(0, numberValue("invoice-quantity"));
  const price = numberValue("invoice-price");
  const total = quantity * price;
  setText("preview-number", safeValue("invoice-number", "INV-001"));
  setText("preview-seller", safeValue("seller-name", "Your name or business"));
  setText("preview-client", safeValue("client-name", "Client or company"));
  setText("preview-description", safeValue("invoice-description", "Professional services"));
  setText("preview-quantity", String(quantity));
  setText("preview-rate", money(price, currency));
  setText("preview-total", money(total, currency));
  setText("preview-grand-total", money(total, currency));
  setText("preview-date", dateInput.value || "—");
  setText("preview-due", byId("invoice-due").value || "—");
}
byId("invoice-form").addEventListener("input", updateInvoice);
byId("invoice-form").addEventListener("change", updateInvoice);
byId("invoice-form").addEventListener("submit", event => {
  event.preventDefault();
  updateInvoice();
  byId("invoice-paper").scrollIntoView({ behavior: "smooth", block: "center" });
});
byId("print-invoice").addEventListener("click", () => {
  updateInvoice();
  window.print();
});
byId("year").textContent = String(new Date().getFullYear());

updateProjectEstimate();
updateHourlyEstimate();
updateInvoice();

// Quote generator
function updateQuote() {
  const currency = byId("quote-currency").value;
  const price = numberValue("quote-price");
  const extra = numberValue("quote-extra");
  setText("quote-result", money(price + extra, currency));
  setText("quote-summary", "Service " + money(price, currency) + " + extra costs " + money(extra, currency));
}
["quote-price","quote-extra","quote-currency"].forEach(id => byId(id).addEventListener("input", updateQuote));
["quote-price","quote-extra","quote-currency"].forEach(id => byId(id).addEventListener("change", updateQuote));
byId("print-quote").addEventListener("click", () => {
  const seller = safeValue("quote-seller", "Freelancer");
  const client = safeValue("quote-client", "Client");
  const project = safeValue("quote-project", "Project services");
  const currency = byId("quote-currency").value;
  const total = numberValue("quote-price") + numberValue("quote-extra");
  const popup = window.open("", "_blank");
  if (!popup) {
    alert("Please allow pop-ups for this page to print your quote.");
    return;
  }
  const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  popup.document.write("<!doctype html><html><head><title>Project Quote</title><meta charset='utf-8'><style>body{font:16px Arial,sans-serif;max-width:760px;margin:50px auto;padding:25px;color:#172235}h1{font-size:32px}small{color:#66758a}.total{margin-top:35px;padding:18px;background:#f3f1ff;font-size:24px}</style></head><body><h1>PROJECT QUOTE</h1><p><b>Prepared by:</b> "+escapeHtml(seller)+"</p><p><b>Prepared for:</b> "+escapeHtml(client)+"</p><p><b>Project:</b> "+escapeHtml(project)+"</p><p><b>Date:</b> "+new Date().toLocaleDateString()+"</p><div class='total'>Estimated total: <b>"+escapeHtml(money(total,currency))+"</b></div><p><small>Please confirm the scope, schedule and terms before accepting this quote.</small></p><script>window.onload=()=>window.print()<\/script></body></html>");
  popup.document.close();
});
updateQuote();

// Project profit estimate
function updateProfit() {
  const currency = byId("profit-currency").value;
  const revenue = numberValue("profit-revenue");
  const expenses = numberValue("profit-expenses");
  const time = numberValue("profit-time");
  const remaining = revenue - expenses - time;
  setText("profit-result", money(remaining, currency));
  setText("profit-breakdown", "Revenue " + money(revenue,currency) + " − expenses " + money(expenses,currency) + " − time " + money(time,currency));
}
["profit-revenue","profit-expenses","profit-time","profit-currency"].forEach(id => byId(id).addEventListener("input", updateProfit));
["profit-revenue","profit-expenses","profit-time","profit-currency"].forEach(id => byId(id).addEventListener("change", updateProfit));
updateProfit();

// Temporary task list: memory only, never sent to a server or stored persistently.
const sessionTasks = [];
function renderTasks() {
  const list = byId("task-list");
  list.replaceChildren();
  if (!sessionTasks.length) {
    const empty = document.createElement("p");
    empty.className = "empty-tasks";
    empty.textContent = "No tasks yet. Add your first task above.";
    list.append(empty);
    return;
  }
  sessionTasks.forEach((task, index) => {
    const item = document.createElement("div");
    item.className = "task-item";
    const label = document.createElement("span");
    label.textContent = task;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-remove";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove task " + task);
    remove.addEventListener("click", () => { sessionTasks.splice(index,1); renderTasks(); });
    item.append(label,remove);
    list.append(item);
  });
}
byId("task-form").addEventListener("submit", event => {
  event.preventDefault();
  const value = byId("task-name").value.trim();
  if (!value) return;
  sessionTasks.push(value);
  byId("task-name").value = "";
  renderTasks();
});
byId("clear-tasks").addEventListener("click", () => { sessionTasks.length = 0; renderTasks(); });


// Freelance Growth Desk — browser-only utilities; no API calls or persistent storage.
function updateRetainer() {
  const clients = Math.min(numberValue("retainer-clients"), 500);
  const fee = numberValue("retainer-fee");
  const hours = numberValue("retainer-hours") * clients;
  const capacity = numberValue("retainer-capacity");
  setText("retainer-result", money(clients * fee));
  setText("retainer-breakdown", hours + " planned hours · " + capacity + " available");
  setText("retainer-status", hours > capacity ? "Warning: planned hours exceed the capacity entered." : "Capacity estimate only; confirm each client's scope.");
}
["retainer-clients","retainer-fee","retainer-hours","retainer-capacity"].forEach(id => byId(id).addEventListener("input", updateRetainer));
updateRetainer();

function updatePaymentFee() {
  const payment = numberValue("fee-payment");
  const percent = Math.min(numberValue("fee-percent"), 100);
  const fixed = numberValue("fee-fixed");
  const fee = Math.min(payment, payment * percent / 100 + fixed);
  const currency = byId("fee-currency").value;
  setText("fee-result", money(payment - fee, currency));
  setText("fee-breakdown", "Estimated fee: " + money(fee, currency));
}
["fee-payment","fee-percent","fee-fixed","fee-currency"].forEach(id => {
  byId(id).addEventListener("input", updatePaymentFee);
  byId(id).addEventListener("change", updatePaymentFee);
});
updatePaymentFee();

byId("scope-copy").addEventListener("click", async () => {
  const project = safeValue("scope-project", "Untitled project");
  const selected = Array.from(document.querySelectorAll('input[name="scope-item"]:checked')).map(input => "☐ " + input.value);
  const content = "PROJECT SCOPE CHECKLIST\nProject: " + project + "\n\n" + (selected.length ? selected.join("\n") : "No checklist items selected.") + "\n\nConfirm scope, responsibilities, timeline and payment terms with the client.";
  try {
    await navigator.clipboard.writeText(content);
    setText("scope-status", "Checklist copied. Review and agree it with your client.");
  } catch {
    setText("scope-status", "Copy was blocked by this browser. Select the checklist items and copy them manually.");
  }
});

const linkOpportunities = [];
function renderLinkOpportunities() {
  const list = byId("link-list");
  list.replaceChildren();
  if (!linkOpportunities.length) {
    const empty = document.createElement("p");
    empty.className = "empty-tasks";
    empty.textContent = "No opportunities recorded yet.";
    list.append(empty);
    return;
  }
  linkOpportunities.forEach((entry, index) => {
    const row = document.createElement("div");
    row.className = "opportunity-item";
    const details = document.createElement("div");
    const domain = document.createElement("strong");
    domain.textContent = entry.domain;
    const meta = document.createElement("small");
    meta.textContent = entry.relevance + " relevance · " + entry.quality + " quality";
    const reason = document.createElement("p");
    reason.textContent = entry.reason || "No contact reason added.";
    details.append(domain, meta, reason);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-remove";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove opportunity " + entry.domain);
    remove.addEventListener("click", () => { linkOpportunities.splice(index, 1); renderLinkOpportunities(); });
    row.append(details, remove);
    list.append(row);
  });
}
byId("link-add").addEventListener("click", () => {
  const raw = byId("link-domain").value.trim();
  if (!raw) { renderLinkOpportunities(); return; }
  let parsed;
  try { parsed = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw); }
  catch { byId("link-domain").setCustomValidity("Enter a valid website domain."); byId("link-domain").reportValidity(); return; }
  if (!["http:","https:"].includes(parsed.protocol) || !parsed.hostname.includes(".")) {
    byId("link-domain").setCustomValidity("Enter a valid website domain."); byId("link-domain").reportValidity(); return;
  }
  byId("link-domain").setCustomValidity("");
  if (linkOpportunities.some(item => item.domain.toLowerCase() === parsed.hostname.toLowerCase())) return;
  linkOpportunities.push({domain:parsed.hostname.toLowerCase(),relevance:byId("link-relevance").value,quality:byId("link-quality").value,reason:byId("link-reason").value.trim()});
  byId("link-domain").value = "";
  byId("link-reason").value = "";
  renderLinkOpportunities();
});
byId("link-clear").addEventListener("click", () => { linkOpportunities.length = 0; renderLinkOpportunities(); });
byId("link-export").addEventListener("click", () => {
  if (!linkOpportunities.length) return;
  const cell = value => {
    const raw = String(value).replace(/[\r\n]+/g, " ");
    const first = raw.charAt(0);
    const protectedValue = ["=", "+", "-", "@"].includes(first) || raw.charCodeAt(0) === 9 || raw.charCodeAt(0) === 13 ? "'" + raw : raw;
    return '"' + protectedValue.replace(/"/g, '""') + '"';
  };
  const csv = [["Domain","Relevance","Editorial quality","Contact reason"], ...linkOpportunities.map(item => [item.domain,item.relevance,item.quality,item.reason])].map(row => row.map(cell).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], {type:"text/csv;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "freelancer-backlink-opportunities.csv";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
});


// Client Workbench — all inputs stay in the current page; no network requests.
function readField(id) { return byId(id).value.trim(); }
async function copyWorkbench(outputId, statusId, successMessage) {
  const value = readField(outputId);
  if (!value) { setText(statusId, "Generate the draft first."); return; }
  try {
    await navigator.clipboard.writeText(value);
    setText(statusId, successMessage);
  } catch {
    byId(outputId).focus();
    byId(outputId).select();
    setText(statusId, "Automatic copy was blocked. The text is selected; use your browser's Copy command.");
  }
}
byId("brief-generate").addEventListener("click", () => {
  const fields = [
    ["Client / business", readField("brief-client")],
    ["Project type", readField("brief-type")],
    ["Main goal", readField("brief-goal")],
    ["Target audience", readField("brief-audience")],
    ["Required deliverables", readField("brief-deliverables")],
    ["Target deadline", readField("brief-deadline")],
    ["Budget range", readField("brief-budget")]
  ];
  const content = "CLIENT DISCOVERY BRIEF\n" + fields.map(([label,value]) => label + ": " + (value || "To confirm")).join("\n") +
    "\n\nQUESTIONS TO CONFIRM\n1. What is included and excluded?\n2. Who supplies content, access and feedback?\n3. How many review rounds are included?\n4. What are the milestones and approval points?\n5. What are the payment schedule and change-request process?\n\nConfirm all details with the client before work begins.";
  byId("brief-output").value = content;
  setText("brief-status", "Brief prepared locally. Review it with the client and confirm every detail.");
});
byId("brief-copy").addEventListener("click", () => copyWorkbench("brief-output","brief-status","Brief copied. Review it before sharing."));
byId("brief-download").addEventListener("click", () => {
  const content = byId("brief-output").value;
  setText("brief-status", downloadTextFile(content, "client-discovery-brief.txt") ? "Brief downloaded to your device. Review it before sharing." : "Build the discovery brief before downloading.");
});
function updateTimeline() {
  const taskHours = numberValue("time-research") + numberValue("time-production") + numberValue("time-review");
  const weekly = numberValue("time-weekly");
  const buffer = Math.min(numberValue("time-buffer"),100);
  const planned = taskHours * (1 + buffer / 100);
  const weeks = weekly > 0 ? planned / weekly : null;
  setText("time-result", weeks === null ? "Enter weekly capacity" : weeks.toFixed(2) + (weeks === 1 ? " week" : " weeks"));
  setText("time-breakdown", taskHours.toFixed(1) + " task hours + " + buffer + "% buffer = " + planned.toFixed(1) + " planned hours");
  setText("time-status", weekly <= 0 ? "Weekly available hours must be greater than zero." : "Planning estimate only. Add calendar gaps for client feedback, holidays and dependencies.");
}
["time-research","time-production","time-review","time-weekly","time-buffer"].forEach(id => byId(id).addEventListener("input",updateTimeline));
updateTimeline();
byId("time-download").addEventListener("click", () => {
  const research = numberValue("time-research");
  const production = numberValue("time-production");
  const review = numberValue("time-review");
  const weekly = numberValue("time-weekly");
  const buffer = Math.min(numberValue("time-buffer"), 100);
  const taskHours = research + production + review;
  const planned = taskHours * (1 + buffer / 100);
  const duration = weekly > 0 ? (planned / weekly).toFixed(2) + " weeks" : "Not available — enter weekly capacity";
  const lines = [
    "PROJECT DELIVERY TIMELINE",
    "Research & planning: " + research + " hours",
    "Production: " + production + " hours",
    "Review & revisions: " + review + " hours",
    "Total task hours: " + taskHours.toFixed(1),
    "Schedule buffer: " + buffer + "%",
    "Planned hours: " + planned.toFixed(1),
    "Available hours per week: " + weekly,
    "Estimated duration: " + duration,
    "",
    "Planning estimate only. Add calendar gaps for client feedback, holidays and dependencies."
  ];
  setText("time-status", downloadTextFile(lines.join("\n"), "project-delivery-timeline.txt") ? "Timeline downloaded. Add calendar gaps for feedback and dependencies." : "Unable to prepare timeline download.");
});
byId("outreach-generate").addEventListener("click", () => {
  const name = readField("outreach-name") || "Hello";
  const sender = readField("outreach-sender") || "[Your name]";
  const page = readField("outreach-page") || "[relevant article]";
  const resource = readField("outreach-resource");
  const reason = readField("outreach-reason");
  if (!resource || !reason) {
    setText("outreach-status","Add your genuinely useful resource and a specific reason before drafting.");
    return;
  }
  const draft = "Subject: A useful resource for your readers\n\n" + name + ",\n\nI was reading " + page + " and appreciated the work you have put into it. " + reason + "\n\nI have created " + resource + ". If you think it would genuinely help your readers, you are welcome to review it. No worries if it is not a fit.\n\nThank you for your time,\n" + sender;
  byId("outreach-output").value = draft;
  setText("outreach-status","Draft prepared. Personalize it further, verify the facts and send manually only if relevant.");
});
byId("outreach-copy").addEventListener("click", () => copyWorkbench("outreach-output","outreach-status","Email draft copied. Personalize it before sending."));
byId("outreach-download").addEventListener("click", () => {
  const content = byId("outreach-output").value;
  setText("outreach-status", downloadTextFile(content, "personalized-outreach-draft.txt") ? "Draft downloaded. Review and personalize it before sending." : "Create the email draft before downloading.");
});
