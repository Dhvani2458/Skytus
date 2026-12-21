
import TransactionItem from "./TransactionItem";

function TransactionList({ transactions, onEdit, onDelete }) {
  return (
    <div className="transaction-list">
      {transactions.length === 0 ? (
        <div className="empty-state">
          <span>📭</span>
          <h3>No transactions found</h3>
          <p>Add a transaction or change your search/filter.</p>
        </div>
      ) : (
        transactions.map((transaction) => (
          <TransactionItem
            key={transaction.id}
            transaction={transaction}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      )}
    </div>
  );
}

export default TransactionList;
