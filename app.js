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
