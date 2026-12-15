"use client";

import { useEffect, useState } from "react";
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
import Swal from "sweetalert2";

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


// Converts an ISO date-time into date and time parts in the event's timezone.

function getZonedDateParts(value, timezone) {
  if (!value) return {};

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return {};

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
    dateTime: `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`,
  };
}

// Converts a date and time in the specified timezone into a UTC ISO timestamp.
function zonedDateTimeToISO(value, timezone) {
  if (!value) return null;

  const [datePart, timePart] = value.split("T");

  if (!datePart || !timePart) {
    throw new Error("Invalid event date or time.");
  }

  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  const targetUTC = Date.UTC(year, month - 1, day, hour, minute);

  let timestamp = targetUTC;

  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(timestamp));

    const values = Object.fromEntries(
      parts.map(({ type, value }) => [type, value])
    );

    const zonedUTC = Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day),
      Number(values.hour),
      Number(values.minute)
    );

    const offset = zonedUTC - timestamp;
    const adjustedTimestamp = targetUTC - offset;

    if (adjustedTimestamp === timestamp) break;

    timestamp = adjustedTimestamp;
  }

  return new Date(timestamp).toISOString();
}

// Maps the backend event response into the form's initial state for editing.

function mapEventToForm(event) {
  const timezone = event.timezone || "Asia/Kolkata";

  const startParts = getZonedDateParts(event.startDateTime, timezone);

  const endParts = getZonedDateParts(event.endDateTime, timezone);

  return {
    ...initialForm,
    type: event.type || "gig",
    title: event.title || "",
    description: event.description || "",
    status: event.status || "draft",
    poster: event.poster || null,

    ticketing: {
      platform: event.ticketing?.platform || "",
      customPlatformName: event.ticketing?.customPlatformName || "",
      url: event.ticketing?.url || "",
    },

    timezone,
    eventDate: event.eventDate || startParts.date || "",
    startDateTime: startParts.time || "",
    endDateTime: endParts.dateTime || "",

    venue: {
      name: event.venue?.name || "",
      city: event.venue?.city || "",
      address: event.venue?.address || "",
    },

    program: Array.isArray(event.program)
      ? event.program.map((entry) => ({
          ...entry,
          linkUrl: entry.linkUrl || "",
          description: entry.description || "",
          startTime: entry.startTime || "",
          endTime: entry.endTime || "",
        }))
      : [],

    isFree: Boolean(event.isFree),
    isFeatured: Boolean(event.isFeatured),

    bands: Array.isArray(event.bands)
      ? event.bands.map((band) => ({
          bandName: band.bandName || "",
          linkUrl: band.linkUrl || "",
        }))
      : [],

    stops: Array.isArray(event.stops)
      ? event.stops.map((stop) => ({
          city: stop.city || "",
          eventName: stop.eventName || "",
          date: stop.date || "",
          ticketing: {
            platform: stop.ticketing?.platform || "",
            customPlatformName: stop.ticketing?.customPlatformName || "",
            url: stop.ticketing?.url || "",
          },
        }))
      : [],
  };
}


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

   if (form.startDateTime && form.endDateTime && form.eventDate) {
     const startDateTime = zonedDateTimeToISO(
       `${form.eventDate}T${form.startDateTime}`,
       form.timezone,
     );

     const endDateTime = zonedDateTimeToISO(form.endDateTime, form.timezone);

     if (new Date(endDateTime) <= new Date(startDateTime)) {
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

    if (form.startDateTime && form.eventDate) {
      payload.startDateTime = zonedDateTimeToISO(
        `${form.eventDate}T${form.startDateTime}`,
        form.timezone,
      );
    }

    payload.endDateTime = form.endDateTime
      ? zonedDateTimeToISO(form.endDateTime, form.timezone)
      : null;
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

export default function AddEventForm({ eventId = null }) {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loadingEvent, setLoadingEvent] = useState(Boolean(eventId));

  // Fetches the existing event and populates the form when editing.
  useEffect(() => {
    if (!eventId) return;

    let isMounted = true;

    const fetchEvent = async () => {
      setLoadingEvent(true);
      setSubmitError("");

      try {
        const response = await apiRequest(`/events/admin/${eventId}`);

        if (isMounted && response?.data) {
          setForm(mapEventToForm(response.data));
        }
      } catch (error) {
        if (isMounted) {
          setSubmitError(error.message || "Unable to load event details.");
        }
      } finally {
        if (isMounted) {
          setLoadingEvent(false);
        }
      }
    };

    fetchEvent();

    return () => {
      isMounted = false;
    };
  }, [eventId]);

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

      // Event type cannot be changed after creation.
      if (eventId) {
        delete payload.type;
      }

      const response = await apiRequest(
        eventId ? `/events/admin/${eventId}` : "/events/admin",
        {
          method: eventId ? "PATCH" : "POST",
          body: payload,
        },
      );

      setSuccessMessage(
        response?.message ||
          (eventId
            ? "Event updated successfully."
            : "Event created successfully."),
      );

      if (eventId) {
        await Swal.fire({
          title: "Event Updated!",
          text: "Your event has been updated successfully.",
          icon: "success",
          background: "#151515",
          color: "#ffffff",
          confirmButtonColor: "#C2184B",
          confirmButtonText: "Continue",
          customClass: {
            popup: "rounded-2xl",
            confirmButton: "rounded-lg px-5 py-2",
          },
        });

        router.push("/events/list");
      } else {
        const createdEventId = response?.data?._id;

        if (createdEventId) {
          router.push(`/events/${createdEventId}`);
        } else {
          router.push("/events/list");
        }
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

  if (loadingEvent) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle size={30} className="animate-spin text-accent" />
        <p className="text-sm text-foreground-secondary">
          Loading event details...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {eventId ? "Edit Event" : "Create Event"}
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            {eventId
              ? "Update event details for DXM India."
              : "Create a new gig or tour for DXM India."}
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

      <EventTypeSelector
        value={form.type}
        onChange={changeType}
        disabled={Boolean(eventId)}
      />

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
                  {eventId ? "Updating Event..." : "Creating Event..."}
                </>
              ) : (
                <>
                  {form.status === "draft" ? (
                    <Save size={17} />
                  ) : (
                    <Send size={17} />
                  )}
                  {eventId
                    ? "Update Event"
                    : form.status === "draft"
                      ? "Save Draft"
                      : "Publish Event"}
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
