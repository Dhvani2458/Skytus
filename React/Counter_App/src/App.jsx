
import { useState } from "react";
import Counter from "./components/Counter";
import CounterButtons from "./components/CounterButtons";
import "./App.css";

const MAX_LIMIT = 20;

function App() {
  const [count, setCount] = useState(0);

  const increaseCount = () => {
    setCount((previousCount) => previousCount + 1);
  };

  const decreaseCount = () => {
    setCount((previousCount) =>
      Math.max(0, previousCount - 1)
    );
  };

  const resetCount = () => {
    setCount(0);
  };

  return (
    <main className="app-container">
      <section className="counter-card">
        <div className="app-icon">↗</div>

        <p className="eyebrow">REACT PRACTICAL PROJECT</p>

        <h2>Counter App</h2>

        <p className="subtitle">
          A simple way to keep track of your numbers.
        </p>

        <Counter count={count} limit={MAX_LIMIT} />

        {count > MAX_LIMIT && (
          <div className="warning-message">
            ⚠️ Warning! You have exceeded the maximum limit of {MAX_LIMIT}.
          </div>
        )}

        {count === MAX_LIMIT && (
          <div className="limit-message">
            Maximum limit reached! You can increase further, but be careful.
          </div>
        )}

        <CounterButtons
          count={count}
          onIncrease={increaseCount}
          onDecrease={decreaseCount}
          onReset={resetCount}
        />

        <div className="counter-footer">
          <span>MIN: 0</span>
          <span>MAX: {MAX_LIMIT}</span>
        </div>
      </section>

      <footer>
        Built with React & useState
      </footer>
    </main>
  );
}

export default App;
