"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertCircle, ImagePlus, Loader2, Upload, X } from "lucide-react";
import {
  MAX_CATEGORY_NAME_LENGTH,
  validateCategoryIcon,
  validateCategoryName,
} from "@/features/categories/categories.api";
import {
  ParentCategoryApiError,
  getParentCategoryIconUrl,
} from "@/features/parent-categories/parent-categories.api";
import {
  useAssignedChildCategories,
  useCreateParentCategory,
  useParentCategory,
  useUpdateParentCategory,
} from "@/features/parent-categories/parent-categories.hooks";
import type {
  ParentCategory,
  SelectedChildCategory,
} from "@/features/parent-categories/parent-categories.types";
import { ChildCategoryPicker } from "./child-category-picker";

interface ParentCategoryModalProps {
  open: boolean;
  mode: "create" | "edit";
  parentCategory?: ParentCategory | null;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (message: string) => void;
}

export function ParentCategoryModal({
  open,
  mode,
  parentCategory,
  onOpenChange,
  onSuccess,
}: ParentCategoryModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createParent = useCreateParentCategory();
  const updateParent = useUpdateParentCategory();

  const isEditMode = mode === "edit";
  const editParentId = isEditMode ? parentCategory?._id ?? null : null;

  const {
    data: parentDetail,
    isLoading: isLoadingDetail,
    isError: isDetailError,
    error: detailError,
  } = useParentCategory(editParentId, open && isEditMode);

  const { data: assignedCategories = [] } = useAssignedChildCategories(
    editParentId,
    open && isEditMode
  );

  const assignedLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    assignedCategories.forEach((cat) => {
      if (cat._id && cat.name) {
        map.set(cat._id, cat.name);
      }
    });
    return map;
  }, [assignedCategories]);

  const [name, setName] = useState("");
  const [initialName, setInitialName] = useState("");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState("");
  const [iconError, setIconError] = useState("");
  const [showNameError, setShowNameError] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [selectedChildren, setSelectedChildren] = useState<
    SelectedChildCategory[]
  >([]);
  const [initializedForId, setInitializedForId] = useState<string | null>(null);

  const isPending = createParent.isPending || updateParent.isPending;

  // Reset form state when modal opens/closes or mode changes
  useEffect(() => {
    if (!open) {
      setInitializedForId(null);
      return;
    }

    if (!isEditMode) {
      setName("");
      setInitialName("");
      setIconPreview("");
      setSelectedChildren([]);
      setInitializedForId("create");
    } else if (parentCategory) {
      // Set initial preview from list item while detail loads
      setName(parentCategory.name ?? "");
      setInitialName(parentCategory.name ?? "");
      setIconPreview(getParentCategoryIconUrl(parentCategory.icon) ?? "");
      setSelectedChildren([]);
      setInitializedForId(null);
    }

    setIconFile(null);
    setIconError("");
    setShowNameError(false);
    setSubmitError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [open, isEditMode, parentCategory]);

  // Prefill from GET /admin/parent-categories/:id once loaded
  useEffect(() => {
    if (!open || !isEditMode || !parentDetail) return;
    if (initializedForId === parentDetail._id) return;

    const loadedName = parentDetail.name ?? "";
    setName(loadedName);
    setInitialName(loadedName);
    setIconPreview(getParentCategoryIconUrl(parentDetail.icon) ?? "");

    const childIds = parentDetail.childCategoryIds ?? [];
    setSelectedChildren(
      childIds.map((id) => ({
        _id: id,
        name: assignedLabelMap.get(id),
      }))
    );
    setInitializedForId(parentDetail._id);
  }, [open, isEditMode, parentDetail, initializedForId, assignedLabelMap]);

  // Enrich labels when GET /admin/categories?parentId=<id>&status=all resolves
  useEffect(() => {
    if (!open || !isEditMode || assignedLabelMap.size === 0) return;

    setSelectedChildren((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        const resolvedName = assignedLabelMap.get(item._id);
        if (resolvedName && item.name !== resolvedName) {
          changed = true;
          return { ...item, name: resolvedName };
        }
        return item;
      });
      return changed ? next : prev;
    });
  }, [open, isEditMode, assignedLabelMap]);

  useEffect(() => {
    return () => {
      if (iconPreview.startsWith("blob:")) {
        URL.revokeObjectURL(iconPreview);
      }
    };
  }, [iconPreview]);

  const handleClose = () => {
    if (isPending) return;
    onOpenChange(false);
  };

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIconError("");
    setSubmitError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateCategoryIcon(file);
    if (validationError) {
      setIconError(validationError);
      e.target.value = "";
      return;
    }

    if (iconPreview.startsWith("blob:")) {
      URL.revokeObjectURL(iconPreview);
    }

    setIconFile(file);
    setIconPreview(URL.createObjectURL(file));
    e.target.value = "";
  };

  const removeSelectedIcon = () => {
    setIconFile(null);
    if (iconPreview.startsWith("blob:")) {
      URL.revokeObjectURL(iconPreview);
    }
    const existingIcon = parentDetail?.icon ?? parentCategory?.icon;
    setIconPreview(
      isEditMode ? getParentCategoryIconUrl(existingIcon) ?? "" : ""
    );
    setIconError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const nameError =
    showNameError || name.length > MAX_CATEGORY_NAME_LENGTH
      ? validateCategoryName(name)
      : "";

  const handleSubmit = () => {
    const validationError = validateCategoryName(name);
    if (validationError) {
      setShowNameError(true);
      return;
    }
    if (iconError) return;

    setSubmitError("");
    const childCategoryIds = selectedChildren.map((c) => c._id);

    if (!isEditMode) {
      createParent.mutate(
        {
          name: name.trim(),
          icon: iconFile ?? undefined,
          childCategoryIds:
            childCategoryIds.length > 0 ? childCategoryIds : undefined,
        },
        {
          onSuccess: () => {
            onOpenChange(false);
            onSuccess?.("Parent category created successfully.");
          },
          onError: (err) => {
            if (err instanceof ParentCategoryApiError && err.status === 409) {
              setSubmitError(
                `${err.message} The available categories list has been refreshed.`
              );
              return;
            }
            setSubmitError(
              err instanceof Error
                ? err.message
                : "Failed to create parent category."
            );
          },
        }
      );
      return;
    }

    if (!parentCategory) return;

    const trimmedName = name.trim();
    const nameWasEdited = trimmedName !== initialName.trim();

    updateParent.mutate(
      {
        id: parentCategory._id,
        name: nameWasEdited ? trimmedName : undefined,
        icon: iconFile ?? undefined,
        childCategoryIds,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          onSuccess?.("Parent category updated successfully.");
        },
        onError: (err) => {
          if (err instanceof ParentCategoryApiError && err.status === 409) {
            // Preserve the unsaved selection so the admin can resolve the conflict
            setSubmitError(
              `${err.message} Your selection has been preserved and the available categories list has been refreshed.`
            );
            return;
          }
          setSubmitError(
            err instanceof Error
              ? err.message
              : "Failed to update parent category."
          );
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 flex w-[min(600px,calc(100vw-2rem))] max-h-[92vh] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
            <DialogHeader className="space-y-0">
              <DialogTitle className="text-[20px] font-semibold text-slate-900">
                {!isEditMode ? "Add Parent Category" : "Edit Parent Category"}
              </DialogTitle>
            </DialogHeader>
            <button
              type="button"
              onClick={handleClose}
              disabled={isPending}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {isEditMode && isLoadingDetail ? (
              <div className="flex items-center justify-center py-12 text-sm text-slate-500">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#005864]" />
                Loading parent category details...
              </div>
            ) : (
              <>
                {isEditMode && isDetailError && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {detailError instanceof Error
                        ? detailError.message
                        : "Failed to load parent category details."}
                    </span>
                  </div>
                )}

                {submitError && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Name */}
                <div className="space-y-2">
                  <Label
                    htmlFor="parent-category-name"
                    className="text-sm font-medium text-slate-700"
                  >
                    Parent Category Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="parent-category-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSubmitError("");
                      if (
                        showNameError &&
                        !validateCategoryName(e.target.value)
                      ) {
                        setShowNameError(false);
                      }
                    }}
                    placeholder="e.g., Home Services"
                    maxLength={MAX_CATEGORY_NAME_LENGTH}
                    disabled={isPending}
                    className="h-11 rounded-lg border-slate-200 bg-slate-50 text-sm focus-visible:ring-[#005864]"
                  />
                  {nameError && (
                    <p className="text-xs text-red-600">{nameError}</p>
                  )}
                </div>

                {/* Optional Icon */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-slate-700">
                    Icon{" "}
                    <span className="text-xs font-normal text-slate-400">
                      (optional — PNG, JPEG, or WEBP, max 2MB)
                    </span>
                  </Label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleIconChange}
                    className="hidden"
                    disabled={isPending}
                  />
                  <div className="flex items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4">
                    {iconPreview ? (
                      <img
                        src={iconPreview}
                        alt="Parent category icon preview"
                        className="h-14 w-14 rounded-xl border border-slate-200 bg-white object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400">
                        <ImagePlus className="h-6 w-6" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isPending}
                        className="h-9 rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                      >
                        <Upload className="mr-1.5 h-3.5 w-3.5" />
                        {iconPreview ? "Replace Icon" : "Upload Icon"}
                      </Button>
                      {iconFile && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={removeSelectedIcon}
                          disabled={isPending}
                          className="h-9 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          Remove new file
                        </Button>
                      )}
                    </div>
                  </div>
                  {iconError && (
                    <p className="text-xs text-red-600">{iconError}</p>
                  )}
                </div>

                {/* Child Category Picker */}
                <ChildCategoryPicker
                  label={
                    isEditMode ? "Add child categories" : "Child Categories"
                  }
                  helperText={
                    isEditMode
                      ? "Current child categories are shown above. Remove any to unassign them, or select unassigned categories below to add them."
                      : "Optionally select unassigned categories to group under this parent."
                  }
                  selected={selectedChildren}
                  onChange={(items) => {
                    setSelectedChildren(items);
                    setSubmitError("");
                  }}
                  disabled={isPending}
                  enabled={open}
                />
              </>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isPending}
              className="h-10 min-w-[100px] rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isPending || (isEditMode && isLoadingDetail)}
              className="h-10 min-w-[130px] rounded-lg bg-[#005864] text-white hover:bg-[#00454f]"
            >
              {isPending ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </span>
              ) : !isEditMode ? (
                "Create Parent"
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
