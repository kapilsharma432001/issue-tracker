import { useReducer } from "react";

type Action =
  | { type: "increment"; amount: number }
  | { type: "decrement"; amount: number }
  | { type: "reset" };

function counterReducer(count: number, action: Action): number {
  switch (action.type) {
    case "increment":
      return count + action.amount;

    case "decrement":
      return count - action.amount;

    case "reset":
      return 0;
  }
}

export default function CounterDemo() {
  {
    /** Deciding factor between useReducer and useState is the complexity of the state updates
        If a single component is managing a complex checkout process invloving payment, discounts, delivery charges, taxes and validation, then 
        we should consider useReducer there, even if one component is managing everything
         */
  }
  const [count, dispatch] = useReducer(counterReducer, 0);

  return (
    <>
      <h2>Count: {count}</h2>

      {/* dispatch - informs the client about an action that occurred, 
        then the reducer determines how the state should change */}

      <button onClick={() => dispatch({ type: "decrement", amount: 1 })}>
        Decrement
      </button>
      <button onClick={() => dispatch({ type: "reset"})}>
        Reset
      </button>
      <button onClick={() => dispatch({ type: "increment", amount: 5 })}>
        Increment by 5
      </button>
    </>
  );
}
