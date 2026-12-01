export type JobType = "Full-time" | "Part-time" | "Remote" | "Contract" | "Internship";
export type JobStatus = "active" | "closed" | "draft";
export type ApplicationStatus = "new" | "reviewed" | "shortlisted" | "rejected" | "hired";

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: JobType;
  description: string;
  requirements: string[];   // bullet points
  salary?: string;          // e.g. "₹4–6 LPA" or "Negotiable"
  experience?: string;      // e.g. "2–4 years"
  openings?: number;        // number of open seats
  expiresAt?: string;       // ISO date — job auto-closes after this
  postedDate: string;       // ISO date
  status: JobStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Application {
  id: string;
  jobId: string;            // MongoDB ObjectId string of the related Job
  jobTitle: string;         // denormalized for display (survives job deletion)
  applicantName: string;
  email: string;
  phone: string;
  resumeLink?: string;       // public URL or uploaded path  e.g. /uploads/resumes/file.pdf
  coverLetter?: string;
  appliedDate: string;       // ISO date
  status: ApplicationStatus;
  notes?: string;            // admin internal notes
  createdAt?: string;
  updatedAt?: string;
}
