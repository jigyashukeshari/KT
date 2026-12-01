import React from "react";
import { getJobs, getApplications } from "@/lib/services/career-service";
import CareerDashboard from "./CareerDashboard";

export const revalidate = 0; // Ensure fresh data on every load

export default async function CareersPage() {
  const jobs = await getJobs();
  const applications = await getApplications();

  return <CareerDashboard jobs={jobs} applications={applications} />;
}
