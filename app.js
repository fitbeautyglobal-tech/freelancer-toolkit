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