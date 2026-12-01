"use client";

import React from "react";
import Link from "next/link";
import { Enquiry } from "@/types/enquiry";
import { Application } from "@/types/career";
import {
  Briefcase,
  MessageSquare,
  ArrowRight,
  Clock,
  MapPin,
  User,
  CheckCircle2,
} from "lucide-react";

interface RecentActivityProps {
  enquiries: Enquiry[];
  applications: Application[];
}

export default function RecentActivity({
  enquiries,
  applications,
}: RecentActivityProps) {
  const recentEnquiries = enquiries.slice(0, 5);
  const recentApplications = applications.slice(0, 5);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "reviewed":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "hired":
        return "bg-green-100 text-green-700 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-700 border-red-200";
      case "contacted":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "read":
        return "bg-gray-100 text-gray-700 border-gray-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Recent Enquiries */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <MessageSquare size={18} />
            </div>
            Recent Enquiries
          </h3>
          <Link
            href="/admin/enquiries"
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium transition-colors bg-white px-3 py-1.5 rounded-full border border-blue-100 shadow-sm hover:shadow-md"
          >
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <div className="divide-y divide-gray-50 flex-1">
          {recentEnquiries.length > 0 ? (
            recentEnquiries.map((enquiry) => (
              <div
                key={enquiry.id}
                className="p-5 hover:bg-gray-50 transition-colors group"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                      {enquiry.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 leading-tight">
                        {enquiry.name}
                      </h4>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                        <Clock size={10} />
                        <span>
                          {new Date(enquiry.date).toLocaleDateString("en-GB")}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-full border ${getStatusColor(enquiry.status)}`}
                  >
                    {enquiry.status}
                  </span>
                </div>

                <div className="ml-10">
                  <p className="text-sm text-gray-600 mb-2 line-clamp-1 group-hover:line-clamp-none transition-all duration-300">
                    {enquiry.message || (
                      <span className="italic text-gray-400">
                        No message provided
                      </span>
                    )}
                  </p>

                  {enquiry.destination && (
                    <div className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1 rounded-md">
                      <MapPin size={10} className="text-gray-400" />
                      {enquiry.destination}
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center flex flex-col items-center justify-center text-gray-400 h-full">
              <MessageSquare size={48} className="text-gray-200 mb-4" />
              <p>No recent enquiries</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Applications */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
              <Briefcase size={18} />
            </div>
            Recent Applications
          </h3>
          <Link
            href="/admin/careers"
            className="text-sm text-purple-600 hover:text-purple-800 flex items-center gap-1 font-medium transition-colors bg-white px-3 py-1.5 rounded-full border border-purple-100 shadow-sm hover:shadow-md"
          >
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <div className="divide-y divide-gray-50 flex-1">
          {recentApplications.length > 0 ? (
            recentApplications.map((app) => (
              <div
                key={app.id}
                className="p-5 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                      {app.applicantName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 leading-tight">
                        {app.applicantName}
                      </h4>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                        <Clock size={10} />
                        <span>
                          {new Date(app.appliedDate).toLocaleDateString(
                            "en-GB",
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-full border ${getStatusColor(app.status)}`}
                  >
                    {app.status}
                  </span>
                </div>
                <div className="ml-10">
                  <div className="flex items-center gap-2 text-sm text-gray-700 mb-1">
                    <span className="text-gray-400">Position:</span>
                    <span className="font-medium">{app.jobTitle}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <User size={12} />
                    <span>{app.email}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center flex flex-col items-center justify-center text-gray-400 h-full">
              <Briefcase size={48} className="text-gray-200 mb-4" />
              <p>No recent applications</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
