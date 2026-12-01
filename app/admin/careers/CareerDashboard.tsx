"use client";

import React, { useState } from "react";
import { Job, Application } from "@/types/career";
import {
  Briefcase,
  Users,
  Search,
  Plus,
  Trash2,
  CheckCircle,
  Download,
  FileText,
} from "lucide-react";
import Link from "next/link";
import {
  deleteJobAction,
  deleteApplicationAction,
} from "@/app/actions/career-actions";
import { useRouter } from "next/navigation";
import styles from "./admin-career.module.css";

interface CareerDashboardProps {
  jobs: Job[];
  applications: Application[];
}

export default function CareerDashboard({
  jobs,
  applications,
}: CareerDashboardProps) {
  const [activeTab, setActiveTab] = useState<"jobs" | "applications">("jobs");
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.department.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const filteredApplications = applications.filter(
    (app) =>
      app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  async function handleDeleteJob(id: string) {
    if (confirm("Are you sure you want to delete this job?")) {
      await deleteJobAction(id);
      router.refresh();
    }
  }

  async function handleDeleteApplication(id: string) {
    if (confirm("Are you sure you want to delete this application?")) {
      await deleteApplicationAction(id);
      router.refresh();
    }
  }

  return (
    <div className={styles.container}>
      {/* Header Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div>
            <p className={styles.statLabel}>Active Positions</p>
            <h3 className={styles.statValue}>
              {jobs.filter((j) => j.status === "active").length}
            </h3>
          </div>
          <div className={`${styles.iconWrapper} ${styles.iconBlue}`}>
            <Briefcase size={24} />
          </div>
        </div>
        <div className={styles.statCard}>
          <div>
            <p className={styles.statLabel}>Total Applications</p>
            <h3 className={styles.statValue}>{applications.length}</h3>
          </div>
          <div className={`${styles.iconWrapper} ${styles.iconPurple}`}>
            <Users size={24} />
          </div>
        </div>
        <div className={styles.statCard}>
          <div>
            <p className={styles.statLabel}>New Candidates</p>
            <h3 className={styles.statValue}>
              {applications.filter((a) => a.status === "new").length}
            </h3>
          </div>
          <div className={`${styles.iconWrapper} ${styles.iconGreen}`}>
            <CheckCircle size={24} />
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className={styles.dashboardCard}>
        {/* Toolbar */}
        <div className={styles.toolbar}>
          <div className={styles.tabGroup}>
            <button
              onClick={() => setActiveTab("jobs")}
              className={`${styles.tabBtn} ${activeTab === "jobs" ? styles.activeTab : ""}`}
            >
              Jobs Listing
            </button>
            <button
              onClick={() => setActiveTab("applications")}
              className={`${styles.tabBtn} ${activeTab === "applications" ? styles.activeTab : ""}`}
            >
              Applications
            </button>
          </div>

          <div className={styles.actions}>
            <div className={styles.searchWrapper}>
              <Search className={styles.searchIcon} size={18} />
              <input
                type="text"
                placeholder="Search..."
                className={styles.searchInput}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {activeTab === "jobs" && (
              <Link href="/admin/careers/create" className={styles.createBtn}>
                <Plus size={18} /> Post Job
              </Link>
            )}
          </div>
        </div>

        {/* Table Content */}
        <div className={styles.tableContainer}>
          {activeTab === "jobs" ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Job Title</th>
                  <th className={styles.th}>Department</th>
                  <th className={styles.th}>Type</th>
                  <th className={styles.th}>Posted Date</th>
                  <th className={styles.th}>Status</th>
                  <th className={`${styles.th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job) => (
                  <tr key={job.id} className={styles.tr}>
                    <td className={styles.td}>
                      <div className="font-semibold">{job.title}</div>
                      <div className={styles.subtitle}>{job.location}</div>
                    </td>
                    <td className={styles.td}>{job.department}</td>
                    <td className={styles.td}>
                      <span
                        style={{
                          background: "#f3f4f6",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontSize: "12px",
                        }}
                      >
                        {job.type}
                      </span>
                    </td>
                    <td className={styles.td}>
                      {new Date(job.postedDate).toLocaleDateString()}
                    </td>
                    <td className={styles.td}>
                      <span
                        className={`${styles.statusBadge} ${job.status === "active" ? styles.statusActive : styles.statusClosed}`}
                      >
                        {job.status === "active" ? "Active" : "Closed"}
                      </span>
                    </td>
                    <td className={`${styles.td} text-right`}>
                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        className={styles.deleteBtn}
                        title="Delete Job"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.th}>Candidate</th>
                  <th className={styles.th}>Applied For</th>
                  <th className={styles.th}>Contact Info</th>
                  <th className={styles.th}>Applied Date</th>
                  <th className={styles.th}>Status</th>
                  <th className={`${styles.th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => (
                  <tr key={app.id} className={styles.tr}>
                    <td className={styles.td}>
                      <div className="font-semibold">{app.applicantName}</div>
                      {app.resumeLink && (
                        <a
                          href={app.resumeLink}
                          target="_blank"
                          className="text-xs text-blue-600 flex items-center gap-1 hover:underline mt-1"
                        >
                          <FileText size={12} /> View Resume
                        </a>
                      )}
                    </td>
                    <td className={styles.td} style={{ color: "#2563eb" }}>
                      {app.jobTitle}
                    </td>
                    <td className={styles.td}>
                      <div>{app.email}</div>
                      <div className={styles.subtitle}>{app.phone}</div>
                    </td>
                    <td className={styles.td}>
                      {new Date(app.appliedDate).toLocaleDateString()}
                    </td>
                    <td className={styles.td}>
                      <span
                        className={styles.statusBadge}
                        style={{ backgroundColor: "#eff6ff", color: "#1d4ed8" }}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className={`${styles.td} text-right`}>
                      <div className="flex items-center justify-end gap-2">
                        {app.resumeLink && (
                          <a
                            href={app.resumeLink}
                            download
                            className={styles.link}
                            title="Download Resume"
                          >
                            <Download size={18} />
                          </a>
                        )}
                        <button
                          onClick={() => handleDeleteApplication(app.id)}
                          className={styles.deleteBtn}
                          title="Delete Application"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
