import { Types } from "mongoose";
import { ensureDBConnection } from "@/lib/db/connection";
import JobModel, { IJobDocument } from "@/lib/models/job.model";
import ApplicationModel, {
  IApplicationDocument,
} from "@/lib/models/application.model";
import { Job, Application, JobStatus, ApplicationStatus } from "@/types/career";

// ─────────────────────────────────────────────────────────────
// Mappers
// ─────────────────────────────────────────────────────────────

function mapJob(doc: IJobDocument): Job {
  return {
    id: doc._id.toString(),
    title: doc.title,
    department: doc.department,
    location: doc.location,
    type: doc.type,
    description: doc.description,
    requirements: doc.requirements,
    salary: doc.salary,
    experience: doc.experience,
    openings: doc.openings,
    expiresAt: doc.expiresAt?.toISOString(),
    postedDate: doc.postedDate.toISOString(),
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function mapApplication(doc: IApplicationDocument): Application {
  return {
    id: doc._id.toString(),
    jobId: doc.jobId,
    jobTitle: doc.jobTitle,
    applicantName: doc.applicantName,
    email: doc.email,
    phone: doc.phone,
    resumeLink: doc.resumeLink,
    coverLetter: doc.coverLetter,
    appliedDate: doc.appliedDate.toISOString(),
    status: doc.status,
    notes: doc.notes,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

// ─────────────────────────────────────────────────────────────
// Job params
// ─────────────────────────────────────────────────────────────

export interface CreateJobParams {
  title: string;
  department: string;
  location: string;
  type: Job["type"];
  description: string;
  requirements: string[];
  salary?: string;
  experience?: string;
  openings?: number;
  expiresAt?: string | Date;
  status?: JobStatus;
}

export type UpdateJobParams = Partial<CreateJobParams>;

// ─────────────────────────────────────────────────────────────
// Application params
// ─────────────────────────────────────────────────────────────

export interface CreateApplicationParams {
  jobId: string;
  jobTitle: string;
  applicantName: string;
  email: string;
  phone: string;
  resumeLink?: string;
  coverLetter?: string;
  status?: ApplicationStatus;
}

export type UpdateApplicationParams = Partial<
  Omit<CreateApplicationParams, "jobId" | "jobTitle"> & { notes: string }
>;

// ─────────────────────────────────────────────────────────────
// JOB CRUD
// ─────────────────────────────────────────────────────────────

export async function createJob(params: CreateJobParams): Promise<Job> {
  await ensureDBConnection();

  const doc = await JobModel.create({
    title: params.title.trim(),
    department: params.department.trim(),
    location: params.location.trim(),
    type: params.type,
    description: params.description.trim(),
    requirements: params.requirements
      .map((r) => r.trim())
      .filter(Boolean),
    salary: params.salary?.trim(),
    experience: params.experience?.trim(),
    openings: params.openings ?? 1,
    expiresAt: params.expiresAt ? new Date(params.expiresAt) : undefined,
    postedDate: new Date(),
    status: params.status ?? "active",
  });

  return mapJob(doc);
}

export async function getJobs(filters?: {
  status?: JobStatus;
  search?: string;
}): Promise<Job[]> {
  await ensureDBConnection();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = {};

  if (filters?.status) {
    query.status = filters.status;
  }

  if (filters?.search) {
    query.$text = { $search: filters.search };
  }

  const docs = await JobModel.find(query).sort({ postedDate: -1, createdAt: -1 });
  return docs.map(mapJob);
}

export async function getJobById(id: string): Promise<Job | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  await ensureDBConnection();

  const doc = await JobModel.findById(id);
  return doc ? mapJob(doc) : null;
}

export async function updateJob(
  id: string,
  params: UpdateJobParams,
): Promise<Job | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  await ensureDBConnection();

  const update: Record<string, unknown> = {};

  if (params.title !== undefined) update.title = params.title.trim();
  if (params.department !== undefined) update.department = params.department.trim();
  if (params.location !== undefined) update.location = params.location.trim();
  if (params.type !== undefined) update.type = params.type;
  if (params.description !== undefined) update.description = params.description.trim();
  if (params.requirements !== undefined)
    update.requirements = params.requirements.map((r) => r.trim()).filter(Boolean);
  if (params.salary !== undefined) update.salary = params.salary.trim();
  if (params.experience !== undefined) update.experience = params.experience.trim();
  if (params.openings !== undefined) update.openings = params.openings;
  if (params.expiresAt !== undefined)
    update.expiresAt = params.expiresAt ? new Date(params.expiresAt) : null;
  if (params.status !== undefined) update.status = params.status;

  const doc = await JobModel.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true },
  );

  return doc ? mapJob(doc) : null;
}

export async function deleteJob(id: string): Promise<boolean> {
  if (!Types.ObjectId.isValid(id)) return false;
  await ensureDBConnection();

  const result = await JobModel.findByIdAndDelete(id);
  return result !== null;
}

// ─────────────────────────────────────────────────────────────
// BACKWARD COMPAT: saveJob (used by existing career-actions.ts)
// Creates a new job; if `job.id` is a valid ObjectId it will set _id.
// ─────────────────────────────────────────────────────────────
export async function saveJob(job: Job): Promise<void> {
  await ensureDBConnection();

  if (Types.ObjectId.isValid(job.id)) {
    // Update existing
    await JobModel.findByIdAndUpdate(
      job.id,
      {
        $set: {
          title: job.title.trim(),
          department: job.department.trim(),
          location: job.location.trim(),
          type: job.type,
          description: job.description.trim(),
          requirements: job.requirements.map((r) => r.trim()).filter(Boolean),
          status: job.status,
          postedDate: new Date(job.postedDate),
        },
      },
      { upsert: true, runValidators: true },
    );
  } else {
    // New job from old action (UUID id — ignore it, let MongoDB assign _id)
    await JobModel.create({
      title: job.title.trim(),
      department: job.department.trim(),
      location: job.location.trim(),
      type: job.type,
      description: job.description.trim(),
      requirements: job.requirements.map((r) => r.trim()).filter(Boolean),
      status: job.status,
      postedDate: new Date(job.postedDate),
    });
  }
}

