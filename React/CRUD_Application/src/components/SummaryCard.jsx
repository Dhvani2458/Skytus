
function SummaryCards({ income, expenses, balance }) {
  const cards = [
    {
      title: "Total Balance",
      amount: balance,
      icon: "💰",
      className: "balance-card",
    },
    {
      title: "Total Income",
      amount: income,
      icon: "↗",
      className: "income-card",
    },
    {
      title: "Total Expenses",
      amount: expenses,
      icon: "↘",
      className: "expense-card",
    },
  ];

  const formatAmount = (amount) =>
    `₹${amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="summary-grid">
      {cards.map((card) => (
        <div className={`summary-card ${card.className}`} key={card.title}>
          <div className="summary-top">
            <span>{card.title}</span>
            <span className="summary-icon">{card.icon}</span>
          </div>

          <h2>{formatAmount(card.amount)}</h2>
          <small>Current total</small>
        </div>
      ))}
    </div>
  );
}

export default SummaryCards;
