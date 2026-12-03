import type {
  Category,
  CategoryIcon,
  CategoryStatusFilter,
  CategoriesPagination,
} from "@/features/categories/categories.types";

export interface ParentCategory {
  _id: string;
  name: string;
  icon?: CategoryIcon | string | null;
  childCategoryIds?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SelectedChildCategory {
  _id: string;
  name?: string;
}

export interface GetUnassignedCategoriesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: CategoryStatusFilter;
}

export interface UnassignedCategoriesResult {
  categories: Category[];
  pagination: CategoriesPagination;
}

export interface CreateParentCategoryPayload {
  name: string;
  icon?: File | null;
  childCategoryIds?: string[];
}

export interface UpdateParentCategoryPayload {
  id: string;
  name?: string;
  icon?: File | null;
  childCategoryIds: string[];
}
