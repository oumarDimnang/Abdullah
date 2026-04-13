"use client";

import * as React from "react";
import { format, parse, isValid } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/* ─── DatePicker (date-only, value is "YYYY-MM-DD" string) ──────────── */

interface DatePickerProps {
  /** ISO date string "YYYY-MM-DD" */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled,
  className,
  id,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const selected = React.useMemo(() => {
    if (!value) return undefined;
    const d = parse(value, "yyyy-MM-dd", new Date());
    return isValid(d) ? d : undefined;
  }, [value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          disabled={disabled}
          className={cn(
            "w-full justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className,
          )}
        >
          <CalendarIcon className="mr-2 size-4 shrink-0 opacity-60" />
          {selected ? format(selected, "PPP") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(day) => {
            if (day) {
              onChange(format(day, "yyyy-MM-dd"));
            }
            setOpen(false);
          }}
          defaultMonth={selected}
          captionLayout="dropdown"
        />
      </PopoverContent>
    </Popover>
  );
}

/* ─── DateTimePicker (date + time, value is ISO datetime string) ─────── */

interface DateTimePickerProps {
  /** ISO-ish datetime string like "2025-06-15T14:30" */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function DateTimePicker({
  value,
  onChange,
  placeholder = "Pick date & time",
  disabled,
  className,
  id,
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);

  // Parse date portion
  const selected = React.useMemo(() => {
    if (!value) return undefined;
    const d = new Date(value);
    return isValid(d) ? d : undefined;
  }, [value]);

  // Current time portion (default to 12:00)
  const timePart = React.useMemo(() => {
    if (!value) return "12:00";
    const match = value.match(/T?(\d{2}:\d{2})/);
    return match ? match[1] : "12:00";
  }, [value]);

  const handleDateSelect = (day: Date | undefined) => {
    if (!day) return;
    onChange(`${format(day, "yyyy-MM-dd")}T${timePart}`);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    if (selected) {
      onChange(`${format(selected, "yyyy-MM-dd")}T${newTime}`);
    } else {
      // If no date yet, set today's date
      onChange(`${format(new Date(), "yyyy-MM-dd")}T${newTime}`);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          disabled={disabled}
          className={cn(
            "w-full justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className,
          )}
        >
          <CalendarIcon className="mr-2 size-4 shrink-0 opacity-60" />
          {selected ? (
            `${format(selected, "PPP")} at ${timePart}`
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={handleDateSelect}
          defaultMonth={selected}
          captionLayout="dropdown"
        />
        <div className="border-t border-border px-3 py-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="time-input"
              className="text-sm font-medium text-muted-foreground"
            >
              Time
            </label>
            <input
              id="time-input"
              type="time"
              value={timePart}
              onChange={handleTimeChange}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
