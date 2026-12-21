function TransactionItem({ transaction, onEdit, onDelete }) {
  return (
    <div className="transaction-item">
      <div className="transaction-info">
        <h3>{transaction.title}</h3>
        <p>{transaction.category} • {transaction.date}</p>
      </div>

      <div className="transaction-actions">
        <strong className={transaction.type}>
          {transaction.type === "income" ? "+" : "-"}
          ₹{Number(transaction.amount).toLocaleString("en-IN")}
        </strong>

        <button
          className="action-btn edit-btn"
          onClick={() => onEdit(transaction)}
        >
          <span>✏</span> Edit
        </button>

        <button
          className="action-btn delete-btn"
          onClick={() => onDelete(transaction.id)}
        >
          <span>🗑</span> Delete
        </button>
      </div>
    </div>
  );
}

export default TransactionItem;