"use client";

import type { Clinician } from "@/types";

/** Get initials from "Dr. Sarah Chen" -> "SC", "Dr. James Wilson" -> "JW" */
function getInitials(name: string): string {
  const parts = name.replace(/Dr\.?\s*/i, "").trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

interface AvatarProps {
  clinician: Clinician;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

export function Avatar({ clinician, size = "md", className = "" }: AvatarProps) {
  const s = sizeClasses[size];
  const initials = getInitials(clinician.name);

  if (clinician.avatarUrl) {
    return (
      <span
        className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-primary-500 ${s} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={clinician.avatarUrl}
          alt={clinician.name}
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white bg-primary-600 ${s} ${className}`}
      title={clinician.name}
    >
      {initials}
    </span>
  );
}
