"use client";

import React from "react";
import { Briefcase, Handshake, User } from "lucide-react";
import type { UsersStats, UserTypeFilter } from "@/features/users/users.types";

interface StatCardConfig {
  key: keyof UsersStats;
  title: string;
  subtitle: string;
  type: UserTypeFilter;
  icon: React.ElementType;
}

const STAT_CARDS: StatCardConfig[] = [
  {
    key: "user",
    title: "Home Owners",
    subtitle: "Registered homeowners",
    type: "user",
    icon: User,
  },
  {
    key: "serviceProvider",
    title: "Service Providers",
    subtitle: "Active & listed providers",
    type: "service-provider",
    icon: Briefcase,
  },
  {
    key: "partner",
    title: "Partners",
    subtitle: "Referral & business partners",
    type: "partner",
    icon: Handshake,
  },
];

function formatCount(value?: number) {
  if (typeof value !== "number" || Number.isNaN(value)) return "0";
  return new Intl.NumberFormat("en-US").format(value);
}

interface UserStatsCardsProps {
  stats?: UsersStats;
  isLoading?: boolean;
  activeType: UserTypeFilter;
  onSelectType: (type: UserTypeFilter) => void;
}

export function UserStatsCards({
  stats,
  isLoading = false,
  activeType,
  onSelectType,
}: UserStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
      {STAT_CARDS.map((card) => {
        const Icon = card.icon;
        const isActive = activeType === card.type;
        const count = stats?.[card.key];

        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectType(card.type)}
            className={`group text-left rounded-[24px] overflow-hidden bg-white shadow-sm transition-all duration-200 cursor-pointer border-2 ${
              isActive
                ? "border-[#005864] shadow-md"
                : "border-transparent hover:border-[#005864]/30 hover:shadow-md"
            }`}
          >
            <div className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className={`p-4 rounded-2xl transition-colors shrink-0 ${
                    isActive
                      ? "bg-[#005864] text-white"
                      : "bg-[#E6EEEE] text-[#004D4D] group-hover:bg-[#d7e7e9]"
                  }`}
                >
                  <Icon className="w-7 h-7" strokeWidth={2.2} />
                </div>

                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-gray-500 truncate">
                    {card.title}
                  </p>
                  {isLoading && !stats ? (
                    <div className="h-8 w-20 bg-gray-100 rounded-md animate-pulse mt-1" />
                  ) : (
                    <h2 className="text-[28px] font-semibold tracking-tight text-[#1C1C1C] leading-tight mt-0.5">
                      {formatCount(count)}
                    </h2>
                  )}
                </div>
              </div>

              {isActive && (
                <span className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#E6EEEE] text-[#005864]">
                  Selected
                </span>
              )}
            </div>

            <div
              className={`py-2.5 px-5 text-[12px] font-light transition-colors ${
                isActive
                  ? "bg-[#005864] text-white"
                  : "bg-[#F4FAFA] text-[#005864]/80 group-hover:bg-[#E6EEEE]"
              }`}
            >
              {card.subtitle}
            </div>
          </button>
        );
      })}
    </div>
  );
}
