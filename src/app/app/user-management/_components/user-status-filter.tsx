"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { CgClose } from "react-icons/cg";
import { FaFilter } from "react-icons/fa";
import type {
  UserProfileCompletedFilter,
  UserStatusFilter as UserStatusFilterValue,
} from "@/features/users/users.types";

const STATUS_OPTIONS: { label: string; value: UserStatusFilterValue }[] = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const PROFILE_COMPLETED_OPTIONS: {
  label: string;
  value: UserProfileCompletedFilter;
}[] = [
  { label: "All", value: "all" },
  { label: "Completed", value: "true" },
  { label: "Incomplete", value: "false" },
];

type UserStatusFilterProps = {
  status?: UserStatusFilterValue;
  isProfileCompleted?: UserProfileCompletedFilter;
  onApply: (filters: {
    status: UserStatusFilterValue;
    isProfileCompleted: UserProfileCompletedFilter;
  }) => void;
};

export function UserStatusFilter({
  status = "all",
  isProfileCompleted = "all",
  onApply,
}: UserStatusFilterProps) {
  const [selectedStatus, setSelectedStatus] =
    useState<UserStatusFilterValue>(status);
  const [selectedProfileCompleted, setSelectedProfileCompleted] =
    useState<UserProfileCompletedFilter>(isProfileCompleted);

  useEffect(() => {
    setSelectedStatus(status);
  }, [status]);

  useEffect(() => {
    setSelectedProfileCompleted(isProfileCompleted);
  }, [isProfileCompleted]);

  const handleClearAll = () => {
    setSelectedStatus("all");
    setSelectedProfileCompleted("all");
  };

  const handleApply = () => {
    onApply({
      status: selectedStatus,
      isProfileCompleted: selectedProfileCompleted,
    });
  };

  return (
    <Drawer direction="right">
      <DrawerTrigger asChild>
        <Button className="w-[44px] h-[44px]">
          <FaFilter className="w-[22px] h-[22px] text-white" />
        </Button>
      </DrawerTrigger>
      <DrawerContent className="overflow-hidden">
        <DrawerHeader>
          <DrawerTitle className="heading">Filters</DrawerTitle>
          <DrawerClose asChild>
            <Button className="absolute top-4 right-4">
              <CgClose className="w-[22px] h-[22px] text-white" />
            </Button>
          </DrawerClose>
        </DrawerHeader>

        <div className="space-y-6 p-4 overflow-y-auto">
          <div>
            <div className="mb-4 flex justify-between">
              <span className="text-[20px] font-semibold">Status</span>
              <button
                type="button"
                onClick={handleClearAll}
                className="text-[#005864] underline"
              >
                Clear all
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {STATUS_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-3"
                >
                  <input
                    type="radio"
                    name="user-status"
                    checked={selectedStatus === option.value}
                    onChange={() => setSelectedStatus(option.value)}
                    className="h-4 w-4 accent-[#005864]"
                  />
                  <span className="text-[16px]">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <div className="mb-4">
              <span className="text-[20px] font-semibold">
                Profile Completion
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {PROFILE_COMPLETED_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-3"
                >
                  <input
                    type="radio"
                    name="user-profile-completed"
                    checked={selectedProfileCompleted === option.value}
                    onChange={() => setSelectedProfileCompleted(option.value)}
                    className="h-4 w-4 accent-[#005864]"
                  />
                  <span className="text-[16px]">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <DrawerFooter className="flex w-full justify-center bg-[#F8F8F8]">
          <DrawerClose asChild>
            <Button variant="outline" className="flex-1">
              Cancel
            </Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button onClick={handleApply} className="flex-1">
              Apply
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
