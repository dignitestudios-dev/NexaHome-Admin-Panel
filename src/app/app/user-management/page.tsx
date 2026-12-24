"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import SearchInput from "@/components/global/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAllCategories } from "@/features/categories/categories.hooks";
import { UsersTable } from "./_components/users-table";
import { UserStatusFilter } from "./_components/user-status-filter";
import type {
  UserProfileCompletedFilter,
  UserStatusFilter as StatusFilter,
  UserTypeFilter as TypeFilter,
  UsersStats,
} from "@/features/users/users.types";
import { UserStatsCards } from "./_components/user-stats-cards";

const USER_TYPE_TABS: { label: string; value: TypeFilter }[] = [
  // { label: "All Users", value: "all" },
  { label: "Home owner", value: "user" },
  { label: "Service Providers", value: "service-provider" },
  { label: "Partners", value: "partner" },
];

export default function UserManagementPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [isProfileCompleted, setIsProfileCompleted] =
    useState<UserProfileCompletedFilter>("all");
  const [userType, setUserType] = useState<TypeFilter>("user");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [successMessage, setSuccessMessage] = useState("");
  const [stats, setStats] = useState<UsersStats | undefined>(undefined);
  const [isTableLoading, setIsTableLoading] = useState(true);

  const handleSelectUserType = (nextType: TypeFilter) => {
    setUserType(nextType);
    if (nextType !== "service-provider") {
      setCategoryId("all");
    }
  };

  const { data: allCategories = [], isLoading: categoriesLoading } =
    useAllCategories(userType === "service-provider");

  const categoryOptions = useMemo(
    () =>
      [...allCategories].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
      ),
    [allCategories]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [successMessage]);

  return (
    <div className="min-h-screen bg-[#EAFCFF] px-0 font-sans">
      {successMessage ? (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 shadow-lg">
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      ) : null}
      <div className="flex flex-wrap justify-between items-center gap-3 my-4">
        <h1 className="heading text-[#1C1C1C] tracking-tight">
          User Management
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          {userType === "service-provider" && (
            <Select
              value={categoryId}
              onValueChange={setCategoryId}
              disabled={categoriesLoading}
            >
              <SelectTrigger className="h-[40px] min-w-[200px] rounded-xl border-none bg-white px-3 text-sm font-medium text-[#1A1A1A] shadow-xs">
                <SelectValue
                  placeholder={
                    categoriesLoading ? "Loading categories..." : "All Categories"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categoryOptions.map((cat) => (
                  <SelectItem key={cat._id} value={cat._id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name and email"
          />
          <UserStatusFilter
            status={status}
            isProfileCompleted={isProfileCompleted}
            onApply={({ status: nextStatus, isProfileCompleted: nextProfile }) => {
              setStatus(nextStatus);
              setIsProfileCompleted(nextProfile);
            }}
          />
        </div>
      </div>

      <UserStatsCards
        stats={stats}
        isLoading={isTableLoading && !stats}
        activeType={userType}
        onSelectType={handleSelectUserType}
      />

      <div className="flex gap-4 border-b border-gray-200 mb-6">
        {USER_TYPE_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => handleSelectUserType(tab.value)}
            className={`pb-3 px-1 text-sm font-medium transition-colors border-b-2 ${
              userType === tab.value
                ? "border-[#005864] text-[#005864]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative z-10">
        <UsersTable
          search={debouncedSearch}
          status={status}
          userType={userType}
          categoryId={categoryId === "all" ? undefined : categoryId}
          isProfileCompleted={isProfileCompleted}
          onSuccess={setSuccessMessage}
          onStatsChange={setStats}
          onLoadingChange={setIsTableLoading}
        />
      </div>
    </div>
  );
}
