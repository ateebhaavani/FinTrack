document.getElementById("date").valueAsDate = new Date();
const form = document.getElementById("transaction-form");
const searchInput = document.getElementById("search-input");
const typeFilter = document.getElementById("type-filter");
const categoryFilter = document.getElementById("category-filter");
const transactionCount = document.getElementById("transaction-count");
function updateTransactionCount() {
    transactionCount.textContent = transactions.length;
}
let totalIncome = 40000;
let totalExpenses = 15000;
let totalBalance = 25000;
let editingRow = null;
let transactions = [];
const savedTransactions = localStorage.getItem("transactions");
if (savedTransactions !== null) {
    transactions = JSON.parse(savedTransactions);
}
const incomeDisplay = document.getElementById("total-income");
const expenseDisplay = document.getElementById("total-expenses");
const balanceDisplay = document.getElementById("total-balance");
const transactionList = document.getElementById("transaction-list");
function updateSummary() {
    incomeDisplay.textContent = `₹${totalIncome.toLocaleString("en-IN")}`;
    expenseDisplay.textContent = `₹${totalExpenses.toLocaleString("en-IN")}`;
    balanceDisplay.textContent = `₹${totalBalance.toLocaleString("en-IN")}`;
}

function updateBudgetSummary() {

    const monthlyBudget = 20000;

    const amountSpent = transactions
        .filter(function(transaction) {
            return transaction.type === "expense";
        })
        .reduce(function(total, transaction) {
            return total + Number(transaction.amount);
        }, 0);

    const remainingBudget = monthlyBudget - amountSpent;

    document.getElementById("amount-spent").textContent =
        `₹${amountSpent.toLocaleString("en-IN")}`;

    document.getElementById("remaining-budget").textContent =
        `₹${remainingBudget.toLocaleString("en-IN")}`;
}
    function displaySavedTransactions() {
    transactions.forEach(function(transaction) {

        const sign = transaction.type === "income" ? "+" : "-";

        const newRow = `
            <tr data-type="${transaction.type}"
                data-amount="${transaction.amount}"
                data-date="${transaction.date}">
                <td>${transaction.title}</td>
                <td>${transaction.category}</td>
                <td>${transaction.date}</td>
                <td class="${transaction.type}">
                    ${sign} ₹${transaction.amount}
                </td>
                <td>
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </td>
            </tr>
        `;

        transactionList.insertAdjacentHTML("beforeend", newRow);

    });
    }
 
 const emptyMessage = document.getElementById("empty-message");
 function applyFilters() {

    const searchText = searchInput.value.toLowerCase();
    const selectedType = typeFilter.value;
    const selectedCategory = categoryFilter.value;
    
    const rows = transactionList.querySelectorAll("tr");
    let visibleCount = 0;

    rows.forEach(function(row) {

        const transactionTitle = row.children[0].textContent.toLowerCase();

        const transactionType = row.dataset.type || row.children[3].className;

        const matchesSearch = transactionTitle.includes(searchText);

        const matchesType = selectedType === "all" ||
                            transactionType === selectedType;
        const transactionCategory = row.children[1].textContent;
        const matchesCategory = selectedCategory === "all" ||
                        transactionCategory === selectedCategory;
        if (matchesSearch && matchesType && matchesCategory) {
            row.style.display = "";
            visibleCount++;
        } 
        else {
            row.style.display = "none";
        }

    });
    if (visibleCount === 0) {
    emptyMessage.style.display = "";
} else {
    emptyMessage.style.display = "none";
    }
}

searchInput.addEventListener("input", applyFilters);

typeFilter.addEventListener("change", applyFilters);
categoryFilter.addEventListener("change", applyFilters);
transactions.forEach(function(transaction) {

    if (transaction.type === "income") {
        totalIncome += transaction.amount;
        totalBalance += transaction.amount;
    } else {
        totalExpenses += transaction.amount;
        totalBalance -= transaction.amount;
    }

});

