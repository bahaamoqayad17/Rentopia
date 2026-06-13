"use client";

import * as React from "react";
import DatePickerComponent from "react-date-picker";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import { cn } from "@/lib/utils";

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

interface DatePickerProps {
  value?: Date | string | null;
  onChange?: (date: Date | undefined) => void;
  onStringChange?: (dateString: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;
  minDate?: Date;
  maxDate?: Date;
}

export function DatePicker({
  value,
  onChange,
  onStringChange,
  placeholder = "اختر التاريخ",
  disabled = false,
  className,
  required = false,
  minDate,
  maxDate,
}: DatePickerProps) {
  const [date, setDate] = React.useState<Value>(() => {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (typeof value === "string") {
      const parsed = new Date(value + "T00:00:00");
      return isNaN(parsed.getTime()) ? null : parsed;
    }
    return null;
  });

  React.useEffect(() => {
    if (value) {
      if (value instanceof Date) {
        setDate(value);
      } else if (typeof value === "string") {
        const parsed = new Date(value + "T00:00:00");
        setDate(isNaN(parsed.getTime()) ? null : parsed);
      }
    } else {
      setDate(null);
    }
  }, [value]);

  const handleChange = (newDate: Value) => {
    setDate(newDate);
    
    const dateValue = Array.isArray(newDate) ? newDate[0] : newDate;
    
    onChange?.(dateValue || undefined);
    
    if (onStringChange) {
      if (dateValue) {
        const year = dateValue.getFullYear();
        const month = String(dateValue.getMonth() + 1).padStart(2, "0");
        const day = String(dateValue.getDate()).padStart(2, "0");
        onStringChange(`${year}-${month}-${day}`);
      } else {
        onStringChange("");
      }
    }
  };

  const dateValue = Array.isArray(date) ? date[0] : date;

  return (
    <div className={cn("date-picker-wrapper", className)}>
      <DatePickerComponent
        onChange={handleChange}
        value={dateValue}
        disabled={disabled}
        required={required}
        minDate={minDate}
        maxDate={maxDate}
        format="y-MM-dd"
        locale="ar"
        clearIcon={null}
        className="w-full"
      />
    </div>
  );
}