// ─────────────────────────────────────────────────────────────
// APPLICATION CRUD
// ─────────────────────────────────────────────────────────────

export async function createApplication(
  params: CreateApplicationParams,
): Promise<Application> {
  await ensureDBConnection();

  const doc = await ApplicationModel.create({
    jobId: params.jobId,
    jobTitle: params.jobTitle.trim(),
    applicantName: params.applicantName.trim(),
    email: params.email.trim().toLowerCase(),
    phone: params.phone.trim(),
    resumeLink: params.resumeLink?.trim(),
    coverLetter: params.coverLetter?.trim(),
    appliedDate: new Date(),
    status: params.status ?? "new",
  });

  return mapApplication(doc);
}

export async function getApplications(filters?: {
  status?: ApplicationStatus;
  jobId?: string;
}): Promise<Application[]> {
  await ensureDBConnection();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = {};

  if (filters?.status) query.status = filters.status;
  if (filters?.jobId) query.jobId = filters.jobId;

  const docs = await ApplicationModel.find(query).sort({
    appliedDate: -1,
    createdAt: -1,
  });

  return docs.map(mapApplication);
}

export async function getApplicationsPaginated(filters?: {
  status?: ApplicationStatus;
  jobId?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{ data: Application[]; total: number }> {
  await ensureDBConnection();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = {};

  if (filters?.status) query.status = filters.status;
  if (filters?.jobId) query.jobId = filters.jobId;

  if (filters?.search) {
    const regex = new RegExp(filters.search, "i");
    query.$or = [
      { applicantName: regex },
      { email: regex },
      { phone: regex },
      { jobTitle: regex },
    ];
  }

  const page = Math.max(1, filters?.page ?? 1);
  const limit = Math.min(100, Math.max(1, filters?.limit ?? 20));
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    ApplicationModel.find(query)
      .sort({ appliedDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ApplicationModel.countDocuments(query),
  ]);

  return { data: docs.map(mapApplication), total };
}

export async function getApplicationById(
  id: string,
): Promise<Application | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  await ensureDBConnection();

  const doc = await ApplicationModel.findById(id);
  return doc ? mapApplication(doc) : null;
}

export async function getApplicationsByJobId(
  jobId: string,
): Promise<Application[]> {
  await ensureDBConnection();
  const docs = await ApplicationModel.find({ jobId }).sort({ appliedDate: -1 });
  return docs.map(mapApplication);
}

export async function updateApplication(
  id: string,
  params: UpdateApplicationParams,
): Promise<Application | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  await ensureDBConnection();

  const update: Record<string, unknown> = {};

  if (params.applicantName !== undefined)
    update.applicantName = params.applicantName.trim();
  if (params.email !== undefined) update.email = params.email.trim().toLowerCase();
  if (params.phone !== undefined) update.phone = params.phone.trim();
  if (params.resumeLink !== undefined) update.resumeLink = params.resumeLink.trim();
  if (params.coverLetter !== undefined) update.coverLetter = params.coverLetter.trim();
  if (params.status !== undefined) update.status = params.status;
  if (params.notes !== undefined) update.notes = params.notes.trim();

  const doc = await ApplicationModel.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true },
  );

  return doc ? mapApplication(doc) : null;
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
): Promise<void> {
  if (!Types.ObjectId.isValid(id)) return;
  await ensureDBConnection();

  await ApplicationModel.findByIdAndUpdate(id, { $set: { status } });
}

export async function deleteApplication(id: string): Promise<boolean> {
  if (!Types.ObjectId.isValid(id)) return false;
  await ensureDBConnection();

  const result = await ApplicationModel.findByIdAndDelete(id);
  return result !== null;
}

// ─────────────────────────────────────────────────────────────
// BACKWARD COMPAT: saveApplication (used by existing career-actions.ts)
// ─────────────────────────────────────────────────────────────
export async function saveApplication(application: Application): Promise<void> {
  await ensureDBConnection();

  if (Types.ObjectId.isValid(application.id)) {
    await ApplicationModel.findByIdAndUpdate(
      application.id,
      {
        $set: {
          jobId: application.jobId,
          jobTitle: application.jobTitle,
          applicantName: application.applicantName.trim(),
          email: application.email.trim().toLowerCase(),
          phone: application.phone.trim(),
          resumeLink: application.resumeLink,
          coverLetter: application.coverLetter,
          status: application.status,
          appliedDate: new Date(application.appliedDate),
        },
      },
      { upsert: true, runValidators: true },
    );
  } else {
    // New application from old action (UUID id — let MongoDB assign _id)
    await ApplicationModel.create({
      jobId: application.jobId,
      jobTitle: application.jobTitle.trim(),
      applicantName: application.applicantName.trim(),
      email: application.email.trim().toLowerCase(),
      phone: application.phone.trim(),
      resumeLink: application.resumeLink,
      coverLetter: application.coverLetter,
      status: application.status ?? "new",
      appliedDate: new Date(application.appliedDate),
    });
  }
}

