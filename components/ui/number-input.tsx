"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface NumberInputProps extends Omit<React.ComponentProps<"input">, "type" | "value" | "onChange"> {
  value: number | string;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  allowEmpty?: boolean;
  emptyValue?: number;
}

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ 
    className, 
    value, 
    onChange, 
    min, 
    max, 
    step = 1,
    allowEmpty = false,
    emptyValue = 0,
    placeholder,
    ...props 
  }, ref) => {
    const [displayValue, setDisplayValue] = React.useState<string>(
      value === 0 || value === "" ? "" : String(value)
    );
    const [isFocused, setIsFocused] = React.useState(false);

    // Sync displayValue when value prop changes externally
    React.useEffect(() => {
      if (!isFocused) {
        setDisplayValue(value === 0 || value === "" ? "" : String(value));
      }
    }, [value, isFocused]);

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      // Select all text on focus for easy replacement
      e.target.select();
    };

    const handleBlur = () => {
      setIsFocused(false);
      
      if (displayValue === "" || displayValue === "-") {
        setDisplayValue("");
        onChange(emptyValue);
        return;
      }

      let numValue = parseFloat(displayValue);
      
      if (isNaN(numValue)) {
        setDisplayValue("");
        onChange(emptyValue);
        return;
      }

      // Apply min/max constraints
      if (min !== undefined && numValue < min) {
        numValue = min;
      }
      if (max !== undefined && numValue > max) {
        numValue = max;
      }

      setDisplayValue(numValue === 0 ? "" : String(numValue));
      onChange(numValue);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value;
      
      // Allow empty input
      if (inputValue === "") {
        setDisplayValue("");
        if (allowEmpty) {
          onChange(emptyValue);
        }
        return;
      }

      // Allow negative sign at the beginning
      if (inputValue === "-" && (min === undefined || min < 0)) {
        setDisplayValue("-");
        return;
      }

      // Allow decimal point
      if (inputValue.endsWith(".") && !inputValue.slice(0, -1).includes(".")) {
        setDisplayValue(inputValue);
        return;
      }

      // Validate number
      const numValue = parseFloat(inputValue);
      if (!isNaN(numValue)) {
        setDisplayValue(inputValue);
        onChange(numValue);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      // Handle arrow up/down for incrementing/decrementing
      if (e.key === "ArrowUp") {
        e.preventDefault();
        const currentValue = parseFloat(displayValue) || 0;
        let newValue = currentValue + step;
        if (max !== undefined && newValue > max) newValue = max;
        setDisplayValue(String(newValue));
        onChange(newValue);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        const currentValue = parseFloat(displayValue) || 0;
        let newValue = currentValue - step;
        if (min !== undefined && newValue < min) newValue = min;
        setDisplayValue(newValue === 0 ? "" : String(newValue));
        onChange(newValue);
      }
    };

    return (
      <input
        type="text"
        inputMode="decimal"
        ref={ref}
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || "0"}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className,
        )}
        {...props}
      />
    );
  },
);
NumberInput.displayName = "NumberInput";

export { NumberInput };

