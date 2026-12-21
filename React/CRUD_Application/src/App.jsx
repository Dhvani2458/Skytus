
import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import "./App.css";

const sampleTransactions = [
  {
    id: 1,
    title: "Monthly Salary",
    amount: 25000,
    type: "income",
    category: "Salary",
    date: "2026-12-01",
    notes: "Monthly salary credited",
  },
  {
    id: 2,
    title: "Grocery Shopping",
    amount: 1800,
    type: "expense",
    category: "Food",
    date: "2026-12-05",
    notes: "Monthly groceries",
  },
  {
    id: 3,
    title: "Online Course",
    amount: 1200,
    type: "expense",
    category: "Education",
    date: "2026-12-08",
    notes: "Programming course",
  },
  {
    id: 4,
    title: "Freelance Work",
    amount: 5000,
    type: "income",
    category: "Other",
    date: "2026-12-10",
    notes: "Website project",
  },
  {
    id: 5,
    title: "Shopping",
    amount: 2500,
    type: "expense",
    category: "Shopping",
    date: "2026-12-12",
    notes: "Personal shopping",
  },
];

function App() {
  const [transactions, setTransactions] = useState([]);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loaded, setLoaded] = useState(false);

  // Load saved transactions when the application mounts.
  useEffect(() => {
    const savedTransactions = localStorage.getItem("spendwise-transactions");

    if (savedTransactions) {
      try {
        setTransactions(JSON.parse(savedTransactions));
      } catch {
        setTransactions(sampleTransactions);
      }
    } else {
      setTransactions(sampleTransactions);
    }

    setLoaded(true);
  }, []);

  // Save transactions whenever the data changes.
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(
        "spendwise-transactions",
        JSON.stringify(transactions)
      );
    }
  }, [transactions, loaded]);

  const handleAdd = (transaction) => {
    setTransactions((previous) => [transaction, ...previous]);
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
  };

  const handleUpdate = (updatedTransaction) => {
    setTransactions((previous) =>
      previous.map((item) =>
        item.id === updatedTransaction.id ? updatedTransaction : item
      )
    );

    setEditingTransaction(null);
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (confirmed) {
      setTransactions((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (editingTransaction?.id === id) {
        setEditingTransaction(null);
      }
    }
  };

  const handleCancel = () => {
    setEditingTransaction(null);
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <Dashboard
        transactions={transactions}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        editingTransaction={editingTransaction}
        onCancel={handleCancel}
        search={search}
        setSearch={setSearch}
        filter={filter}
        setFilter={setFilter}
      />
    </div>
  );
}

export default App;
