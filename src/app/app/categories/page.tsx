"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import SearchInput from "@/components/global/search-input";
import { CategoriesTable } from "./_components/categories-table";
import { AddCategoryModal } from "./_components/add-category-modal";
import { ParentCategoriesTable } from "./_components/parent-categories-table";
import { ParentCategoryModal } from "./_components/parent-category-modal";
import { Button } from "@/components/ui/button";

const CATEGORY_TABS = ["Categories", "Parent Categories"] as const;
type CategoryTab = (typeof CATEGORY_TABS)[number];

const CategoriesPage = () => {
  const [activeTab, setActiveTab] = useState<CategoryTab>("Categories");
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isAddParentOpen, setIsAddParentOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, activeTab]);

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [successMessage]);

  const handleTabChange = (tab: CategoryTab) => {
    setActiveTab(tab);
    setSearch("");
    setDebouncedSearch("");
    setPage(1);
  };

  return (
    <div>
      {successMessage ? (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 shadow-lg">
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 py-4 relative">
        <h1 className="heading">Categories</h1>
        <div className="flex items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={
              activeTab === "Parent Categories"
                ? "Search parent categories"
                : "Search"
            }
          />
          {activeTab === "Categories" ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAddCategoryOpen(true)}
              className="w-[141px] h-[38px] bg-white border-0 cursor-pointer shadow-none rounded-[12px] px-[10px] py-[10px] flex flex-row justify-center items-center gap-[10px] text-[#005864] font-semibold text-[14px] leading-[18px] hover:bg-white"
            >
              <span>+</span> Add Category
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAddParentOpen(true)}
              className="h-[38px] bg-white border-0 cursor-pointer shadow-none rounded-[12px] px-4 py-[10px] flex flex-row justify-center items-center gap-2 text-[#005864] font-semibold text-[14px] leading-[18px] hover:bg-white"
            >
              <span>+</span> Add Parent Category
            </Button>
          )}
        </div>
      </div>

      <div className="flex justify-between pb-4">
        <div className="inline-flex items-center gap-1 rounded-[10px] bg-white p-1">
          {CATEGORY_TABS.map((tab) => (
            <Button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`min-w-[152px] px-4 ${
                activeTab !== tab ? "bg-white text-[#181818CC] hover:bg-slate-50" : ""
              }`}
            >
              {tab}
            </Button>
          ))}
        </div>
      </div>

      <div className="relative z-10">
        {activeTab === "Categories" ? (
          <CategoriesTable
            page={page}
            search={debouncedSearch}
            status="all"
            onPageChange={setPage}
          />
        ) : (
          <ParentCategoriesTable
            search={debouncedSearch}
            onSuccess={(msg) => setSuccessMessage(msg)}
          />
        )}
      </div>

      <AddCategoryModal
        open={isAddCategoryOpen}
        onOpenChange={setIsAddCategoryOpen}
        onSuccess={() => {
          setPage(1);
          setSuccessMessage("Category added successfully.");
        }}
      />

      <ParentCategoryModal
        open={isAddParentOpen}
        mode="create"
        onOpenChange={setIsAddParentOpen}
        onSuccess={(msg) => setSuccessMessage(msg)}
      />
    </div>
  );
};

export default CategoriesPage;
