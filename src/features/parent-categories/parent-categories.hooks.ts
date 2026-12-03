import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Category } from "@/features/categories/categories.types";
import {
  ParentCategoryApiError,
  parentCategoriesApi,
} from "./parent-categories.api";
import type {
  CreateParentCategoryPayload,
  GetUnassignedCategoriesParams,
  ParentCategory,
  UpdateParentCategoryPayload,
} from "./parent-categories.types";

export const parentCategoryKeys = {
  all: ["parent-categories"] as const,
  list: () => ["parent-categories", "list"] as const,
  detail: (id: string) => ["parent-categories", "detail", id] as const,
  assignedChildren: (id: string) =>
    ["parent-categories", "assigned", id] as const,
  unassignedAll: ["categories", "unassigned"] as const,
  unassigned: (params: GetUnassignedCategoriesParams) =>
    ["categories", "unassigned", params] as const,
};

export function useParentCategories(enabled = true) {
  return useQuery({
    queryKey: parentCategoryKeys.list(),
    queryFn: () => parentCategoriesApi.getParentCategories(),
    enabled,
  });
}

export function useParentCategory(id: string | null, enabled = true) {
  return useQuery({
    queryKey: parentCategoryKeys.detail(id ?? ""),
    queryFn: () => parentCategoriesApi.getParentCategoryById(id!),
    enabled: enabled && Boolean(id),
  });
}

export function useAssignedChildCategories(
  parentId: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: parentCategoryKeys.assignedChildren(parentId ?? ""),
    queryFn: () =>
      parentCategoriesApi.getAssignedCategoriesByParent(parentId!),
    enabled: enabled && Boolean(parentId),
  });
}

export function useUnassignedCategories(
  params: GetUnassignedCategoriesParams = {},
  enabled = true
) {
  const { page = 1, limit = 10, search, status = "all" } = params;

  return useQuery({
    queryKey: parentCategoryKeys.unassigned({ page, limit, search, status }),
    queryFn: () =>
      parentCategoriesApi.getUnassignedCategories({
        page,
        limit,
        search,
        status,
      }),
    enabled,
  });
}

function createOptimisticIcon(file?: File | null): ParentCategory["icon"] {
  if (!file || typeof URL === "undefined") return undefined;
  return {
    _id: `optimistic-icon-${Date.now()}`,
    location: URL.createObjectURL(file),
    filename: file.name,
  };
}

function revokeOptimisticIcon(icon?: ParentCategory["icon"]) {
  if (
    icon &&
    typeof icon === "object" &&
    icon._id?.startsWith("optimistic-icon-") &&
    icon.location?.startsWith("blob:")
  ) {
    URL.revokeObjectURL(icon.location);
  }
}

export function useCreateParentCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateParentCategoryPayload) =>
      parentCategoriesApi.createParentCategory(payload),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: parentCategoryKeys.all });

      const previousList = queryClient.getQueryData<ParentCategory[]>(
        parentCategoryKeys.list()
      );

      const tempId = `optimistic-parent-${Date.now()}`;
      const optimisticIcon = createOptimisticIcon(variables.icon);

      const optimisticParent: ParentCategory = {
        _id: tempId,
        name: variables.name.trim(),
        icon: optimisticIcon ?? null,
        childCategoryIds: variables.childCategoryIds ?? [],
      };

      queryClient.setQueryData<ParentCategory[]>(
        parentCategoryKeys.list(),
        (old) => (old ? [...old, optimisticParent] : [optimisticParent])
      );

      return { previousList, tempId, optimisticIcon };
    },
    onError: (error, _variables, context) => {
      revokeOptimisticIcon(context?.optimisticIcon);
      if (context?.previousList !== undefined) {
        queryClient.setQueryData(
          parentCategoryKeys.list(),
          context.previousList
        );
      }
      if (error instanceof ParentCategoryApiError && error.status === 409) {
        queryClient.invalidateQueries({
          queryKey: parentCategoryKeys.unassignedAll,
        });
      }
    },
    onSuccess: (createdParent, _variables, context) => {
      revokeOptimisticIcon(context?.optimisticIcon);
      queryClient.setQueryData<ParentCategory[]>(
        parentCategoryKeys.list(),
        (old) =>
          old
            ? old.map((item) =>
                item._id === context?.tempId ? createdParent : item
              )
            : [createdParent]
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: parentCategoryKeys.all });
      queryClient.invalidateQueries({
        queryKey: parentCategoryKeys.unassignedAll,
      });
    },
  });
}

