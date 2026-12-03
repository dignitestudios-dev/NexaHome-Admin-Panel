"use client";

import { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Pencil, Trash2 } from "lucide-react";
import { getParentCategoryIconUrl } from "@/features/parent-categories/parent-categories.api";
import {
  useDeleteParentCategory,
  useParentCategories,
} from "@/features/parent-categories/parent-categories.hooks";
import type { ParentCategory } from "@/features/parent-categories/parent-categories.types";
import { ParentCategoryModal } from "./parent-category-modal";
import { DeleteParentCategoryModal } from "./delete-parent-category-modal";

type ParentCategoriesTableProps = {
  search: string;
  onSuccess?: (message: string) => void;
};

const actionButtonClass =
  "inline-flex h-9 w-9 items-center justify-center rounded-full transition";

function getInitials(name?: string) {
  if (!name) return "NA";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export const ParentCategoriesTable = ({
  search,
  onSuccess,
}: ParentCategoriesTableProps) => {
  const [editingParent, setEditingParent] = useState<ParentCategory | null>(
    null
  );
  const [deletingParent, setDeletingParent] = useState<ParentCategory | null>(
    null
  );
  const [deleteError, setDeleteError] = useState("");

  const { data: parentCategories = [], isLoading, isError, error } =
    useParentCategories();
  const deleteParentCategory = useDeleteParentCategory();

  const filteredParents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return parentCategories;
    return parentCategories.filter((item) =>
      item.name?.toLowerCase().includes(query)
    );
  }, [parentCategories, search]);

  const handleDeleteConfirm = (id: string) => {
    setDeleteError("");
    deleteParentCategory.mutate(id, {
      onSuccess: () => {
        setDeletingParent(null);
        onSuccess?.("Parent category deleted successfully.");
      },
      onError: (err) => {
        setDeleteError(
          err instanceof Error
            ? err.message
            : "Failed to delete parent category."
        );
      },
    });
  };

  return (
    <>
      <div className="rounded-3xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="font-light">
              <TableHead className="rounded-l-3xl">Parent Category</TableHead>
              <TableHead className="rounded-r-3xl text-center w-[160px]">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isError ? (
              <TableRow>
                <TableCell colSpan={2} className="h-24 text-center text-red-600">
                  ⚠{" "}
                  {(error as Error)?.message ??
                    "Failed to load parent categories."}
                </TableCell>
              </TableRow>
            ) : isLoading ? (
              <TableRow>
                <TableCell colSpan={2} className="h-24 text-center">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                    <span className="ml-2">Loading...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredParents.length ? (
              filteredParents.map((parent) => {
                const iconUrl = getParentCategoryIconUrl(parent.icon);

                return (
                  <TableRow
                    key={parent._id}
                    className="font-normal hover:bg-gray-50 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 rounded-lg">
                          <AvatarImage
                            src={iconUrl}
                            alt={parent.name}
                            className="object-cover"
                          />
                          <AvatarFallback className="rounded-lg bg-[#005864] text-white text-[11px] font-medium">
                            {getInitials(parent.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-[#1A1A1A]">
                          {parent.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingParent(parent)}
                          className={`${actionButtonClass} bg-[#FFF7ED] text-[#C2410C] hover:bg-[#FFEDD5]`}
                          aria-label={`Edit ${parent.name}`}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError("");
                            setDeletingParent(parent);
                          }}
                          className={`${actionButtonClass} bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50`}
                          aria-label={`Delete ${parent.name}`}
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
                <TableCell colSpan={2} className="h-24 text-center">
                  {search.trim()
                    ? `No parent categories matching "${search.trim()}".`
                    : "No parent categories found."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <ParentCategoryModal
        open={!!editingParent}
        mode="edit"
        parentCategory={editingParent}
        onOpenChange={(open) => {
          if (!open) setEditingParent(null);
        }}
        onSuccess={onSuccess}
      />

      <DeleteParentCategoryModal
        open={!!deletingParent}
        parentCategory={deletingParent}
        isDeleting={deleteParentCategory.isPending}
        errorMessage={deleteError}
        onClose={() => {
          setDeleteError("");
          setDeletingParent(null);
        }}
        onConfirm={handleDeleteConfirm}
      />
    </>
  );
};
