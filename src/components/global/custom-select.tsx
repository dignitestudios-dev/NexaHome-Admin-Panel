// components/CustomSelect.tsx

"use client";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { ChevronDown } from "lucide-react";

type Option = {
  label: string;
  value: string;
};

type CustomSelectProps = {
  value?: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
};

export default function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select",
  className = "",
}: CustomSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <div
        className={`relative 
          w-full
          h-[48px]
          rounded-[12px]
          bg-[rgba(244,244,244,0.6)]
          text-[15px]
          font-medium
          text-[#1A1A1A]
          flex
          items-center
          cursor-pointer
          transition-colors
          hover:bg-[rgba(244,244,244,0.9)]
          ${className}
        `}
      >
        <SelectTrigger className="w-full h-full border-0 pl-4 pr-10 shadow-none focus:ring-0 focus:ring-offset-0 focus-visible:ring-2 focus-visible:ring-[#005864]/20 [&>svg]:hidden rounded-[12px] bg-transparent text-left font-medium text-[#1A1A1A] data-placeholder:font-normal data-placeholder:text-[#959393]">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        {/* Custom Arrow */}
        <ChevronDown
          size={18}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#005864] pointer-events-none transition-transform"
        />
      </div>

      <SelectContent
        position="popper"
        side="bottom"
        align="start"
        sideOffset={6}
        className="w-[var(--radix-select-trigger-width)] max-h-[300px] rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-xl"
      >
        {options.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
