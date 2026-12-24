"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Coins, Eye, Trash2 } from "lucide-react";
import {
  useAddProviderCredits,
  useDeleteUser,
  useUsers,
} from "@/features/users/users.hooks";
import type {
  User,
  UserProfileCompletedFilter,
  UsersStats,
  UserStatusFilter,
  UserTypeFilter,
} from "@/features/users/users.types";
import { formatDate } from "@/lib/date";
import Pagination from "@/components/global/pagination";
import { UserDetailsModal } from "./user-details-modal";
import { DeleteUserModal } from "./delete-user-modal";
import {
  CreditProviderModal,
  PROVIDER_STATIC_CREDIT_AMOUNT,
} from "./credit-provider-modal";

const USERS_PER_PAGE = 10;

const actionButtonClass =
  "inline-flex items-center justify-center w-9 h-9 rounded-full transition cursor-pointer";

function getInitials(name?: string) {
  if (!name) return "NA";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatRole(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export const UsersTable = ({
  search = "",
  status = "all",
  userType = "all",
  categoryId = "",
  isProfileCompleted = "all",
  onSuccess,
  onStatsChange,
  onLoadingChange,
}: {
  search?: string;
  status?: UserStatusFilter;
  userType?: UserTypeFilter;
  categoryId?: string;
  isProfileCompleted?: UserProfileCompletedFilter;
  onSuccess?: (message: string) => void;
  onStatsChange?: (stats: UsersStats) => void;
  onLoadingChange?: (loading: boolean) => void;
}) => {
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [creditProvider, setCreditProvider] = useState<User | null>(null);
  const [creditError, setCreditError] = useState("");

  useEffect(() => {
    setPage(1);
  }, [search, status, userType, categoryId, isProfileCompleted]);

  const { data, isLoading, isError, error } = useUsers(
    page,
    USERS_PER_PAGE,
    search,
    status,
    userType,
    userType === "service-provider" ? categoryId : undefined,
    isProfileCompleted
  );

  useEffect(() => {
    if (data?.stats) {
      onStatsChange?.(data.stats);
    }
  }, [data?.stats, onStatsChange]);

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  const deleteUser = useDeleteUser();
  const addProviderCredits = useAddProviderCredits();

  const users = data?.users ?? [];
  const totalPages = data?.totalPages ?? 1;
  const isProviderTab = userType === "service-provider";

  const handlePrev = () => {
    if (page > 1) setPage((prev) => prev - 1);
  };

  const handleNext = () => {
    if (page < totalPages) setPage((prev) => prev + 1);
  };

  const handleDeleteConfirm = (userId: string) => {
    setDeleteError("");
    deleteUser.mutate(userId, {
      onSuccess: () => {
        if (selectedUser?._id === userId) {
          setSelectedUser(null);
        }
        setDeletingUser(null);
        onSuccess?.("User deleted successfully.");
      },
      onError: (err) => {
        setDeleteError(
          err instanceof Error ? err.message : "Failed to delete user."
        );
      },
    });
  };

  const handleCreditConfirm = (userId: string) => {
    setCreditError("");
    addProviderCredits.mutate(
      { userId, amount: PROVIDER_STATIC_CREDIT_AMOUNT },
      {
        onSuccess: () => {
          setCreditProvider(null);
          onSuccess?.(
            `Added ${PROVIDER_STATIC_CREDIT_AMOUNT.toLocaleString()} credits to provider wallet.`
          );
        },
        onError: (err) => {
          setCreditError(
            err instanceof Error ? err.message : "Failed to add wallet credits."
          );
        },
      }
    );
  };

  return (
    <>
      <div className="rounded-3xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="font-light">
              <TableHead className="rounded-l-3xl">Name</TableHead>
              {isProviderTab && <TableHead>Company Name</TableHead>}
              <TableHead>Email</TableHead>
              <TableHead>Join Date</TableHead>
              <TableHead>User Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="rounded-r-3xl text-center">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isError ? (
              <TableRow>
                <TableCell
                  colSpan={isProviderTab ? 7 : 6}
                  className="h-24 text-center text-red-600"
                >
                  ⚠ {(error as Error)?.message ?? "Failed to load users."}
                </TableCell>
              </TableRow>
            ) : isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={isProviderTab ? 7 : 6}
                  className="h-24 text-center"
                >
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                    <span className="ml-2">Loading...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : users.length ? (
              users.map((user) => {
                const userStatus = user.isDeactivatedByAdmin
                  ? "Inactive"
                  : "Active";

                return (
                  <TableRow
                    key={user._id}
                    className="font-normal hover:bg-gray-50 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={
                              typeof user.profilePicture === "string"
                                ? user.profilePicture
                                : user.profilePicture?.location ?? undefined
                            }
                            alt={user.name}
                          />
                          <AvatarFallback className="bg-[#212121] text-white font-medium text-[12px]">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{user.name}</span>
                      </div>
                    </TableCell>

                    {isProviderTab && (
                      <TableCell className="font-medium text-slate-700">
                        {user.companyName || "—"}
                      </TableCell>
                    )}

                    <TableCell>{user.email}</TableCell>

                    <TableCell>{formatDate(user.joinDate)}</TableCell>

                    <TableCell>{formatRole(user.role)}</TableCell>

                    <TableCell>
                      <span
                        className={`font-medium ${
                          userStatus === "Active"
                            ? "text-[#16BC4E]"
                            : "text-[#FF0000]"
                        }`}
                      >
                        {userStatus}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          className={`${actionButtonClass} bg-[#F0F5F6] text-[#005864] hover:bg-[#e2eced]`}
                          aria-label={`View ${user.name}`}
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>

                        {isProviderTab && (
                          <button
                            type="button"
                            onClick={() => {
                              setCreditError("");
                              setCreditProvider(user);
                            }}
                            className={`${actionButtonClass} bg-[#EAF1F2] text-[#005864] hover:bg-[#d7e7e9]`}
                            aria-label={`Add ${PROVIDER_STATIC_CREDIT_AMOUNT} credits to ${user.name}`}
                            title={`Add ${PROVIDER_STATIC_CREDIT_AMOUNT.toLocaleString()} Credits`}
                          >
                            <Coins size={17} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError("");
                            setDeletingUser(user);
                          }}
                          className={`${actionButtonClass} bg-red-50 text-red-600 hover:bg-red-100`}
                          aria-label={`Delete ${user.name}`}
                          title="Delete User"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={isProviderTab ? 7 : 6}
                  className="h-24 text-center"
                >
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {!isLoading && !isError && totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}

      <UserDetailsModal
        open={!!selectedUser}
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onUserUpdated={setSelectedUser}
      />

      <DeleteUserModal
        open={!!deletingUser}
        user={deletingUser}
        isDeleting={deleteUser.isPending}
        errorMessage={deleteError}
        onClose={() => {
          setDeleteError("");
          setDeletingUser(null);
        }}
        onConfirm={handleDeleteConfirm}
      />

      <CreditProviderModal
        open={!!creditProvider}
        provider={creditProvider}
        isSubmitting={addProviderCredits.isPending}
        errorMessage={creditError}
        onClose={() => {
          setCreditError("");
          setCreditProvider(null);
        }}
        onConfirm={handleCreditConfirm}
      />
    </>
  );
};
