"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  Building2,
  Calendar,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Star,
  User,
  Users,
} from "lucide-react";
import {
  formatJobActivityStatus,
  getJobActivityStatusColor,
  getPersonImageUrl,
  getPersonInitials,
  getPersonName,
} from "@/features/jobs-activity/jobs-activity.api";
import { useJobActivityDetail } from "@/features/jobs-activity/jobs-activity.hooks";
import type {
  InvitedExpert,
  JobActivityItem,
} from "@/features/jobs-activity/jobs-activity.types";
import { formatDate } from "@/lib/date";
import { cn } from "@/lib/utils";

interface JobActivityDetailsModalProps {
  open: boolean;
  job: JobActivityItem | null;
  onClose: () => void;
}

function getExpertImageUrl(expert: InvitedExpert): string | undefined {
  if (!expert.profilePicture) return undefined;
  if (typeof expert.profilePicture === "string") return expert.profilePicture;
  return expert.profilePicture.location ?? undefined;
}

function getExpertDisplayName(expert: InvitedExpert): string {
  return (
    expert.companyName?.trim() ||
    expert.name?.trim() ||
    expert.email?.trim() ||
    "Unnamed Expert"
  );
}

export function JobActivityDetailsModal({
  open,
  job,
  onClose,
}: JobActivityDetailsModalProps) {
  const jobId = job?._id ?? null;
  const {
    data: detail,
    isLoading,
    isError,
    error,
  } = useJobActivityDetail(jobId, open);

  if (!job) return null;

  const activeJob = detail ?? job;
  const invitedExperts = detail?.invitedExperts ?? detail?.experts ?? [];
  const postedBy = activeJob.postedBy;
  const postedByName = getPersonName(postedBy);
  const jobLocation = detail?.address || detail?.location;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="w-full sm:max-w-[780px] p-0 gap-0 overflow-hidden rounded-[24px] bg-white border border-slate-200/90 shadow-2xl">
        {/* Header */}
        <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50/80 via-white to-teal-50/30 px-7 py-5">
          <DialogHeader className="space-y-1.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#005864]/10 text-[#005864]">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1A]">
                    Job Details & Invited Experts
                  </DialogTitle>
                  <span className="inline-flex items-center rounded-full bg-[#005864]/10 px-3 py-0.5 text-xs font-semibold text-[#005864] ring-1 ring-inset ring-[#005864]/20">
                    {activeJob.jobId}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-bold",
                      getJobActivityStatusColor(activeJob.status)
                    )}
                  >
                    {formatJobActivityStatus(activeJob.status)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Category:{" "}
                  <span className="font-semibold text-slate-700">
                    {activeJob.jobCategory || "—"}
                  </span>
                  <span className="mx-1.5 text-slate-300">•</span>
                  <span>Posted: {formatDate(activeJob.datePosted)}</span>
                </p>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="max-h-[65vh] overflow-y-auto overflow-x-hidden p-6 space-y-5">
          {/* Posted By & Job Info Summary */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border-2 border-teal-100">
                  <AvatarImage
                    src={getPersonImageUrl(postedBy)}
                    alt={postedByName}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-[#005864] text-white text-xs">
                    {getPersonInitials(postedByName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-xs text-slate-500">Posted By</p>
                  <p className="text-sm font-semibold text-[#1A1A1A]">
                    {postedByName}
                  </p>
                </div>
              </div>

              {postedBy?.email && (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs text-slate-600 border border-slate-200/70">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>{postedBy.email}</span>
                </div>
              )}
            </div>

            {jobLocation && (
              <div className="flex items-center gap-1.5 text-xs text-slate-600 pt-1 border-t border-slate-200/70">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>{jobLocation}</span>
              </div>
            )}

            {detail?.description && (
              <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-slate-200/70">
                {detail.description}
              </p>
            )}
          </div>

          {/* Invited Experts */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#1A1A1A] flex items-center gap-2">
                <Users className="h-4 w-4 text-[#005864]" />
                Invited Experts
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-100 px-1.5 text-xs font-semibold text-slate-600">
                  {invitedExperts.length}
                </span>
              </h3>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-10 text-sm text-slate-500">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#005864]" />
                Loading job details and invited experts...
              </div>
            ) : isError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-600">
                ⚠ {(error as Error)?.message ?? "Failed to load job details."}
              </div>
            ) : invitedExperts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-slate-500">
                <Users className="mx-auto h-10 w-10 text-slate-300 mb-2" />
                <p className="text-sm font-medium text-slate-700">
                  No Invited Experts
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  No experts have been invited to this job yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {invitedExperts.map((expert) => {
                  const displayName = getExpertDisplayName(expert);
                  const hasCompany = !!expert.companyName?.trim();
                  const contactPerson =
                    hasCompany && expert.name?.trim()
                      ? expert.name.trim()
                      : null;

                  return (
                    <div
                      key={expert._id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 transition-all"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <Avatar className="h-12 w-12 rounded-xl border border-slate-200 shrink-0">
                          <AvatarImage
                            src={getExpertImageUrl(expert)}
                            alt={displayName}
                            className="object-cover"
                          />
                          <AvatarFallback className="rounded-xl bg-[#005864] text-white text-xs font-bold">
                            {getPersonInitials(displayName)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-semibold text-[#1A1A1A] text-sm truncate">
                              {displayName}
                            </h4>
                            {hasCompany && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                <Building2 className="h-3 w-3 text-slate-400" />
                                Company
                              </span>
                            )}
                          </div>

                          {contactPerson && (
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                              <span>{contactPerson}</span>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-slate-600">
                            {expert.email && (
                              <span className="inline-flex items-center gap-1">
                                <Mail className="h-3.5 w-3.5 text-slate-400" />
                                {expert.email}
                              </span>
                            )}
                            {expert.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="h-3.5 w-3.5 text-slate-400" />
                                {expert.phone}
                              </span>
                            )}
                            {typeof expert.averageRating === "number" && (
                              <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                {expert.averageRating.toFixed(1)}
                                <span className="text-slate-400 font-normal">
                                  ({expert.totalReviews ?? 0})
                                </span>
                              </span>
                            )}
                            {expert.invitedAt && (
                              <span className="inline-flex items-center gap-1 text-slate-500">
                                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                Invited: {formatDate(expert.invitedAt)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 px-7 py-4 flex justify-end bg-slate-50/70">
          <Button
            variant="outline"
            onClick={onClose}
            className="rounded-xl px-6 h-9 text-xs font-semibold text-slate-700 hover:bg-slate-100 border-slate-200 bg-white shadow-xs"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default JobActivityDetailsModal;
