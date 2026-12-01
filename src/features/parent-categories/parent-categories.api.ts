import { AxiosError } from "axios";
import { API } from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api/error";
import type { Category } from "@/features/categories/categories.types";
import type {
  CreateParentCategoryPayload,
  GetUnassignedCategoriesParams,
  ParentCategory,
  UnassignedCategoriesResult,
  UpdateParentCategoryPayload,
} from "./parent-categories.types";

export class ParentCategoryApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ParentCategoryApiError";
    this.status = status;
  }
}

function toApiError(error: unknown): ParentCategoryApiError {
  const status = error instanceof AxiosError ? error.response?.status : undefined;
  return new ParentCategoryApiError(getApiErrorMessage(error), status);
}

export function getParentCategoryIconUrl(
  icon?: ParentCategory["icon"]
): string | undefined {
  if (!icon) return undefined;
  if (typeof icon === "string") return icon;
  return icon.location ?? undefined;
}

export const parentCategoriesApi = {
  getParentCategories: async (): Promise<ParentCategory[]> => {
    try {
      const { data } = await API.get("/admin/parent-categories");
      const payload = data?.data ?? data;
      if (Array.isArray(payload)) return payload as ParentCategory[];
      return (payload?.parentCategories ??
        payload?.categories ??
        []) as ParentCategory[];
    } catch (error) {
      throw toApiError(error);
    }
  },

  getParentCategoryById: async (id: string): Promise<ParentCategory> => {
    try {
      const { data } = await API.get(`/admin/parent-categories/${id}`);
      const payload = data?.data ?? data;
      return (payload?.parentCategory ?? payload) as ParentCategory;
    } catch (error) {
      throw toApiError(error);
    }
  },

  getAssignedCategoriesByParent: async (
    parentId: string
  ): Promise<Category[]> => {
    try {
      const limit = 100;
      const { data } = await API.get("/admin/categories", {
        params: { parentId, status: "all", page: 1, limit },
      });
      const payload = data?.data ?? data;
      const firstPage: Category[] = Array.isArray(payload)
        ? payload
        : payload?.categories ?? [];
      const totalPages: number =
        payload?.pagination?.totalPages ?? payload?.totalPages ?? 1;

      if (totalPages <= 1) return firstPage;

      const remainingPages = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, idx) =>
          API.get("/admin/categories", {
            params: { parentId, status: "all", page: idx + 2, limit },
          }).then((res) => {
            const p = res.data?.data ?? res.data;
            return (Array.isArray(p) ? p : p?.categories ?? []) as Category[];
          })
        )
      );

      return [...firstPage, ...remainingPages.flat()];
    } catch (error) {
      throw toApiError(error);
    }
  },

  createParentCategory: async ({
    name,
    icon,
    childCategoryIds,
  }: CreateParentCategoryPayload): Promise<ParentCategory> => {
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      if (icon) {
        formData.append("icon", icon);
      }
      if (childCategoryIds && childCategoryIds.length > 0) {
        formData.append("childCategoryIds", JSON.stringify(childCategoryIds));
      }

      const { data } = await API.post("/admin/parent-categories", formData);
      const payload = data?.data ?? data;
      return (payload?.parentCategory ?? payload) as ParentCategory;
    } catch (error) {
      throw toApiError(error);
    }
  },

  updateParentCategory: async ({
    id,
    name,
    icon,
    childCategoryIds,
  }: UpdateParentCategoryPayload): Promise<ParentCategory> => {
    try {
      const formData = new FormData();
      if (name !== undefined && name.trim()) {
        formData.append("name", name.trim());
      }
      if (icon) {
        formData.append("icon", icon);
      }
      // Always send childCategoryIds as a JSON array string (including "[]")
      formData.append("childCategoryIds", JSON.stringify(childCategoryIds));

      const { data } = await API.patch(
        `/admin/parent-categories/${id}`,
        formData
      );
      const payload = data?.data ?? data;
      return (payload?.parentCategory ?? payload) as ParentCategory;
    } catch (error) {
      throw toApiError(error);
    }
  },

  deleteParentCategory: async (id: string): Promise<void> => {
    try {
      await API.delete(`/admin/parent-categories/${id}`);
    } catch (error) {
      throw toApiError(error);
    }
  },

  getUnassignedCategories: async ({
    page = 1,
    limit = 10,
    search,
    status = "all",
  }: GetUnassignedCategoriesParams = {}): Promise<UnassignedCategoriesResult> => {
    try {
      const params: Record<string, string | number> = {
        page,
        limit,
        status: status || "all",
      };
      if (search?.trim()) {
        params.search = search.trim();
      }

      const { data } = await API.get("/admin/categories/unassigned", {
        params,
      });

      const rawData = data?.data;
      const categories: Category[] = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.categories)
          ? rawData.categories
          : [];

      const rawPagination = data?.pagination ?? rawData?.pagination;
      const totalItems = rawPagination?.totalItems ?? categories.length;
      const itemsPerPage = rawPagination?.itemsPerPage ?? limit;
      const currentPage = rawPagination?.currentPage ?? page;
      const totalPages =
        rawPagination?.totalPages ??
        Math.max(1, Math.ceil(totalItems / itemsPerPage));

      return {
        categories,
        pagination: {
          itemsPerPage,
          currentPage,
          totalItems,
          totalPages,
        },
      };
    } catch (error) {
      throw toApiError(error);
    }
  },
};
