
import { useEffect, useRef, useState } from "react";
import Input from "./Input";
import Button from "./Button";

function TransactionForm({ onAdd, editingTransaction, onUpdate, onCancel }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const notesRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    if (editingTransaction) {
      setTitle(editingTransaction.title);
      setAmount(String(editingTransaction.amount));
      setType(editingTransaction.type);
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      if (notesRef.current) {
        notesRef.current.value = editingTransaction.notes || "";
      }
    } else {
      setTitle("");
      setAmount("");
      setType("expense");
      setCategory("Food");
      setDate(new Date().toISOString().split("T")[0]);
      if (notesRef.current) {
        notesRef.current.value = "";
      }
    }

    titleRef.current?.focus();
  }, [editingTransaction]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const transaction = {
      title: title.trim(),
      amount: Number(amount),
      type,
      category,
      date,
      notes: notesRef.current.value.trim(),
    };

    if (!transaction.title || transaction.amount <= 0) return;

    if (editingTransaction) {
      onUpdate({ ...transaction, id: editingTransaction.id });
    } else {
      onAdd({
        ...transaction,
        id: Date.now(),
      });
    }

    setTitle("");
    setAmount("");
    setType("expense");
    setCategory("Food");
    setDate(new Date().toISOString().split("T")[0]);
    notesRef.current.value = "";
    titleRef.current?.focus();
  };

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <h3>{editingTransaction ? "Edit Transaction" : "Add Transaction"}</h3>
          <p>Keep track of your money</p>
        </div>
        {editingTransaction && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>

      <div className="form-grid">
        <div>
          <Input
            label="Transaction Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Grocery shopping"
          />
        </div>

        <div>
          <Input
            label="Amount (₹)"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
          />
        </div>

        <div className="form-group">
          <label>Transaction Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div className="form-group">
          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Food</option>
            <option>Shopping</option>
            <option>Travel</option>
            <option>Education</option>
            <option>Bills</option>
            <option>Salary</option>
            <option>Other</option>
          </select>
        </div>

        <div>
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Notes (Optional)</label>
          <input
            ref={notesRef}
            type="text"
            placeholder="Add a short note"
          />
        </div>
      </div>

      <div className="form-actions">
        <Button type="submit">
          {editingTransaction ? "Save Changes" : "+ Add Transaction"}
        </Button>
      </div>
    </form>
  );
}

export default TransactionForm;
