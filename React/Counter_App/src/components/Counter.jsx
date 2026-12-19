
function Counter({ count, limit }) {
  return (
    <div className="counter-display">
      <p className="counter-label">CURRENT COUNT</p>

      <h1 className="counter-number">{count}</h1>

      <div className="counter-progress">
        <div
          className="progress-fill"
          style={{
            width: `${Math.min((count / limit) * 100, 100)}%`
          }}
        />
      </div>

      <p className="counter-limit">
        {count} / {limit}
      </p>

      <p className="counter-status">
        {count === 0
          ? "Ready to start"
          : count >= limit
          ? "Maximum limit reached"
          : "Counter is running"}
      </p>
    </div>
  );
}

export default Counter;
