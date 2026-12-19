"use client";

import { useState } from "react";

import {
  Archive,
  Check,
  LoaderCircle,
  MessageCircle,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

import { updateEnquiryStatus } from "./enquiries";
import Swal from "sweetalert2";

export default function EnquiryActions({
  enquiry,
  onStatusUpdated,
  onArchive,
}) {
  const [actionLoading, setActionLoading] = useState("");
  const [actionError, setActionError] = useState("");

  if (!enquiry?._id) return null;

  const isArchived = enquiry.status === "archived";
  const isReplied = enquiry.status === "replied";
  const isBusy = Boolean(actionLoading);

  const handleStatusChange = async (newStatus) => {
    if (isBusy) return;

    try {
      setActionLoading(newStatus);
      setActionError("");

      const response = await updateEnquiryStatus(enquiry._id, newStatus);

      if (!response?.success || !response.data) {
        throw new Error(
          response?.message || "Failed to update enquiry status.",
        );
      }

      onStatusUpdated(response.data);
      return true;
    } catch (error) {
      console.error("Enquiry status update error:", error);
      setActionError(error.message || "Unable to update enquiry status.");
      return false;
    } finally {
      setActionLoading("");
    }
  };

  
const handleArchive = async () => {
  if (isBusy || isArchived) return;

  const result = await Swal.fire({
    title: "Archive this enquiry?",
    text: "This enquiry will be moved to the archived status. You can restore it later.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, archive it",
    cancelButtonText: "Cancel",
    reverseButtons: true,
    background: "#151515",
    color: "#f5f5f5",
    confirmButtonColor: "#DC143C",
    cancelButtonColor: "#353535",
  });

  if (!result.isConfirmed) return;

  try {
    setActionLoading("archived");
    setActionError("");

    await onArchive(enquiry._id);

    await Swal.fire({
      title: "Enquiry archived",
      text: "The enquiry has been successfully archived.",
      icon: "success",
      background: "#151515",
      color: "#f5f5f5",
      confirmButtonColor: "#DC143C",
    });
  } catch (error) {
    console.error("Enquiry archive error:", error);

    setActionError(error.message || "Unable to archive enquiry.");
  } finally {
    setActionLoading("");
  }
};


  
const handleRestore = async () => {
  if (isBusy || !isArchived) return;

  const result = await Swal.fire({
    title: "Restore this enquiry?",
    text: "It will return to the inbox with Read status.",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Restore enquiry",
    cancelButtonText: "Cancel",
    reverseButtons: true,
    background: "#151515",
    color: "#f5f5f5",
    confirmButtonColor: "#DC143C",
    cancelButtonColor: "#353535",
  });

  if (!result.isConfirmed) return;

  try {
    const success = await handleStatusChange("read");

    if (success) {
      await Swal.fire({
        title: "Enquiry restored",
        text: "The enquiry is now marked as Read.",
        icon: "success",
        background: "#151515",
        color: "#f5f5f5",
        confirmButtonColor: "#DC143C",
      });
    }

    if (!actionError) {
      await Swal.fire({
        title: "Enquiry restored",
        text: "The enquiry is now marked as Read.",
        icon: "success",
        background: "#151515",
        color: "#f5f5f5",
        confirmButtonColor: "#DC143C",
      });
    }
  } catch (error) {
    console.error("Enquiry restore error:", error);
  }
};


  return (
    <div className="space-y-4">
      <p className="text-xs text-foreground-secondary">
        Update the administrative status of this enquiry.
      </p>

      {isArchived ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-3 text-sm text-warning">
            <Archive size={16} />
            This enquiry is currently archived.
          </div>

          <button
            type="button"
            onClick={handleRestore}
            disabled={isBusy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-accent/40 bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent transition-colors hover:border-accent hover:bg-accent/15 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {actionLoading === "read" ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <RotateCcw size={16} />
            )}
            Restore to inbox
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => handleStatusChange("replied")}
            disabled={isBusy || isReplied}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLoading === "replied" ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <MessageCircle size={16} />
            )}

            {isReplied ? "Already marked as replied" : "Mark as replied"}
          </button>

          <button
            type="button"
            onClick={handleArchive}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground-secondary transition-colors hover:border-warning/40 hover:bg-warning/10 hover:text-warning disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLoading === "archived" ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Archive size={16} />
            )}
            Archive enquiry
          </button>
        </div>
      )}

      {isReplied && !isArchived && (
        <p className="flex items-center gap-1.5 text-xs text-success">
          <Check size={13} />
          This enquiry has been marked as replied.
        </p>
      )}

      {actionError && (
        <p role="alert" className="flex items-center gap-2 text-xs text-error">
          <AlertCircle size={14} />
          {actionError}
        </p>
      )}
    </div>
  );
}
