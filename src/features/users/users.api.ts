import { API } from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api/error";
import type {
  AnyUserDetail,
  GetUsersParams,
  PartnerDetailResponse,
  ProviderDetailResponse,
  User,
  UserDetailResponse,
  UsersListResponse,
  UsersListResult,
} from "./users.types";

export const usersApi = {
  getUsers: async ({
    page = 1,
    limit = 10,
    search,
    status = "all",
    userType = "all",
    categoryId,
    isProfileCompleted = "all",
  }: GetUsersParams = {}): Promise<UsersListResult> => {
    try {
      const params: Record<string, string | number | boolean> = { page, limit };
      if (search?.trim()) params.search = search.trim();
      if (status && status !== "all") params.status = status;
      if (userType && userType !== "all") {
        // Backend filters by role (User / Service Provider / Partner)
        params.role = userType;
      }
      if (categoryId?.trim()) {
        params.categoryId = categoryId.trim();
      }
      if (isProfileCompleted === "true" || isProfileCompleted === "false") {
        params.isProfileCompleted = isProfileCompleted === "true";
      }

      const { data } = await API.get<UsersListResponse>("/admin/users", {
        params,
      });

      const users = data?.data?.users ?? data?.users ?? [];
      const stats = data?.data?.stats ?? data?.stats;
      const pagination = data?.pagination;

      const total = pagination?.totalItems ?? users.length;

      const totalPages =
        pagination?.totalPages ?? Math.max(1, Math.ceil(total / limit));

      return {
        users,
        page: pagination?.currentPage ?? page,
        limit: pagination?.itemsPerPage ?? limit,
        total,
        totalPages,
        stats,
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  },

  toggleUserDeactivate: async (id: string): Promise<User> => {
    try {
      const { data } = await API.patch(`/admin/users/${id}/deactivate`);
      const payload = data?.data ?? data;
      return (payload?.user ?? payload) as User;
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  },

  deleteUser: async (userId: string): Promise<void> => {
    try {
      await API.delete(`/admin/users/${userId}`);
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  },

  addUserWalletCredits: async (
    userId: string,
    amount: number
  ): Promise<unknown> => {
    try {
      const { data } = await API.post(
        `/admin/users/${userId}/wallet/credits`,
        { amount }
      );
      return data?.data ?? data;
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  },

  getUserDetail: async (id: string, role: string): Promise<AnyUserDetail> => {
    try {
      if (role === "partner") {
        const { data } = await API.get<PartnerDetailResponse>(`/admin/partners/${id}`);
        return data.data;
      } else if (role === "service-provider" || role === "expert") {
        const { data } = await API.get<ProviderDetailResponse>(`/admin/experts/${id}`);
        return data.data;
      } else {
        const { data } = await API.get<UserDetailResponse>(`/admin/users/${id}`);
        return data.data;
      }
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  },
};
