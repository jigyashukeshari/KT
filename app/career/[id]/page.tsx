import React from "react";
import { getJobById } from "@/lib/services/career-service";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import {
  MapPin,
  Clock,
  Briefcase,
  ArrowLeft,
  CheckCircle,
  Calendar,
  Share2,
} from "lucide-react";
import Link from "next/link";
import ApplicationForm from "@/components/career/ApplicationForm";
import styles from "./job-detail.module.css";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildMetadata,
  breadcrumbJsonLd,
  organizationRef,
  stripHtml,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const revalidate = 0;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const job = await getJobById(id);
  if (!job || job.status !== "active") return { title: "Job Not Found", robots: { index: false } };

  return buildMetadata({
    title: `${job.title} Job in ${job.location}`,
    description: `${job.type} ${job.title} role at Keshari Travels, ${job.location}. ${stripHtml(job.description)}`,
    path: `/career/${job.id}`,
  });
}

const EMPLOYMENT_TYPE: Record<string, string> = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Contract: "CONTRACTOR",
  Internship: "INTERN",
  Remote: "FULL_TIME",
};

export default async function JobDetailPage({ params }: PageProps) {
  const { id } = await params;
  const job = await getJobById(id);

  if (!job || job.status !== "active") {
    notFound();
  }

  const jobPosting = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.postedDate || job.createdAt,
    ...(job.expiresAt ? { validThrough: job.expiresAt } : {}),
    employmentType: EMPLOYMENT_TYPE[job.type] ?? "FULL_TIME",
    hiringOrganization: { "@type": "Organization", ...organizationRef, name: "Keshari Travels" },
    ...(job.type === "Remote"
      ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "India" } }
      : {
          jobLocation: {
            "@type": "Place",
            address: { "@type": "PostalAddress", addressLocality: job.location, addressCountry: "IN" },
          },
        }),
    ...(job.openings ? { totalJobOpenings: job.openings } : {}),
  };

  return (
    <div className={styles.pageContainer}>
      <JsonLd data={jobPosting} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Careers", path: "/career" },
          { name: job.title, path: `/career/${job.id}` },
        ])}
      />
      {/* Extended Header Background */}
      <div className={styles.headerBackground}>
        <div className={styles.backgroundPattern}>
          <svg
            height="100%"
            width="100%"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
          </svg>
        </div>
      </div>

      <div className={styles.contentWrapper}>
        <Container>
          <Link href="/career" className={styles.backLink}>
            <ArrowLeft size={18} className="mr-2" /> Back to Careers
          </Link>

          <div className={styles.mainCard}>
            <div className={styles.cardHeader}>
              <div className={styles.headerFlex}>
                <div>
                  <div className={styles.metaRow}>
                    <span className={styles.deptBadge}>{job.department}</span>
                    <span className={styles.date}>
                      <Calendar size={14} /> Posted{" "}
                      {new Date(job.postedDate).toLocaleDateString()}
                    </span>
                  </div>
                  <h1 className={styles.jobTitle}>{job.title}</h1>
                  <div className={styles.tags}>
                    <div className={styles.tag}>
                      <MapPin size={18} className={styles.tagIcon} />
                      <span>{job.location}</span>
                    </div>
                    <div className={styles.tag}>
                      <Clock size={18} className={styles.tagIcon} />
                      <span>{job.type}</span>
                    </div>
                    <div className={styles.tag}>
                      <Briefcase size={18} className={styles.tagIcon} />
                      <span>Rx-{job.id.slice(0, 6).toUpperCase()}</span>
                    </div>
                  </div>
                </div>
                <button className={styles.shareBtn}>
                  <Share2 size={20} />
                </button>
              </div>
            </div>

            <div className={styles.grid}>
              {/* Left Content */}
              <div className={styles.leftContent}>
                <section className={styles.section}>
                  <h2 className={styles.sectionTitle}>About the Role</h2>
                  <div className={styles.description}>{job.description}</div>
                </section>

                <section>
                  <h2 className={styles.sectionTitle}>What You'll Need</h2>
                  <ul className={styles.reqList}>
                    {job.requirements.map((req, idx) => (
                      <li key={idx} className={styles.reqItem}>
                        <div className={styles.checkIconWrapper}>
                          <CheckCircle size={18} className={styles.checkIcon} />
                        </div>
                        <span className={styles.reqText}>{req}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* Right Sidebar Form */}
              <div className={styles.rightSidebar}>
                <ApplicationForm jobId={job.id} jobTitle={job.title} />
              </div>
            </div>
          </div>
        </Container>
      </div>
    </div>
  );
}
