"use client";

import React from "react";
import Link from "next/link";
import { Job } from "@/types/career";
import { MapPin, Clock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import styles from "./JobCard.module.css";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link href={`/career/${job.id}`} className={styles.card}>
        {/* Hover gradient effect */}
        <div className={styles.hoverGradient} />

        <div className={styles.content}>
          <div className={styles.header}>
            <span className={styles.badge}>{job.department}</span>
            <span className={styles.date}>
              {new Date(job.postedDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                timeZone: "Asia/Kolkata",
              })}
            </span>
          </div>

          <h3 className={styles.title}>{job.title}</h3>

          <div className={styles.details}>
            <div className={styles.detailItem}>
              <MapPin size={16} className={styles.icon} />
              <span>{job.location}</span>
            </div>
            <div className={styles.detailItem}>
              <Clock size={16} className={styles.icon} />
              <span>{job.type}</span>
            </div>
          </div>

          <div className={styles.footer}>
            <span className={styles.jobId}>Rx-{job.id.slice(0, 6)}</span>
            <div className={styles.applyBtn}>
              Apply Now <ArrowRight size={16} className={styles.arrow} />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
