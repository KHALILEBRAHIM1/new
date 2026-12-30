const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const transactionList = document.getElementById("transaction-list");

let transactions;

try {
    transactions = JSON.parse(localStorage.getItem("expense-tracker-transactions")) || [];
} catch {
    transactions = [];
}

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);
}

function saveAndRender() {
    localStorage.setItem("expense-tracker-transactions", JSON.stringify(transactions));
    render();
}

function render() {
    const income = transactions
        .filter((transaction) => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const expense = transactions
        .filter((transaction) => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    balanceElement.textContent = formatCurrency(income - expense);
    incomeElement.textContent = formatCurrency(income);
    expenseElement.textContent = formatCurrency(expense);

    transactionList.replaceChildren();

    if (transactions.length === 0) {
        const emptyState = document.createElement("p");
        emptyState.className = "empty-state";
        emptyState.textContent = "No transactions yet.";
        transactionList.appendChild(emptyState);
        return;
    }

    [...transactions].reverse().forEach((transaction) => {
        const item = document.createElement("div");
        item.className = `transaction ${transaction.type}`;

        const description = document.createElement("span");
        description.textContent = transaction.description;

        const amount = document.createElement("strong");
        const sign = transaction.type === "income" ? "+" : "-";
        amount.textContent = `${sign}${formatCurrency(transaction.amount)}`;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete ${transaction.description}`);
        deleteButton.addEventListener("click", () => {
            transactions = transactions.filter((item) => item.id !== transaction.id);
            saveAndRender();
        });

        item.append(description, amount, deleteButton);
        transactionList.appendChild(item);
    });
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        return;
    }

    transactions.push({
        id: globalThis.crypto && typeof globalThis.crypto.randomUUID === "function"
            ? globalThis.crypto.randomUUID()
            : String(Date.now()),
        description,
        amount,
        type: typeInput.value
    });

    form.reset();
    descriptionInput.focus();
    saveAndRender();
});

render();
