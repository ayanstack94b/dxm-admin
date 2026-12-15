"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  Save,
  Send,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { apiRequest } from "../../../../lib/api.js";

import EventTypeSelector from "./EventTypeSelector";
import EventDetailsForm from "./EventDetailsForm";
import GigForm from "./GigForm";
import LineupManager from "./LineupManager";
import TourForm from "./TourForm";
import TourStopsManager from "./TourStopsManager";
import PosterUploader from "./PosterUploader";
import TicketingForm from "./TicketingForm";
import LivePreview from "./LivePreview";

const initialForm = {
  type: "gig",
  title: "",
  description: "",
  status: "draft",
  poster: null,
  ticketing: {
    platform: "",
    customPlatformName: "",
    url: "",
  },
  timezone: "Asia/Kolkata",
  eventDate: "",
  startDateTime: "",
  endDateTime: "",
  venue: {
    name: "",
    city: "",
    address: "",
  },
  program: [],
  isFree: false,
  isFeatured: false,
  bands: [],
  stops: [],
};

function getTicketingPayload(ticketing) {
  const result = {};

  if (
    ticketing?.platform?.trim() &&
    ticketing.platform.trim().toLowerCase() !== "none"
  ) {
    result.platform = ticketing.platform.trim();
  }

  if (ticketing?.customPlatformName?.trim()) {
    result.customPlatformName = ticketing.customPlatformName.trim();
  }

  if (ticketing?.url?.trim()) {
    result.url = ticketing.url.trim();
  }

  return Object.keys(result).length ? result : undefined;
}

function validateForm(form) {
  const errors = {};

  if (!form.title.trim()) {
    errors.title = "Event title is required.";
  }

  if (form.type === "gig") {
    if (!form.eventDate) {
      errors.eventDate = "Event date is required.";
    }

    if (!form.venue.name.trim()) {
      errors.venueName = "Venue name is required.";
    }

    if (!form.venue.city.trim()) {
      errors.venueCity = "Venue city is required.";
    }

    if (form.startDateTime && form.endDateTime) {
      if (
        new Date(form.endDateTime).getTime() <=
        new Date(form.startDateTime).getTime()
      ) {
        errors.endDateTime = "End time must be later than start time.";
      }
    }

    form.program.forEach((entry, index) => {
      if (!entry.name?.trim()) {
        errors[`program.${index}.name`] =
          `Programme entry ${index + 1} needs a name.`;
      }

      if (
        entry.type === "activity" &&
        entry.startTime &&
        !/^(0?[1-9]|1[0-2]):[0-5]\d\s?(AM|PM)$/i.test(entry.startTime)
      ) {
        errors[`program.${index}.startTime`] =
          "Use a 12-hour time, e.g. 07:30 PM.";
      }

      if (
        entry.type === "activity" &&
        entry.endTime &&
        !/^(0?[1-9]|1[0-2]):[0-5]\d\s?(AM|PM)$/i.test(entry.endTime)
      ) {
        errors[`program.${index}.endTime`] =
          "Use a 12-hour time, e.g. 08:30 PM.";
      }
    });
  }

  if (form.type === "tour") {
    if (!form.bands.length) {
      errors.bands = "Add at least one participating band.";
    }

    form.bands.forEach((band, index) => {
      if (!band.bandName?.trim()) {
        errors[`bands.${index}.bandName`] = `Band ${index + 1} needs a name.`;
      }
    });

    if (!form.stops.length) {
      errors.stops = "Add at least one tour stop.";
    }

    form.stops.forEach((stop, index) => {
      if (!stop.city?.trim()) {
        errors[`stops.${index}.city`] = "City is required.";
      }

      if (!stop.eventName?.trim()) {
        errors[`stops.${index}.eventName`] = "Event name is required.";
      }

      if (!stop.date) {
        errors[`stops.${index}.date`] = "Date is required.";
      }
    });
  }

  return errors;
}

