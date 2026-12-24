import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { usersApi } from "./users.api";
import type {
  User,
  UsersListResult,
  UserProfileCompletedFilter,
  UserStatusFilter,
  UserTypeFilter,
} from "./users.types";

export const userKeys = {
  all: ["users"] as const,
  list: (
    page: number,
    limit: number,
    search: string,
    status: UserStatusFilter,
    userType: UserTypeFilter,
    categoryId: string,
    isProfileCompleted: UserProfileCompletedFilter
  ) =>
    [
      "users",
      "list",
      page,
      limit,
      search,
      status,
      userType,
      categoryId,
      isProfileCompleted,
    ] as const,
};

export function useUsers(
  page = 1,
  limit = 10,
  search?: string,
  status: UserStatusFilter = "all",
  userType: UserTypeFilter = "all",
  categoryId?: string,
  isProfileCompleted: UserProfileCompletedFilter = "all"
) {
  const normalizedSearch = search?.trim() ?? "";
  const normalizedCategoryId = categoryId?.trim() ?? "";

  return useQuery({
    queryKey: userKeys.list(
      page,
      limit,
      normalizedSearch,
      status,
      userType,
      normalizedCategoryId,
      isProfileCompleted
    ),
    queryFn: () =>
      usersApi.getUsers({
        page,
        limit,
        search: normalizedSearch || undefined,
        status,
        userType,
        categoryId: normalizedCategoryId || undefined,
        isProfileCompleted,
      }),
  });
}

type ToggleUserDeactivateVariables = {
  userId: string;
  currentUser: User;
};

export function useToggleUserDeactivate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, currentUser }: ToggleUserDeactivateVariables) => {
      const result = await usersApi.toggleUserDeactivate(userId);
      if (result?._id) return result;
      return {
        ...currentUser,
        isDeactivatedByAdmin: !currentUser.isDeactivatedByAdmin,
      };
    },
    onMutate: async ({ userId, currentUser }) => {
      await queryClient.cancelQueries({ queryKey: userKeys.all });

      const previousQueries = queryClient.getQueriesData<UsersListResult>({
        queryKey: userKeys.all,
      });

      const optimisticUser: User = {
        ...currentUser,
        isDeactivatedByAdmin: !currentUser.isDeactivatedByAdmin,
      };

      queryClient.setQueriesData<UsersListResult>(
        { queryKey: userKeys.all },
        (old) => {
          if (!old?.users) return old;
          return {
            ...old,
            users: old.users.map((user) =>
              user._id === userId ? optimisticUser : user
            ),
          };
        }
      );

      return { previousQueries, optimisticUser };
    },
    onError: (_error, _variables, context) => {
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSuccess: (updatedUser, { userId }) => {
      queryClient.setQueriesData<UsersListResult>(
        { queryKey: userKeys.all },
        (old) => {
          if (!old?.users) return old;
          return {
            ...old,
            users: old.users.map((user) =>
              user._id === userId ? { ...user, ...updatedUser } : user
            ),
          };
        }
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useUserDetail(userId: string, role: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["user", userId, role],
    queryFn: () => usersApi.getUserDetail(userId, role),
    enabled: options?.enabled ?? (!!userId && !!role),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => usersApi.deleteUser(userId),
    onMutate: async (userId) => {
      await queryClient.cancelQueries({ queryKey: userKeys.all });

      const previousQueries = queryClient.getQueriesData<UsersListResult>({
        queryKey: userKeys.all,
      });

      queryClient.setQueriesData<UsersListResult>(
        { queryKey: userKeys.all },
        (old) => {
          if (!old?.users) return old;
          const nextUsers = old.users.filter((u) => u._id !== userId);
          return {
            ...old,
            users: nextUsers,
            total: Math.max(0, old.total - (old.users.length - nextUsers.length)),
          };
        }
      );

      return { previousQueries };
    },
    onError: (_error, _userId, context) => {
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useAddProviderCredits() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, amount }: { userId: string; amount: number }) =>
      usersApi.addUserWalletCredits(userId, amount),
    onMutate: async ({ userId, amount }) => {
      await queryClient.cancelQueries({ queryKey: ["user", userId] });

      const previousDetails = queryClient.getQueriesData<Record<string, unknown>>({
        queryKey: ["user", userId],
      });

      queryClient.setQueriesData<Record<string, unknown>>(
        { queryKey: ["user", userId] },
        (old) => {
          if (!old || typeof old !== "object") return old;
          const stats = (old.stats ?? {}) as Record<string, unknown>;
          if (typeof stats.walletCredits !== "number") return old;
          return {
            ...old,
            stats: {
              ...stats,
              walletCredits: stats.walletCredits + amount,
            },
          };
        }
      );

      return { previousDetails };
    },
    onError: (_error, _variables, context) => {
      context?.previousDetails.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: (_data, _error, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["user", userId] });
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}