displaySavedTransactions();
updateSummary();
updateTransactionCount();
updateBudgetSummary();
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = document.getElementById("title").value;
    const amount = document.getElementById("amount").value;
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const numericAmount = Number(amount);
    if (title.trim() === "" || numericAmount <= 0 || type === "" || category === "" || date === "") {
    alert("Please enter valid transaction details.");
    return;
}
const isEditing = editingRow !== null;
    const transaction = {
    title: title,
    amount: numericAmount,
    type: type,
    category: category,
    date: date
};
if(editingRow === null){
    if (type === "income") {
    totalIncome += numericAmount;
    totalBalance += numericAmount;
} else {
    totalExpenses += numericAmount;
    totalBalance -= numericAmount;
    }
    transactions.push(transaction);
    localStorage.setItem("transactions", JSON.stringify(transactions));
}
else {
    const oldType = editingRow.dataset.type;
    const oldAmount = Number(editingRow.dataset.amount);

    if (oldType === "income") {
        totalIncome -= oldAmount;
        totalBalance -= oldAmount;
    } else {
        totalExpenses -= oldAmount;
        totalBalance += oldAmount;
    }
    if (type === "income") {
    totalIncome += numericAmount;
    totalBalance += numericAmount;
} else {
    totalExpenses += numericAmount;
    totalBalance -= numericAmount;
}
const index = transactions.findIndex(item =>
    item.title === editingRow.children[0].textContent &&
    item.amount === oldAmount &&
    item.type === oldType &&
    item.category === editingRow.children[1].textContent &&
    item.date === editingRow.dataset.date
);

if (index !== -1) {
    transactions[index] = transaction;
    localStorage.setItem("transactions", JSON.stringify(transactions));
}
}  

    const sign = type === "income" ? "+" : "-";

    const newRow = `
   <tr data-type="${type}" data-amount="${numericAmount}" data-date="${date}">
        <td>${title}</td>
        <td>${category}</td>
        <td>${date}</td>
        <td class="${type}">${sign} ₹${numericAmount}</td>
        <td>
    <button class="edit-btn">Edit</button>
    <button class="delete-btn">Delete</button>
</td>
    </tr>
`;

    if (editingRow === null) {
    transactionList.insertAdjacentHTML("beforeend", newRow);
} else {
    editingRow.outerHTML = newRow;
    editingRow = null;
}
    updateSummary();
    updateBudgetSummary();
    updateTransactionCount();
    updateIncomeExpenseChart();
    updateExpenseBreakdownChart();
    form.reset();
    if (isEditing) {
    alert("Transaction updated successfully!");
} else {
    alert("Transaction added successfully!");
}

});
 transactionList.addEventListener("click", function(event) {
    if (event.target.classList.contains("delete-btn")) {
        const confirmDelete = confirm("Are you sure you want to delete this transaction?");

if (!confirmDelete) {
    return;
}

        const row = event.target.closest("tr");
        

        const type = row.dataset.type;
        const amount = Number(row.dataset.amount);
        const index = transactions.findIndex(item =>
    item.title === row.children[0].textContent &&
    item.amount === amount &&
    item.type === type &&
    item.category === row.children[1].textContent &&
    item.date === row.dataset.date
);

if (index !== -1) {
    transactions.splice(index, 1);
    localStorage.setItem("transactions", JSON.stringify(transactions));
}
        if (type === "income") {
            totalIncome -= amount;
            totalBalance -= amount;
        } else {
            totalExpenses -= amount;
            totalBalance += amount;
        }

        row.remove();
        updateSummary();
        updateBudgetSummary();
        updateTransactionCount();
        updateIncomeExpenseChart();
        updateExpenseBreakdownChart();
        alert("Transaction deleted successfully!");
    }
    else if (event.target.classList.contains("edit-btn")) {

    const row = event.target.closest("tr");
    editingRow = row;

    const cells = row.children;

    document.getElementById("title").value = cells[0].textContent;
    document.getElementById("amount").value = row.dataset.amount;
    document.getElementById("type").value = row.dataset.type;
    document.getElementById("category").value = cells[1].textContent;
    document.getElementById("date").value = row.dataset.date;

}
});

const chartCanvas = document.getElementById("incomeExpenseChart");

const incomeExpenseChart = new Chart(chartCanvas, {
    type: "bar",

    data: {
        labels: ["Income", "Expenses"],

        datasets: [{
            label: "Amount (₹)",
            data: [totalIncome, totalExpenses],
            backgroundColor: ["#16a34a", "#dc2626"],
            borderRadius: 8
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false
    }
});
function updateIncomeExpenseChart() {
    incomeExpenseChart.data.datasets[0].data = [
        totalIncome,
        totalExpenses
    ];

    incomeExpenseChart.update();
}
const expenseCanvas = document.getElementById("expenseBreakdownChart");

const expenseBreakdownChart = new Chart(expenseCanvas, {
    type: "doughnut",

    data: {
        labels: ["Food", "Shopping", "Travel", "Education", "Entertainment", "Other"],

        datasets: [{
            label: "Expenses",
            data: [0, 0, 0, 0, 0, 0],
            backgroundColor: [
                "#3b82f6",
                "#16a34a",
                "#f59e0b",
                "#8b5cf6",
                "#ec4899",
                "#64748b"
            ],
            borderWidth: 2
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false
    }
});
function updateExpenseBreakdownChart() {

    const categories = ["Food", "Shopping", "Travel", "Education", "Entertainment", "Other"];

    const categoryTotals = categories.map(function(category) {

        return transactions
            .filter(function(transaction) {
                return transaction.type === "expense" &&
                    transaction.category === category;
            })
            .reduce(function(total, transaction) {
                return total + Number(transaction.amount);
            }, 0);

    });

    expenseBreakdownChart.data.datasets[0].data = categoryTotals;

    expenseBreakdownChart.update();
}
updateExpenseBreakdownChart();
const navLinks = document.querySelectorAll(".sidebar nav ul li a");
navLinks.forEach(function(link) {
    link.addEventListener("click", function() {
        
        document.querySelector(".sidebar nav ul li.active")
            .classList.remove("active");

        link.parentElement.classList.add("active");

    });
});
