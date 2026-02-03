import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [solved, setSolved] = useState(false);

  // --- THEME LOGIC START ---
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((curr) => (curr === "light" ? "dark" : "light"));
  };
  // --- THEME LOGIC END ---

  // Helper to check if char is an operator
  const isOp = (symbol) => /[*/+-]/.test(symbol);

  const buttonPress = (symbol) => {
    // 1. CLEAR
    if (symbol === "clear") {
      setDisplay("0");
      setExpression("");
      setSolved(false);
      return;
    }

    // 2. EQUALS
    if (symbol === "=") {
      calculate();
      return;
    }

    // 3. OPERATOR HANDLING
    if (isOp(symbol)) {
      // TEST 14 FIX: If we just solved, continue with the answer as the start
      if (solved) {
        setExpression(display + symbol);
        setSolved(false);
        setDisplay(symbol);
        return;
      }
      
      // Standard Operator add
      setExpression((prev) => prev + symbol);
      setDisplay(symbol);
      return;
    }

    // 4. DECIMAL HANDLING
    if (symbol === ".") {
      // If we just solved, start fresh with "0."
      if (solved) {
        setDisplay("0.");
        setExpression("0.");
        setSolved(false);
        return;
      }
      // Prevent double decimals in current number
      const currentNum = display.split(/[*/+-]/).pop();
      if (currentNum && currentNum.includes(".")) return;
      
      setExpression((prev) => prev + symbol);
      setDisplay((prev) => (prev === "0" || isOp(prev) ? "0." : prev + symbol));
      return;
    }

    // 5. NUMBER HANDLING
    if (solved) {
      // TEST 14 FIX: If solved and typing number, start completely fresh
      setDisplay(symbol);
      setExpression(symbol);
      setSolved(false);
    } else {
      // Standard number add
      setExpression((prev) => {
        // Prevent leading zeros (000)
        if (prev === "0" && symbol === "0") return prev; 
        if (prev === "0" && symbol !== "0") return symbol;
        return prev + symbol;
      });
      
      // Update display (if display was an operator or 0, replace it, else append)
      setDisplay((prev) => (prev === "0" || isOp(prev) ? symbol : prev + symbol));
    }
  };

  const calculate = () => {
    // TEST 13 & 9 FIX: The "End Boss" Regex
    // We need to replace any sequence of operators with the LAST one...
    // UNLESS the last one is '-', then we keep the one before it too.
    
    // Example: "5 * - + 5" -> "5 + 5"
    // Example: "5 * - 5"   -> "5 * - 5"

    const sanitized = expression.replace(/([*/+-]+)/g, (match) => {
      // If the match ends in minus (and is at least 2 chars long), keep the last 2
      if (match.endsWith("-") && match.length > 1) {
         // Example match: "*-" or "/+-"
         // We want the last char (minus) AND the one before it.
         return match.slice(-2);
      }
      // Otherwise, just take the very last operator
      return match.slice(-1);
    });

    try {
      // TEST 9 FIX: Evaluate the sanitized string
      // eslint-disable-next-line no-eval
      const result = eval(sanitized);
      setDisplay(String(result));
      setExpression(String(result)); // Prepare expression for next operator
      setSolved(true); // Flag that we just finished
    } catch (err) {
      setDisplay("Error");
      setSolved(true);
    }
  };

  return (
    <div className="container">
      
      {/* THE TOGGLE BUTTON */}
      <button onClick={toggleTheme} className="theme-toggle">
        {theme === "light" ? "Dark Mode ON" : "Dark Mode OFF"}
      </button>

      <div className="calculator">
        <div className="display-window">
          <div className="expression">{expression}</div>
          <div id="display" className="answer">{display}</div>
        </div>
        
        <div className="buttons">
          <button id="clear" onClick={() => buttonPress("clear")} className="btn clear">AC</button>
          <button id="divide" onClick={() => buttonPress("/")} className="btn operator">/</button>
          <button id="multiply" onClick={() => buttonPress("*")} className="btn operator">x</button>
          
          <button id="seven" onClick={() => buttonPress("7")} className="btn">7</button>
          <button id="eight" onClick={() => buttonPress("8")} className="btn">8</button>
          <button id="nine" onClick={() => buttonPress("9")} className="btn">9</button>
          <button id="subtract" onClick={() => buttonPress("-")} className="btn operator">-</button>
          
          <button id="four" onClick={() => buttonPress("4")} className="btn">4</button>
          <button id="five" onClick={() => buttonPress("5")} className="btn">5</button>
          <button id="six" onClick={() => buttonPress("6")} className="btn">6</button>
          <button id="add" onClick={() => buttonPress("+")} className="btn operator">+</button>
          
          <button id="one" onClick={() => buttonPress("1")} className="btn">1</button>
          <button id="two" onClick={() => buttonPress("2")} className="btn">2</button>
          <button id="three" onClick={() => buttonPress("3")} className="btn">3</button>
          
          <button id="equals" onClick={() => buttonPress("=")} className="btn equal">=</button>
          <button id="zero" onClick={() => buttonPress("0")} className="btn zero">0</button>
          <button id="decimal" onClick={() => buttonPress(".")} className="btn">.</button>
        </div>
      </div>
      <div className="footer">by AJ</div>
    </div>
  );
}

export default App;