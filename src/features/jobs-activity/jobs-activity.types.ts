export type JobActivityStatus =
  | "pending"
  | "accepted"
  | "completed"
  | "rejected"
  | "cancelled";

export interface JobActivityProfilePicture {
  _id?: string;
  fileName?: string;
  key?: string;
  mimetype?: string;
  location?: string;
  filename?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AppliedProvider {
  _id: string;
  name?: string;
  companyName?: string;
  email?: string;
  profilePicture?: JobActivityProfilePicture | string | null;
  averageRating?: number;
  totalReviews?: number;
  appliedAt?: string;
  isSelected?: boolean;
}

export interface InvitedExpert {
  _id: string;
  expertId?: string;
  userId?: string;
  name?: string;
  companyName?: string | null;
  email?: string;
  phone?: string;
  profilePicture?: JobActivityProfilePicture | string | null;
  averageRating?: number;
  totalReviews?: number;
  invitedAt?: string;
  createdAt?: string;
}

export interface JobActivityPerson {
  _id?: string;
  name?: string;
  companyName?: string | null;
  userName?: string;
  email?: string;
  profilePicture?: JobActivityProfilePicture | string | null;
  avatar?: string;
}

export interface JobActivityItem {
  _id: string;
  jobId: string;
  jobCategory: string;
  postedBy: JobActivityPerson | null;
  vendorAssigned: JobActivityPerson | null;
  status: JobActivityStatus | string;
  datePosted: string;
  appliedProviders?: AppliedProvider[];
}

export interface JobActivityDetail extends JobActivityItem {
  description?: string;
  address?: string;
  location?: string;
  invitedExperts?: InvitedExpert[];
  experts?: InvitedExpert[];
}

export interface JobsActivityPagination {
  itemsPerPage: number;
  currentPage: number;
  totalItems: number;
  totalPages: number;
}

export interface JobsActivityListResponse {
  jobs?: JobActivityItem[];
  activities?: JobActivityItem[];
  pagination?: JobsActivityPagination;
  page?: number;
  limit?: number;
  total?: number;
  totalCount?: number;
  totalPages?: number;
}

export interface GetJobsActivityParams {
  page?: number;
  limit?: number;
  status: JobActivityStatus;
}

export interface JobsActivityListResult {
  jobs: JobActivityItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
