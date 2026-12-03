"use client";

import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { useUnassignedCategories } from "@/features/parent-categories/parent-categories.hooks";
import type { SelectedChildCategory } from "@/features/parent-categories/parent-categories.types";
import type { Category } from "@/features/categories/categories.types";
import { cn } from "@/lib/utils";

interface ChildCategoryPickerProps {
  label: string;
  helperText?: string;
  selected: SelectedChildCategory[];
  onChange: (selected: SelectedChildCategory[]) => void;
  disabled?: boolean;
  enabled?: boolean;
}

const PICKER_PAGE_SIZE = 6;

function getInitials(name?: string) {
  if (!name) return "NA";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ChildCategoryPicker({
  label,
  helperText,
  selected,
  onChange,
  disabled,
  enabled = true,
}: ChildCategoryPickerProps) {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!enabled) {
      setSearchInput("");
      setDebouncedSearch("");
      setPage(1);
    }
  }, [enabled]);

  const { data, isLoading, isFetching, isError, error } =
    useUnassignedCategories(
      {
        page,
        limit: PICKER_PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: "all",
      },
      enabled
    );

  const categories = data?.categories ?? [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 1;
  const currentPage = pagination?.currentPage ?? page;
  const totalItems = pagination?.totalItems ?? categories.length;

  const selectedIds = new Set(selected.map((item) => item._id));

  const toggleCategory = (category: Category) => {
    if (disabled) return;
    if (selectedIds.has(category._id)) {
      onChange(selected.filter((item) => item._id !== category._id));
    } else {
      onChange([...selected, { _id: category._id, name: category.name }]);
    }
  };

  const removeSelected = (id: string) => {
    if (disabled) return;
    onChange(selected.filter((item) => item._id !== id));
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <Label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Layers className="h-4 w-4 text-[#005864]" />
          {label}
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-100 px-1.5 text-xs font-semibold text-slate-600">
            {selected.length}
          </span>
        </Label>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            disabled={disabled}
            className="text-xs text-slate-400 transition hover:text-red-600 disabled:opacity-50"
          >
            Clear all
          </button>
        )}
      </div>

      {helperText && (
        <p className="text-xs text-slate-500">{helperText}</p>
      )}

      {/* Selected chips (always visible across search & pagination) */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-100 bg-slate-50/80 p-2.5">
          {selected.map((cat) => (
            <span
              key={cat._id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#005864]/20 bg-[#005864]/5 px-2.5 py-1 text-xs font-medium text-[#005864]"
            >
              <span>{cat.name || cat._id}</span>
              <button
                type="button"
                onClick={() => removeSelected(cat._id)}
                disabled={disabled}
                className="rounded-full p-0.5 opacity-70 transition hover:bg-black/10 hover:opacity-100 disabled:opacity-50"
                aria-label={`Remove ${cat.name || cat._id}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Search input */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search available child categories..."
          disabled={disabled}
          className="h-9 rounded-lg border-slate-200 bg-slate-50 pl-9 pr-8 text-sm focus-visible:ring-[#005864]"
        />
        {isFetching && !isLoading && (
          <Loader2 className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-[#005864]" />
        )}
      </div>

      {/* Paginated list */}
      <div className="overflow-hidden rounded-lg border border-slate-200">
        {isError ? (
          <div className="px-4 py-6 text-center text-xs text-red-600">
            {(error as Error)?.message ?? "Failed to load available categories."}
          </div>
        ) : isLoading ? (
          <div className="flex items-center justify-center py-8 text-xs text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#005864]" />
            Loading available categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-slate-400">
            {debouncedSearch
              ? `No unassigned categories matching "${debouncedSearch}".`
              : "No unassigned categories available."}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
            {categories.map((cat) => {
              const isChecked = selectedIds.has(cat._id);
              return (
                <label
                  key={cat._id}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 transition-colors",
                    isChecked
                      ? "bg-[#005864]/5"
                      : "bg-white hover:bg-slate-50",
                    disabled && "cursor-not-allowed opacity-60"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={() => toggleCategory(cat)}
                      disabled={disabled}
                      className="border-slate-300 data-[state=checked]:border-[#005864] data-[state=checked]:bg-[#005864]"
                    />
                    <Avatar className="h-7 w-7 rounded-md shrink-0">
                      <AvatarImage
                        src={cat.icon?.location ?? undefined}
                        alt={cat.name}
                        className="object-cover"
                      />
                      <AvatarFallback className="rounded-md bg-[#005864] text-[10px] font-medium text-white">
                        {getInitials(cat.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate text-sm font-medium text-slate-800">
                      {cat.name}
                    </span>
                  </div>
                  {cat.isActive === false || cat.isActive === "inactive" ? (
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                      Inactive
                    </span>
                  ) : null}
                </label>
              );
            })}
          </div>
        )}

        {/* Pagination footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3 py-2 text-xs text-slate-500">
          <span>
            {totalItems} available • Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={disabled || currentPage <= 1 || isLoading}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={disabled || currentPage >= totalPages || isLoading}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
