
function CounterButtons({
  onIncrease,
  onDecrease,
  onReset,
  count
}) {
  return (
    <div className="counter-buttons">
      <button
        className="action-button decrease"
        onClick={onDecrease}
        disabled={count === 0}
      >
        −
        <span>Decrease</span>
      </button>

      <button
        className="action-button reset"
        onClick={onReset}
      >
        ↻
        <span>Reset</span>
      </button>

      <button
        className="action-button increase"
        onClick={onIncrease}
      >
        +
        <span>Increase</span>
      </button>
    </div>
  );
}

export default CounterButtons;
