/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect } from "react";
import { Job } from "@/types/career";
import { Search, MapPin, Filter, X } from "lucide-react";
import { JobCard } from "./JobCard";
import styles from "./JobSearch.module.css";

interface JobSearchProps {
  jobs: Job[];
}

export default function JobSearch({ jobs }: JobSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [filteredJobs, setFilteredJobs] = useState(jobs);

  const departments = [
    "All",
    ...Array.from(new Set(jobs.map((j) => j.department))),
  ].sort();
  const types = ["All", ...Array.from(new Set(jobs.map((j) => j.type)))].sort();

  useEffect(() => {
    const filtered = jobs.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept =
        selectedDept === "All" || job.department === selectedDept;
      const matchesType = selectedType === "All" || job.type === selectedType;
      return matchesSearch && matchesDept && matchesType;
    });
    setFilteredJobs(filtered);
  }, [searchTerm, selectedDept, selectedType, jobs]);

  const activeFiltersCount =
    (selectedDept !== "All" ? 1 : 0) +
    (selectedType !== "All" ? 1 : 0) +
    (searchTerm ? 1 : 0);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedDept("All");
    setSelectedType("All");
  };

  return (
    <div className={styles.wrapper}>
      {/* Search Bar Section */}
        <div className={styles.searchCard}>
          <div className={styles.searchForm}>
            <div className={styles.inputGroup}>
              <Search className={styles.searchIcon} size={20} />
              <input
                type="text"
                placeholder="Search by job title or keyword..."
                aria-label="Search jobs"
                className={styles.searchInput}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className={styles.selectGroup}>
              <div className={styles.selectWrapper}>
                <Filter className={styles.searchIcon} size={18} />
                <select
                  className={styles.selectInput}
                  value={selectedDept}
                  aria-label="Filter by department"
                  onChange={(e) => setSelectedDept(e.target.value)}
                >
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept} Dept
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.selectWrapper}>
                <MapPin className={styles.searchIcon} size={18} />
                <select
                  className={styles.selectInput}
                  value={selectedType}
                  aria-label="Filter by job type"
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  {types.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {activeFiltersCount > 0 && (
            <div className={styles.resultsMeta}>
              <span>
                {filteredJobs.length} result{filteredJobs.length !== 1 ? "s" : ""}{" "}
                found
              </span>
              <span className={styles.dot}></span>
              <button onClick={clearFilters} className={styles.clearBtn}>
                Clear all filters <X size={14} />
              </button>
            </div>
          )}
        </div>

      {/* Results Grid */}
      <div className={styles.container}>
        {filteredJobs.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <Search size={32} color="#9ca3af" />
            </div>
            <h3 className={styles.emptyTitle}>No jobs found</h3>
            <p className={styles.emptyDesc}>
              We couldn&apos;t find any positions matching your search. Try
              adjusting your filters or checking back later.
            </p>
            <button onClick={clearFilters} className={styles.viewAllBtn}>
              View all open positions
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