function buildPayload(form) {
  const payload = {
    type: form.type,
    title: form.title.trim(),
    description: form.description.trim(),
    status: form.status,
  };

  if (form.poster?.url && form.poster?.publicId) {
    payload.poster = form.poster;
  }

  const ticketing = getTicketingPayload(form.ticketing);

  if (ticketing) {
    payload.ticketing = ticketing;
  }

  if (form.type === "gig") {
    payload.timezone = form.timezone || "Asia/Kolkata";
    payload.eventDate = form.eventDate;
    payload.isFree = Boolean(form.isFree);
    payload.isFeatured = Boolean(form.isFeatured);

    payload.venue = {
      name: form.venue.name.trim(),
      city: form.venue.city.trim(),
      address: form.venue.address.trim(),
    };

    payload.program = form.program.map((entry) => {
      const cleanEntry = {
        type: entry.type,
        name: entry.name.trim(),
      };

      if (entry.linkUrl?.trim()) {
        cleanEntry.linkUrl = entry.linkUrl.trim();
      }

      if (entry.description?.trim()) {
        cleanEntry.description = entry.description.trim();
      }

      if (entry.startTime?.trim()) {
        cleanEntry.startTime = entry.startTime.trim();
      }

      if (entry.endTime?.trim()) {
        cleanEntry.endTime = entry.endTime.trim();
      }

      return cleanEntry;
    });

    if (form.startDateTime) {
      payload.startDateTime = new Date(form.startDateTime).toISOString();
    }

    if (form.endDateTime) {
      payload.endDateTime = new Date(form.endDateTime).toISOString();
    }
  }

  if (form.type === "tour") {
    payload.bands = form.bands.map((band) => {
      const cleanBand = {
        bandName: band.bandName.trim(),
      };

      if (band.linkUrl?.trim()) {
        cleanBand.linkUrl = band.linkUrl.trim();
      }

      return cleanBand;
    });

    payload.stops = form.stops.map((stop) => {
      const cleanStop = {
        city: stop.city.trim(),
        eventName: stop.eventName.trim(),
        date: stop.date,
      };

      const stopTicketing = getTicketingPayload(stop.ticketing);

      if (stopTicketing) {
        cleanStop.ticketing = stopTicketing;
      }

      return cleanStop;
    });
  }

  return payload;
}

export default function AddEventForm() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const updateForm = (updates) => {
    setForm((current) => ({
      ...current,
      ...updates,
    }));
  };

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const updateGig = (updates) => {
    setForm((current) => ({
      ...current,
      ...updates,
      venue: updates.venue
        ? { ...current.venue, ...updates.venue }
        : current.venue,
    }));
  };

  const updateTicketing = (value) => {
    updateField("ticketing", value);
  };

  const changeType = (type) => {
    if (type === form.type) return;

    setForm((current) => ({
      ...current,
      type,
    }));

    setErrors({});
    setSubmitError("");
    setSuccessMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitError("");
    setSuccessMessage("");

    const validationErrors = validateForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSubmitError(
        "Please correct the highlighted fields before submitting.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const payload = buildPayload(form);

      const response = await apiRequest("/events/admin", {
        method: "POST",
        body: payload,
      });

      setSuccessMessage(response?.message || "Event created successfully.");

      const createdEventId = response?.data?._id;

      console.log("Created Event ID:", createdEventId);
      console.log("Created Event:", response?.data);

      if (createdEventId) {
        router.push(`/events/${createdEventId}`);
      } else {
        router.push("/events/list");
      }

      router.refresh();
    } catch (error) {
      setSubmitError(
        error.message || "Unable to create event. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Create Event</h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Create a new gig or tour for DXM India.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push("/events")}
          className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground-secondary hover:bg-surface"
        >
          <ArrowLeft size={16} />
          Back to Events
        </button>
      </div>

      <EventTypeSelector value={form.type} onChange={changeType} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.85fr)] lg:gap-8">
        <div className="min-w-0 space-y-5">
          <EventDetailsForm
            value={form}
            onChange={updateForm}
            errors={errors}
          />

          {form.type === "gig" ? (
            <>
              <GigForm value={form} onChange={updateGig} errors={errors} />

              <LineupManager
                value={form.program}
                onChange={(value) => updateField("program", value)}
                error={errors.program}
              />
            </>
          ) : (
            <>
              <TourForm
                value={form.bands}
                onChange={(value) => updateField("bands", value)}
                error={errors.bands}
              />

              <TourStopsManager
                value={form.stops}
                onChange={(value) => updateField("stops", value)}
                errors={errors}
              />
            </>
          )}

          <PosterUploader
            value={form.poster}
            onChange={(value) => updateField("poster", value)}
          />

          <TicketingForm value={form.ticketing} onChange={updateTicketing} />

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-error/30 bg-error/10 p-4 text-sm text-error"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p>{submitError}</p>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-success"
            >
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <p>{successMessage}</p>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => router.push("/events")}
              className="rounded-lg border border-border px-5 py-3 text-sm font-medium text-foreground-secondary hover:bg-surface"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="accent-button flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Creating Event...
                </>
              ) : (
                <>
                  {form.status === "draft" ? (
                    <Save size={17} />
                  ) : (
                    <Send size={17} />
                  )}
                  {form.status === "draft" ? "Save Draft" : "Publish Event"}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="min-w-0 xl:sticky xl:top-6">
          <LivePreview value={form} />
        </div>
      </div>
    </form>
  );
}
