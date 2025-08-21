"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "./DemoComponents";

type Operation = "+" | "-" | "*" | "/" | null;
type CalculatorState = {
  currentValue: string;
  previousValue: string | null;
  operation: Operation;
  waitingForOperand: boolean;
  error: string | null;
};

export function Calculator() {
  const [state, setState] = useState<CalculatorState>({
    currentValue: "0",
    previousValue: null,
    operation: null,
    waitingForOperand: false,
    error: null,
  });

  const clearAll = useCallback(() => {
    setState({
      currentValue: "0",
      previousValue: null,
      operation: null,
      waitingForOperand: false,
      error: null,
    });
  }, []);

  const clearEntry = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentValue: "0",
      error: null,
    }));
  }, []);

  const inputDigit = useCallback((digit: string) => {
    if (state.error) return;

    if (state.waitingForOperand) {
      setState(prev => ({
        ...prev,
        currentValue: digit,
        waitingForOperand: false,
      }));
    } else {
      setState(prev => ({
        ...prev,
        currentValue: prev.currentValue === "0" ? digit : prev.currentValue + digit,
      }));
    }
  }, [state.error, state.waitingForOperand]);

  const inputDecimal = useCallback(() => {
    if (state.error) return;

    if (state.waitingForOperand) {
      setState(prev => ({
        ...prev,
        currentValue: "0.",
        waitingForOperand: false,
      }));
    } else if (state.currentValue.indexOf(".") === -1) {
      setState(prev => ({
        ...prev,
        currentValue: prev.currentValue + ".",
      }));
    }
  }, [state.error, state.waitingForOperand, state.currentValue]);

  const performOperation = useCallback((nextOperation: Operation) => {
    if (state.error) return;

    const inputValue = parseFloat(state.currentValue);

    if (state.previousValue === null) {
      setState(prev => ({
        ...prev,
        previousValue: state.currentValue,
        operation: nextOperation,
        waitingForOperand: true,
      }));
    } else if (state.operation) {
      const previousValue = parseFloat(state.previousValue);
      let newValue: number;

      try {
        switch (state.operation) {
          case "+":
            newValue = previousValue + inputValue;
            break;
          case "-":
            newValue = previousValue - inputValue;
            break;
          case "*":
            newValue = previousValue * inputValue;
            break;
          case "/":
            if (inputValue === 0) {
              setState(prev => ({
                ...prev,
                error: "Cannot divide by zero",
                currentValue: "Error",
              }));
              return;
            }
            newValue = previousValue / inputValue;
            break;
          default:
            return;
        }

        setState(prev => ({
          ...prev,
          currentValue: String(newValue),
          previousValue: String(newValue),
          operation: nextOperation,
          waitingForOperand: true,
        }));
      } catch {
        setState(prev => ({
          ...prev,
          error: "Calculation error",
          currentValue: "Error",
        }));
      }
    }
  }, [state.currentValue, state.previousValue, state.operation, state.error]);

  const calculate = useCallback(() => {
    if (state.error || !state.operation || state.previousValue === null) return;

    performOperation(null);
  }, [state.error, state.operation, state.previousValue, performOperation]);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key >= "0" && event.key <= "9") {
      inputDigit(event.key);
    } else if (event.key === ".") {
      inputDecimal();
    } else if (event.key === "+" || event.key === "-" || event.key === "*" || event.key === "/") {
      event.preventDefault();
      performOperation(event.key as Operation);
    } else if (event.key === "Enter" || event.key === "=") {
      event.preventDefault();
      calculate();
    } else if (event.key === "Escape") {
      event.preventDefault();
      clearAll();
    } else if (event.key === "Backspace") {
      event.preventDefault();
      if (state.currentValue.length > 1) {
        setState(prev => ({
          ...prev,
          currentValue: prev.currentValue.slice(0, -1),
        }));
      } else {
        setState(prev => ({
          ...prev,
          currentValue: "0",
        }));
      }
    }
  }, [inputDigit, inputDecimal, performOperation, calculate, clearAll, state.currentValue]);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  const formatDisplayValue = (value: string) => {
    if (value === "Error") return value;
    
    const num = parseFloat(value);
    if (isNaN(num)) return "0";
    
    // Handle large numbers and decimals
    if (Math.abs(num) >= 1e9 || (Math.abs(num) < 1e-9 && num !== 0)) {
      return num.toExponential(6);
    }
    
    // Limit decimal places for readability
    const decimalPlaces = value.includes(".") ? value.split(".")[1]?.length || 0 : 0;
    if (decimalPlaces > 8) {
      return num.toFixed(8);
    }
    
    return value;
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* Display */}
      <div className="bg-[var(--app-card-bg)] backdrop-blur-md rounded-xl shadow-lg border border-[var(--app-card-border)] p-6 mb-4">
        <div className="text-right">
          {state.error ? (
            <div className="text-[var(--ock-text-error)] text-sm mb-1">
              {state.error}
            </div>
          ) : (
            <div className="text-[var(--app-foreground-muted)] text-sm mb-1">
              {state.previousValue && state.operation ? `${state.previousValue} ${state.operation}` : ""}
            </div>
          )}
          <div className="text-3xl font-mono font-medium text-[var(--app-foreground)] break-all">
            {formatDisplayValue(state.currentValue)}
          </div>
        </div>
      </div>

      {/* Calculator Buttons */}
      <div className="grid grid-cols-4 gap-3">
        {/* Row 1 */}
        <Button
          variant="secondary"
          size="lg"
          onClick={clearAll}
          className="col-span-2 h-16 text-lg font-medium"
        >
          AC
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={clearEntry}
          className="h-16 text-lg font-medium"
        >
          C
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => performOperation("/")}
          className="h-16 text-lg font-medium"
        >
          ÷
        </Button>

        {/* Row 2 */}
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("7")}
          className="h-16 text-lg font-medium"
        >
          7
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("8")}
          className="h-16 text-lg font-medium"
        >
          8
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("9")}
          className="h-16 text-lg font-medium"
        >
          9
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => performOperation("*")}
          className="h-16 text-lg font-medium"
        >
          ×
        </Button>

        {/* Row 3 */}
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("4")}
          className="h-16 text-lg font-medium"
        >
          4
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("5")}
          className="h-16 text-lg font-medium"
        >
          5
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("6")}
          className="h-16 text-lg font-medium"
        >
          6
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => performOperation("-")}
          className="h-16 text-lg font-medium"
        >
          −
        </Button>

        {/* Row 4 */}
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("1")}
          className="h-16 text-lg font-medium"
        >
          1
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("2")}
          className="h-16 text-lg font-medium"
        >
          2
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("3")}
          className="h-16 text-lg font-medium"
        >
          3
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => performOperation("+")}
          className="h-16 text-lg font-medium"
        >
          +
        </Button>

        {/* Row 5 */}
        <Button
          variant="secondary"
          size="lg"
          onClick={() => inputDigit("0")}
          className="col-span-2 h-16 text-lg font-medium"
        >
          0
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={inputDecimal}
          className="h-16 text-lg font-medium"
        >
          .
        </Button>
        <Button
          variant="primary"
          size="lg"
          onClick={calculate}
          className="h-16 text-lg font-medium"
        >
          =
        </Button>
      </div>
    </div>
  );
}
