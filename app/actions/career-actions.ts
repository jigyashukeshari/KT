"use server";

import { revalidatePath } from "next/cache";
import {
  createJob,
  deleteJob,
  createApplication,
  updateApplicationStatus as updateApplicationStatusService,
  deleteApplication,
} from "@/lib/services/career-service";

// --- JOBS ---

export async function createJobAction(formData: FormData) {
  try {
    const title = formData.get("title") as string;
    const department = formData.get("department") as string;
    const location = formData.get("location") as string;
    const type = formData.get("type") as string;
    const description = formData.get("description") as string;
    const requirementsRaw = formData.get("requirements") as string;

    const requirements = requirementsRaw
      .split("\n")
      .filter((r) => r.trim() !== "");

    await createJob({
      title,
      department,
      location,
      type: type as Parameters<typeof createJob>[0]["type"],
      description,
      requirements,
      status: "active",
    });

    revalidatePath("/admin/careers");
    revalidatePath("/career");
    return { success: true, message: "Job posted successfully!" };
  } catch (error) {
    console.error("Error creating job:", error);
    return { success: false, message: "Failed to create job." };
  }
}

/* eslint-disable @typescript-eslint/no-unused-vars */
export async function toggleJobStatusAction(
  _id: string,
  _currentStatus: string,
) {
  // This would require fetch->update->save pattern, implementing simpler delete for now or full update
  // For MVP, we can just use delete, or full update.
  // Let's implement a simple status toggle if needed, but for now we'll stick to create/delete.
}
/* eslint-enable @typescript-eslint/no-unused-vars */

export async function deleteJobAction(id: string) {
  try {
    await deleteJob(id);

    revalidatePath("/admin/careers");
    revalidatePath("/career");
    return { success: true, message: "Job deleted successfully" };
  } catch {
    return { success: false, message: "Failed to delete job" };
  }
}

// --- APPLICATIONS ---

export async function submitApplicationAction(
  jobId: string,
  jobTitle: string,
  formData: FormData,
) {
  try {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const coverLetter = formData.get("coverLetter") as string;
    const resumeFile = formData.get("resume") as File;

    let resumeLink = "";

    // Upload resume if provided — file uploads still need API route
    if (resumeFile && resumeFile.size > 0) {
      // Validate file size (5MB)
      if (resumeFile.size > 5 * 1024 * 1024) {
        return { success: false, message: "File size exceeds 5MB limit." };
      }

      const resumeFormData = new FormData();
      resumeFormData.append("resume", resumeFile);
      resumeFormData.append("applicantName", name);
      resumeFormData.append("jobTitle", jobTitle);

      // Construct URL at runtime, not module level
      const apiBase = process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

      const uploadResponse = await fetch(`${apiBase}/api/careers/applications/upload-resume`, {
        method: "POST",
        body: resumeFormData,
      });

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok || !uploadResult.success) {
        throw new Error(uploadResult.error || "Failed to upload resume");
      }

      resumeLink = uploadResult.data.resumeLink;
    }

    // Submit application directly via service
    await createApplication({
      jobId,
      jobTitle,
      applicantName: name,
      email,
      phone,
      resumeLink,
      coverLetter,
    });

    revalidatePath("/admin/careers");
    return { success: true, message: "Application submitted successfully!" };
  } catch (error) {
    console.error("Error submitting application:", error);
    return { success: false, message: "Failed to submit application." };
  }
}

export async function updateApplicationStatusAction(
  id: string,
  status: string,
) {
  try {
    await updateApplicationStatusService(id, status as Parameters<typeof updateApplicationStatusService>[1]);

    revalidatePath("/admin/careers");
    return { success: true };
  } catch {
    return { success: false, message: "Failed to update status" };
  }
}

export async function deleteApplicationAction(id: string) {
  try {
    await deleteApplication(id);

    revalidatePath("/admin/careers");
    return { success: true, message: "Application deleted successfully" };
  } catch (error) {
    console.error("Error deleting application:", error);
    return { success: false, message: "Failed to delete application" };
  }
}