function applyParentPatch(
  existing: ParentCategory,
  variables: UpdateParentCategoryPayload,
  optimisticIcon?: ParentCategory["icon"],
  serverParent?: ParentCategory
): ParentCategory {
  return {
    ...existing,
    ...serverParent,
    name: serverParent?.name ?? variables.name?.trim() ?? existing.name,
    icon: serverParent?.icon ?? optimisticIcon ?? existing.icon,
    childCategoryIds:
      serverParent?.childCategoryIds ??
      variables.childCategoryIds ??
      existing.childCategoryIds,
  };
}

export function useUpdateParentCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateParentCategoryPayload) =>
      parentCategoriesApi.updateParentCategory(payload),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: parentCategoryKeys.all });

      const previousList = queryClient.getQueryData<ParentCategory[]>(
        parentCategoryKeys.list()
      );
      const previousDetail = queryClient.getQueryData<ParentCategory>(
        parentCategoryKeys.detail(variables.id)
      );
      const previousAssigned = queryClient.getQueryData<Category[]>(
        parentCategoryKeys.assignedChildren(variables.id)
      );

      const optimisticIcon = createOptimisticIcon(variables.icon);

      queryClient.setQueryData<ParentCategory[]>(
        parentCategoryKeys.list(),
        (old) =>
          old?.map((item) =>
            item._id === variables.id
              ? applyParentPatch(item, variables, optimisticIcon)
              : item
          )
      );

      if (previousDetail) {
        queryClient.setQueryData<ParentCategory>(
          parentCategoryKeys.detail(variables.id),
          applyParentPatch(previousDetail, variables, optimisticIcon)
        );
      }

      if (previousAssigned) {
        const nextIds = new Set(variables.childCategoryIds);
        queryClient.setQueryData<Category[]>(
          parentCategoryKeys.assignedChildren(variables.id),
          previousAssigned.filter((cat) => nextIds.has(cat._id))
        );
      }

      return {
        previousList,
        previousDetail,
        previousAssigned,
        optimisticIcon,
      };
    },
    onError: (error, variables, context) => {
      revokeOptimisticIcon(context?.optimisticIcon);
      if (context?.previousList !== undefined) {
        queryClient.setQueryData(
          parentCategoryKeys.list(),
          context.previousList
        );
      }
      if (context?.previousDetail !== undefined) {
        queryClient.setQueryData(
          parentCategoryKeys.detail(variables.id),
          context.previousDetail
        );
      }
      if (context?.previousAssigned !== undefined) {
        queryClient.setQueryData(
          parentCategoryKeys.assignedChildren(variables.id),
          context.previousAssigned
        );
      }
      if (error instanceof ParentCategoryApiError && error.status === 409) {
        queryClient.invalidateQueries({
          queryKey: parentCategoryKeys.unassignedAll,
        });
      }
    },
    onSuccess: (updatedParent, variables, context) => {
      revokeOptimisticIcon(context?.optimisticIcon);
      queryClient.setQueryData<ParentCategory[]>(
        parentCategoryKeys.list(),
        (old) =>
          old?.map((item) =>
            item._id === variables.id
              ? applyParentPatch(item, variables, undefined, updatedParent)
              : item
          )
      );
      queryClient.setQueryData<ParentCategory>(
        parentCategoryKeys.detail(variables.id),
        (old) =>
          old
            ? applyParentPatch(old, variables, undefined, updatedParent)
            : updatedParent
      );
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: parentCategoryKeys.all });
      queryClient.invalidateQueries({
        queryKey: parentCategoryKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: parentCategoryKeys.assignedChildren(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: parentCategoryKeys.unassignedAll,
      });
    },
  });
}

export function useDeleteParentCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => parentCategoriesApi.deleteParentCategory(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: parentCategoryKeys.all });

      const previousList = queryClient.getQueryData<ParentCategory[]>(
        parentCategoryKeys.list()
      );

      queryClient.setQueryData<ParentCategory[]>(
        parentCategoryKeys.list(),
        (old) => old?.filter((item) => item._id !== id)
      );

      return { previousList };
    },
    onError: (_error, _id, context) => {
      if (context?.previousList !== undefined) {
        queryClient.setQueryData(
          parentCategoryKeys.list(),
          context.previousList
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: parentCategoryKeys.all });
      queryClient.invalidateQueries({
        queryKey: parentCategoryKeys.unassignedAll,
      });
    },
  });
}
