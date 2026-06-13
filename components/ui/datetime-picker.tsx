"use client";

import * as React from "react";
import DateTimePicker from "react-datetime-picker";
import DatePicker from "react-date-picker";
import "react-datetime-picker/dist/DateTimePicker.css";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import "react-clock/dist/Clock.css";
import { cn } from "@/lib/utils";

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

interface DateTimePickerComponentProps {
  value?: Date | string | null;
  onChange?: (date: Date | null) => void;
  onStringChange?: (dateString: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;
  showTime?: boolean;
  minDate?: Date;
  maxDate?: Date;
}

export function DateTimePickerComponent({
  value,
  onChange,
  onStringChange,
  placeholder = "اختر التاريخ والوقت",
  disabled = false,
  className,
  required = false,
  showTime = true,
  minDate,
  maxDate,
}: DateTimePickerComponentProps) {
  const [date, setDate] = React.useState<Value>(() => {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (typeof value === "string") {
      const parsed = new Date(value);
      return isNaN(parsed.getTime()) ? null : parsed;
    }
    return null;
  });

  React.useEffect(() => {
    if (value) {
      if (value instanceof Date) {
        setDate(value);
      } else if (typeof value === "string") {
        const parsed = new Date(value);
        setDate(isNaN(parsed.getTime()) ? null : parsed);
      }
    } else {
      setDate(null);
    }
  }, [value]);

  const handleChange = (newDate: Value) => {
    setDate(newDate);
    
    const dateValue = Array.isArray(newDate) ? newDate[0] : newDate;
    
    onChange?.(dateValue);
    
    if (onStringChange) {
      if (dateValue) {
        const year = dateValue.getFullYear();
        const month = String(dateValue.getMonth() + 1).padStart(2, "0");
        const day = String(dateValue.getDate()).padStart(2, "0");
        
        if (showTime) {
          const hours = String(dateValue.getHours()).padStart(2, "0");
          const minutes = String(dateValue.getMinutes()).padStart(2, "0");
          onStringChange(`${year}-${month}-${day}T${hours}:${minutes}`);
        } else {
          onStringChange(`${year}-${month}-${day}`);
        }
      } else {
        onStringChange("");
      }
    }
  };

  const dateValue = Array.isArray(date) ? date[0] : date;

  if (showTime) {
    return (
      <div className={cn("datetime-picker-wrapper", className)}>
        <DateTimePicker
          onChange={handleChange}
          value={dateValue}
          disabled={disabled}
          required={required}
          minDate={minDate}
          maxDate={maxDate}
          format="y-MM-dd HH:mm"
          locale="ar"
          clearIcon={null}
          calendarIcon={null}
          disableClock={false}
          className="w-full"
        />
      </div>
    );
  }

  return (
    <div className={cn("date-picker-wrapper", className)}>
      <DatePicker
        onChange={handleChange}
        value={dateValue}
        disabled={disabled}
        required={required}
        minDate={minDate}
        maxDate={maxDate}
        format="y-MM-dd"
        locale="ar"
        clearIcon={null}
        calendarIcon={null}
        className="w-full"
      />
    </div>
  );
}

// Re-export for backward compatibility
export { DateTimePickerComponent as DateTimePicker };
