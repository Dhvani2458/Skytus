
import SummaryCards from "./SummaryCard";
import TransactionForm from "./TransactionForm";
import TransactionList from "./TransactionList";
import Input from "./Input";

function Dashboard({
  transactions,
  onAdd,
  onEdit,
  onUpdate,
  onDelete,
  editingTransaction,
  onCancel,
  search,
  setSearch,
  filter,
  setFilter,
}) {
  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  const balance = income - expenses;

  const filteredTransactions = transactions
    .filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" || item.type === filter;

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <main className="dashboard">
      <header className="page-header">
        <div>
          <p className="welcome-text">WELCOME BACK 👋</p>
          <h1>Your Financial Overview</h1>
          <p className="page-subtitle">
            Track your income and expenses in one place.
          </p>
        </div>

        <div className="date-label">
          <span>📅</span>
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </header>

      <section className="overview-section">
        <div className="section-heading">
          <div>
            <h2>Overview</h2>
            <p>Here is your financial summary</p>
          </div>
        </div>

        <SummaryCards
          income={income}
          expenses={expenses}
          balance={balance}
        />
      </section>

      <section className="content-grid">
        <div className="main-panel">
          <div className="section-heading">
            <div>
              <h2>Transactions</h2>
              <p>Manage your income and expenses</p>
            </div>
            <span className="count-badge">
              {transactions.length} records
            </span>
          </div>

          <div className="filter-bar">
            <div className="search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter transactions"
            >
              <option value="all">All Transactions</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
          </div>

          <TransactionList
            transactions={filteredTransactions}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>

        <div className="form-panel">
          <TransactionForm
            onAdd={onAdd}
            editingTransaction={editingTransaction}
            onUpdate={onUpdate}
            onCancel={onCancel}
          />
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
