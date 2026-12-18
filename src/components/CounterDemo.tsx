import { useReducer } from "react";

type Action = "increment" | "decrement" | "reset" | "increment_by_5";

function counterReducer(count: number, action: Action): number {
    switch(action){
        case "increment":
            return count + 1;
        
        case "decrement":
            return count - 1;
        
        case "reset":
            return 0;
        
        case "increment_by_5":
            return count + 5;
    }
}

export default function CounterDemo(){
    const [count, dispatch] = useReducer(counterReducer, 0);

    return (
        <>
        <h2>Count: {count}</h2>

        <button onClick={() => dispatch("increment")}>
            Increment
        </button>

        <button onClick={() => dispatch("decrement")}>
            Decrement
        </button>

        <button onClick={() => dispatch("reset")}>
            Reset
        </button>
        <button onClick={() => dispatch("increment_by_5")}>
            Increment by 5
        </button>
        </>
    )
}