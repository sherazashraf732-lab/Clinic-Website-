"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  Clock,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { api, isApiError } from "@/lib/api";
import type { Appointment, TimeSlot } from "@/lib/api/types";
import {
  bookingReasons,
  cancelSchema,
  patientDetailsSchema,
  type CancelFormValues,
  type PatientDetailsValues,
} from "@/lib/schemas";
import { doctors } from "@/lib/data/doctors";
import { clinic } from "@/lib/data/clinic";
import { useBookingStore } from "@/lib/store/booking";
import {
  buildIcsFile,
  cn,
  downloadIcs,
  formatDateLong,
  fullAddress,
  isoDateInClinicTz,
  minutesToLabel,
} from "@/lib/utils";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/Field";
import { Dialog } from "@/components/ui/Dialog";
import { FormError, FormSuccess } from "@/components/forms/FormFeedback";

const STEPS = [
  { id: 1, label: "Visit", detail: "Reason and patient type" },
  { id: 2, label: "Clinician", detail: "Choose who you see" },
  { id: 3, label: "Time", detail: "Pick a real opening" },
  { id: 4, label: "Details", detail: "Who we are seeing" },
  { id: 5, label: "Review", detail: "Confirm and hold" },
];

interface DayOption {
  iso: string;
  weekday: string;
  day: string;
  month: string;
}

function upcomingDays(count: number): DayOption[] {
  const days: DayOption[] = [];
  const cursor = new Date();
  let guard = 0;
  while (days.length < count && guard < 40) {
    guard += 1;
    if (cursor.getDay() !== 0) {
      days.push({
        iso: isoDateInClinicTz(cursor),
        weekday: new Intl.DateTimeFormat("en-US", {
          weekday: "short",
          timeZone: clinic.timeZone,
        }).format(cursor),
        day: new Intl.DateTimeFormat("en-US", {
          day: "numeric",
          timeZone: clinic.timeZone,
        }).format(cursor),
        month: new Intl.DateTimeFormat("en-US", {
          month: "short",
          timeZone: clinic.timeZone,
        }).format(cursor),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

const whatToBring = [
  "Photo ID and your insurance card",
  "Every medication bottle, including supplements",
  "Any outside records or recent labs",
  "A list of three questions you want answered",
];

export function BookingFlow() {
  const draft = useBookingStore((state) => state.draft);
  const setDraft = useBookingStore((state) => state.setDraft);
  const resetDraft = useBookingStore((state) => state.reset);

  const [step, setStep] = useState(1);
  const [reason, setReason] = useState(draft.reason ?? "");
  const [patientStatus, setPatientStatus] = useState<"new" | "returning">(
    draft.patientStatus ?? "new",
  );
  const [doctorId, setDoctorId] = useState(draft.doctorId ?? "any");
  const [date, setDate] = useState(draft.date ?? "");
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [details, setDetails] = useState<PatientDetailsValues | null>(null);
  const [days, setDays] = useState<DayOption[]>([]);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [slotReload, setSlotReload] = useState(0);
  const [bookingState, setBookingState] = useState<"idle" | "loading" | "error">("idle");
  const [bookingError, setBookingError] = useState("");
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelMessage, setCancelMessage] = useState("");
  const [cancelled, setCancelled] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientDetailsValues>({
    resolver: zodResolver(patientDetailsSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      dob: "",
      phone: "",
      email: "",
      insuranceCarrier: "",
      memberId: "",
      notes: "",
      consent: false,
    },
  });

  const {
    register: registerCancel,
    handleSubmit: handleCancelSubmit,
    formState: { errors: cancelErrors },
  } = useForm<CancelFormValues>({ resolver: zodResolver(cancelSchema) });

  useEffect(() => {
    const options = upcomingDays(8);
    setDays(options);
    setDate((current) => current || options[0]?.iso || "");
    if (draft.date && draft.time) {
      setSelectedSlot({
        id: `${draft.doctorId}-${draft.date}-${draft.time}`,
        doctorId: draft.doctorId ?? "any",
        date: draft.date,
        time: draft.time,
        label: draft.timeLabel ?? "",
        available: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step, appointment]);

  useEffect(() => {
    if (!date || step !== 3) return;
    let cancelledRequest = false;
    setSlotsLoading(true);
    setSlotsError("");
    api
      .getAvailability(doctorId, date)
      .then((result) => {
        if (!cancelledRequest) setSlots(result.filter((slot) => slot.available));
      })
      .catch((error) => {
        if (!cancelledRequest) {
          setSlotsError(
            isApiError(error) ? error.message : "We could not load times for that day.",
          );
        }
      })
      .finally(() => {
        if (!cancelledRequest) setSlotsLoading(false);
      });
    return () => {
      cancelledRequest = true;
    };
  }, [date, doctorId, step, slotReload]);

  const selectedDoctor = doctors.find((doctor) => doctor.slug === doctorId);

  const chooseDoctor = (nextDoctorId: string) => {
    setDoctorId(nextDoctorId);
    setSelectedSlot(null);
  };

  const goToStep = (next: number) => {
    setStep(next);
    if (next <= 5) {
      setDraft({
        reason: reason || undefined,
        patientStatus,
        doctorId,
        date: date || undefined,
        time: selectedSlot?.time,
        timeLabel: selectedSlot?.label,
        doctorName: selectedDoctor?.name ?? "First available clinician",
      });
    }
  };

  const confirmBooking = async () => {
    if (!details || !selectedSlot) return;
    setBookingState("loading");
    setBookingError("");
    try {
      const result = await api.createAppointment({
        reason,
        patientStatus,
        doctorId,
        date: selectedSlot.date,
        time: selectedSlot.time,
        firstName: details.firstName,
        lastName: details.lastName,
        dob: details.dob,
        phone: details.phone,
        email: details.email,
        insuranceCarrier: details.insuranceCarrier || undefined,
        memberId: details.memberId || undefined,
        notes: details.notes || undefined,
      });
      setAppointment(result);
      setBookingState("idle");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setBookingError(
        isApiError(error)
          ? error.message
          : "We could not hold that time. Please try another slot.",
      );
      setBookingState("error");
    }
  };

  const onDetailsSubmit = (values: PatientDetailsValues) => {
    setDetails(values);
    goToStep(5);
  };

  const onCancel = async (values: CancelFormValues) => {
    setCancelMessage("");
    try {
      await api.cancelAppointment(values.reference);
      setCancelled(true);
      setCancelOpen(false);
    } catch (error) {
      setCancelMessage(
        isApiError(error) ? error.message : "We could not cancel that reference.",
      );
    }
  };

  const addToCalendar = () => {
    if (!appointment) return;
    const start = new Date(`${appointment.date}T${appointment.time}:00`);
    const content = buildIcsFile({
      uid: `${appointment.reference}@northfieldfamilymed.example`,
      title: `Northfield Family Medicine — ${appointment.reason}`,
      description: `Appointment with ${appointment.doctorName}. Reference ${appointment.reference}. Call ${clinic.phone} to reschedule.`,
      location: fullAddress(),
      start,
      durationMinutes: appointment.durationMinutes,
    });
    downloadIcs(`northfield-${appointment.reference}.ics`, content);
  };

  const startAgain = () => {
    resetDraft();
    setAppointment(null);
    setDetails(null);
    setSelectedSlot(null);
    setReason("");
    setPatientStatus("new");
    setDoctorId("any");
    setStep(1);
    setCancelled(false);
  };

  /* ----------------------------- Confirmation ----------------------------- */

  if (appointment) {
    return (
      <div className="shell py-12 md:py-16">
        <div className="mx-auto max-w-2xl">
          <FormSuccess
            title={cancelled ? "Appointment cancelled" : "You're booked"}
            message={
              cancelled
                ? "That time has been released. You can book another visit whenever you're ready."
                : "A confirmation is on its way to your email. Add it to your calendar below."
            }
          />

          <div className="mt-6 border border-ink/12 bg-paper">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-mute">
                  Reference
                </p>
                <p className="readout mt-1 text-xl font-medium tracking-[0.04em] text-ink">
                  {appointment.reference}
                </p>
              </div>
              <span
                className={cn(
                  "rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em]",
                  cancelled
                    ? "border-ink/20 text-ink-mute"
                    : "border-open/30 bg-open/[0.08] text-open",
                )}
              >
                {cancelled ? "Cancelled" : "Confirmed"}
              </span>
            </div>

            <dl className="divide-y divide-ink/10 px-5">
              {[
                {
                  icon: CalendarPlus,
                  label: "Date",
                  value: formatDateLong(appointment.date),
                },
                {
                  icon: Clock,
                  label: "Time",
                  value: `${minutesToLabel(
                    Number(appointment.time.split(":")[0]) * 60 +
                      Number(appointment.time.split(":")[1]),
                  )} · ${appointment.durationMinutes} minutes`,
                },
                { icon: Stethoscope, label: "Clinician", value: appointment.doctorName },
                { icon: MapPin, label: "Location", value: appointment.location },
              ].map((row) => (
                <div key={row.label} className="flex items-start gap-3 py-4">
                  <row.icon
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.13em] text-ink-mute">
                      {row.label}
                    </dt>
                    <dd className="mt-0.5 text-[14px] text-ink">{row.value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="border-t border-ink/10 px-5 py-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.13em] text-ink-mute">
                What to bring
              </p>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {whatToBring.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-[13px] text-ink-soft"
                  >
                    <Check
                      className="mt-0.5 h-3 w-3 shrink-0 text-open"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <MagneticButton onClick={addToCalendar} size="md" disabled={cancelled}>
              Add to calendar
            </MagneticButton>
            <Button href="/patient-portal" variant="secondary" size="md">
              Patient portal
            </Button>
            <Button
              variant="quiet"
              size="md"
              onClick={() => setCancelOpen(true)}
              disabled={cancelled}
            >
              Cancel appointment
            </Button>
          </div>

          <p className="mt-5 font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
            Need to change it? Call {clinic.phone}. Please give 24 hours&apos; notice.
          </p>

          <Dialog
            open={cancelOpen}
            onClose={() => setCancelOpen(false)}
            title="Cancel this appointment"
            description="Enter the reference from your confirmation. This cannot be undone from the website."
          >
            <form
              onSubmit={handleCancelSubmit(onCancel)}
              noValidate
              className="space-y-4"
            >
              <Input
                label="Reference number"
                defaultValue={appointment.reference}
                error={cancelErrors.reference?.message}
                required
                {...registerCancel("reference")}
              />
              {cancelMessage ? <FormError message={cancelMessage} /> : null}
              <div className="flex flex-wrap gap-2">
                <MagneticButton type="submit" size="sm" variant="secondary">
                  Confirm cancellation
                </MagneticButton>
                <Button variant="quiet" size="sm" onClick={() => setCancelOpen(false)}>
                  Keep appointment
                </Button>
              </div>
            </form>
          </Dialog>

          <div className="mt-8">
            <button
              type="button"
              onClick={startAgain}
              className="link-draw font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink"
            >
              Book another visit
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* -------------------------------- The flow ------------------------------ */

  return (
    <div className="shell py-10 md:py-14">
      <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-16">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow mb-4">Booking</p>
          <ol className="space-y-1" aria-label="Booking progress">
            {STEPS.map((item) => {
              const isCurrent = step === item.id;
              const isComplete = step > item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => isComplete && goToStep(item.id)}
                    disabled={!isComplete}
                    aria-current={isCurrent ? "step" : undefined}
                    className={cn(
                      "flex w-full items-start gap-3 border-l-2 py-2 pl-3 text-left transition-colors",
                      isCurrent
                        ? "border-accent"
                        : isComplete
                          ? "border-pine/40 hover:border-pine"
                          : "border-ink/10",
                    )}
                  >
                    <span
                      className={cn(
                        "readout mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[9px]",
                        isCurrent
                          ? "border-accent bg-accent text-bone"
                          : isComplete
                            ? "border-pine bg-pine text-bone"
                            : "border-ink/20 text-ink-mute",
                      )}
                    >
                      {isComplete ? (
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                      ) : (
                        item.id
                      )}
                    </span>
                    <span>
                      <span
                        className={cn(
                          "block text-[13px] font-medium",
                          isCurrent ? "text-ink" : "text-ink-soft",
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="block text-[11px] leading-snug text-ink-mute">
                        {item.detail}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-7 hidden border-t border-ink/10 pt-4 lg:block">
            <p className="flex items-start gap-2 text-[11.5px] leading-snug text-ink-mute">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Nothing is charged online. You will verify insurance at check-in, and we
              tell you about any cost share before care.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="border border-ink/12 bg-paper p-5 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-ink/10 pb-4">
              <p className="readout font-mono text-[10px] uppercase tracking-[0.14em] text-ink-mute">
                Step {step} of 5
              </p>
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-mute">
                {step === 5 ? "Review before holding" : "No payment now"}
              </p>
            </div>

            {step === 1 ? (
              <div>
                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-display-m font-semibold text-ink outline-none"
                >
                  What brings you in?
                </h2>
                <p className="mt-2 max-w-prose text-[14px] text-ink-soft">
                  Choose the closest reason. You can add detail later — this helps us book
                  the right amount of time.
                </p>

                {selectedSlot ? (
                  <div className="mt-5 flex items-start gap-3 border border-open/25 bg-open/[0.05] p-3.5">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-open"
                      aria-hidden="true"
                    />
                    <p className="text-[12.5px] leading-relaxed text-ink-soft">
                      Holding{" "}
                      <strong className="font-medium text-ink">
                        {formatDateLong(selectedSlot.date)} at{" "}
                        {selectedSlot.label ||
                          minutesToLabel(
                            Number(selectedSlot.time.split(":")[0]) * 60 +
                              Number(selectedSlot.time.split(":")[1]),
                          )}
                      </strong>
                      . Continue through the steps to keep this time.
                    </p>
                  </div>
                ) : null}

                <fieldset className="mt-6">
                  <legend className="field-label">Reason for visit</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {bookingReasons.map((option) => (
                      <label
                        key={option}
                        className={cn(
                          "flex min-h-[52px] cursor-pointer items-center gap-3 border px-3.5 py-3 text-[13.5px] transition-colors",
                          reason === option
                            ? "border-pine bg-pine/[0.04] text-ink"
                            : "border-ink/15 text-ink-soft hover:border-ink/35",
                        )}
                      >
                        <input
                          type="radio"
                          name="reason"
                          value={option}
                          checked={reason === option}
                          onChange={() => setReason(option)}
                          className="h-4 w-4 accent-[#1D3A33]"
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="mt-6">
                  <legend className="field-label">Have you been seen here before?</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {[
                      {
                        value: "new" as const,
                        label: "I'm a new patient",
                        note: "First visit is 40 minutes",
                      },
                      {
                        value: "returning" as const,
                        label: "I'm a returning patient",
                        note: "Follow-up is 20 minutes",
                      },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={cn(
                          "flex cursor-pointer flex-col gap-0.5 border px-3.5 py-3 transition-colors",
                          patientStatus === option.value
                            ? "border-pine bg-pine/[0.04]"
                            : "border-ink/15 hover:border-ink/35",
                        )}
                      >
                        <span className="flex items-center gap-2.5 text-[13.5px] text-ink">
                          <input
                            type="radio"
                            name="patientStatus"
                            checked={patientStatus === option.value}
                            onChange={() => setPatientStatus(option.value)}
                            className="h-4 w-4 accent-[#1D3A33]"
                          />
                          {option.label}
                        </span>
                        <span className="pl-6 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                          {option.note}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {!reason ? (
                  <p className="field-error mt-4" role="alert">
                    Choose a reason to continue.
                  </p>
                ) : null}

                <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-5">
                  <span />
                  <MagneticButton
                    onClick={() => reason && goToStep(2)}
                    disabled={!reason}
                  >
                    Continue
                  </MagneticButton>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div>
                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-display-m font-semibold text-ink outline-none"
                >
                  Who would you like to see?
                </h2>
                <p className="mt-2 max-w-prose text-[14px] text-ink-soft">
                  First available is usually fastest. You can also choose a specific
                  clinician — the same one will stay on your chart.
                </p>

                <div className="mt-6 space-y-2">
                  <label
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-4 border p-4 transition-colors",
                      doctorId === "any"
                        ? "border-pine bg-pine/[0.04]"
                        : "border-ink/15 hover:border-ink/35",
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="doctor"
                        checked={doctorId === "any"}
                        onChange={() => chooseDoctor("any")}
                        className="h-4 w-4 accent-[#1D3A33]"
                      />
                      <span>
                        <span className="block text-[14px] font-medium text-ink">
                          First available clinician
                        </span>
                        <span className="block text-[12px] text-ink-mute">
                          Fastest opening across the team
                        </span>
                      </span>
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-open">
                      Recommended
                    </span>
                  </label>

                  {doctors.map((doctor) => {
                    const unavailable =
                      patientStatus === "new" && !doctor.acceptingNewPatients;
                    return (
                      <label
                        key={doctor.slug}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-4 border p-4 transition-colors",
                          doctorId === doctor.slug
                            ? "border-pine bg-pine/[0.04]"
                            : "border-ink/15 hover:border-ink/35",
                          unavailable &&
                            "cursor-not-allowed opacity-55 hover:border-ink/15",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="doctor"
                            checked={doctorId === doctor.slug}
                            onChange={() => chooseDoctor(doctor.slug)}
                            disabled={unavailable}
                            className="h-4 w-4 accent-[#1D3A33]"
                          />
                          <span>
                            <span className="block text-[14px] font-medium text-ink">
                              {doctor.name}
                            </span>
                            <span className="block text-[12px] text-ink-mute">
                              {doctor.title} · {doctor.languages.join(" / ")}
                            </span>
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block font-mono text-[9px] uppercase tracking-[0.08em] text-ink-soft">
                            Next: {doctor.nextAvailable}
                          </span>
                          {unavailable ? (
                            <span className="mt-1 block font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                              Waitlist for new patients
                            </span>
                          ) : null}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-5">
                  <Button variant="quiet" size="sm" onClick={() => goToStep(1)}>
                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Back
                  </Button>
                  <MagneticButton onClick={() => goToStep(3)}>Continue</MagneticButton>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div>
                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-display-m font-semibold text-ink outline-none"
                >
                  Choose a time.
                </h2>
                <p className="mt-2 max-w-prose text-[14px] text-ink-soft">
                  These are live openings for{" "}
                  {selectedDoctor?.name ?? "the first available clinician"}. Slots are
                  held for ten minutes once you reach review.
                </p>

                <div className="mt-6">
                  <p className="field-label">Day</p>
                  <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                    {days.map((day) => (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => {
                          setDate(day.iso);
                          setSelectedSlot(null);
                        }}
                        aria-pressed={date === day.iso}
                        className={cn(
                          "flex h-[70px] w-[76px] shrink-0 flex-col items-center justify-center border transition-colors",
                          date === day.iso
                            ? "border-pine bg-pine text-bone"
                            : "border-ink/15 hover:border-ink/40",
                        )}
                      >
                        <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] opacity-70">
                          {day.weekday}
                        </span>
                        <span className="readout text-lg leading-tight">{day.day}</span>
                        <span className="font-mono text-[8px] uppercase tracking-[0.1em] opacity-60">
                          {day.month}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="field-label mb-0">Open times</p>
                    {!slotsLoading && !slotsError ? (
                      <p
                        className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute"
                        aria-live="polite"
                      >
                        {slots.length} available
                      </p>
                    ) : null}
                  </div>

                  {slotsLoading ? (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {Array.from({ length: 12 }).map((_, index) => (
                        <div key={index} className="h-11 animate-pulse bg-panel" />
                      ))}
                    </div>
                  ) : slotsError ? (
                    <FormError
                      message={slotsError}
                      onRetry={() => setSlotReload((key) => key + 1)}
                    />
                  ) : slots.length === 0 ? (
                    <div className="border border-dashed border-ink/20 p-6 text-center text-[13px] text-ink-soft">
                      Nothing open that day. Try another day, or call{" "}
                      <a href="tel:+15125550142" className="underline underline-offset-2">
                        (512) 555-0142
                      </a>
                      .
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {slots.map((slot) => {
                        const isSelected = selectedSlot?.id === slot.id;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              setSelectedSlot(slot);
                              setDraft({
                                reason,
                                patientStatus,
                                doctorId,
                                doctorName:
                                  selectedDoctor?.name ?? "First available clinician",
                                date: slot.date,
                                time: slot.time,
                                timeLabel: slot.label,
                              });
                            }}
                            aria-pressed={isSelected}
                            className={cn(
                              "flex min-h-[44px] items-center justify-center gap-1.5 border font-mono text-[11px] tabular-nums transition-colors",
                              isSelected
                                ? "border-accent bg-accent text-bone"
                                : "border-ink/15 hover:border-accent hover:text-accent-text",
                            )}
                          >
                            {isSelected ? (
                              <Check className="h-3 w-3" aria-hidden="true" />
                            ) : null}
                            {slot.label.replace(" ", "")}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-5">
                  <Button variant="quiet" size="sm" onClick={() => goToStep(2)}>
                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Back
                  </Button>
                  <MagneticButton
                    onClick={() => selectedSlot && goToStep(4)}
                    disabled={!selectedSlot}
                  >
                    Continue
                  </MagneticButton>
                </div>
              </div>
            ) : null}

            {step === 4 ? (
              <form onSubmit={handleSubmit(onDetailsSubmit)} noValidate>
                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-display-m font-semibold text-ink outline-none"
                >
                  Your details.
                </h2>
                <p className="mt-2 max-w-prose text-[14px] text-ink-soft">
                  We only ask for what the front desk needs. Insurance is optional — you
                  can bring your card to the visit.
                </p>

                <div className="mt-6 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                      label="First name"
                      autoComplete="given-name"
                      error={errors.firstName?.message}
                      required
                      {...register("firstName")}
                    />
                    <Input
                      label="Last name"
                      autoComplete="family-name"
                      error={errors.lastName?.message}
                      required
                      {...register("lastName")}
                    />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                      label="Date of birth"
                      type="date"
                      autoComplete="bday"
                      error={errors.dob?.message}
                      required
                      {...register("dob")}
                    />
                    <Input
                      label="Phone"
                      type="tel"
                      autoComplete="tel"
                      error={errors.phone?.message}
                      required
                      {...register("phone")}
                    />
                  </div>
                  <Input
                    label="Email"
                    type="email"
                    autoComplete="email"
                    error={errors.email?.message}
                    hint="Your confirmation and calendar file go here."
                    required
                    {...register("email")}
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Select
                      label="Insurance carrier (optional)"
                      error={errors.insuranceCarrier?.message}
                      {...register("insuranceCarrier")}
                    >
                      <option value="">I&apos;ll bring my card</option>
                      <option value="Aetna">Aetna</option>
                      <option value="Blue Cross Blue Shield of Texas">
                        Blue Cross Blue Shield of Texas
                      </option>
                      <option value="Cigna">Cigna</option>
                      <option value="UnitedHealthcare">UnitedHealthcare</option>
                      <option value="Humana">Humana</option>
                      <option value="Medicare">Medicare</option>
                      <option value="Oscar">Oscar</option>
                      <option value="Ambetter">Ambetter</option>
                      <option value="Tricare">Tricare</option>
                      <option value="Self-pay">Self-pay</option>
                      <option value="Other">Other</option>
                    </Select>
                    <Input
                      label="Member ID (optional)"
                      error={errors.memberId?.message}
                      hint="Held in memory only — never stored in your browser."
                      {...register("memberId")}
                    />
                  </div>
                  <Textarea
                    label="Anything we should know? (optional)"
                    rows={3}
                    error={errors.notes?.message}
                    {...register("notes")}
                  />
                  <Checkbox
                    label="I understand this is a request to hold a time, not medical advice, and that I should call 911 for an emergency."
                    error={errors.consent?.message}
                    {...register("consent")}
                  />
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-5">
                  <Button variant="quiet" size="sm" onClick={() => goToStep(3)}>
                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Back
                  </Button>
                  <MagneticButton type="submit">Review</MagneticButton>
                </div>
              </form>
            ) : null}

            {step === 5 && details && selectedSlot ? (
              <div>
                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-display-m font-semibold text-ink outline-none"
                >
                  Review and hold.
                </h2>
                <p className="mt-2 max-w-prose text-[14px] text-ink-soft">
                  Check the details below. Confirming holds the time in the schedule and
                  sends a reference by email.
                </p>

                <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
                  {[
                    {
                      label: "Visit",
                      value: `${reason} · ${patientStatus === "new" ? "New patient" : "Returning patient"}`,
                    },
                    {
                      label: "Clinician",
                      value: selectedDoctor?.name ?? "First available clinician",
                    },
                    { label: "Date", value: formatDateLong(selectedSlot.date) },
                    {
                      label: "Time",
                      value: `${selectedSlot.label} · ${patientStatus === "new" ? 40 : 20} minutes`,
                    },
                    {
                      label: "Patient",
                      value: `${details.firstName} ${details.lastName}`,
                    },
                    {
                      label: "Date of birth",
                      value: new Date(`${details.dob}T12:00:00`).toLocaleDateString(
                        "en-US",
                        { month: "long", day: "numeric", year: "numeric" },
                      ),
                    },
                    { label: "Contact", value: `${details.phone} · ${details.email}` },
                    {
                      label: "Insurance",
                      value: details.insuranceCarrier
                        ? `${details.insuranceCarrier}${details.memberId ? ` · ${details.memberId}` : ""}`
                        : "Bringing card to visit",
                    },
                    { label: "Location", value: fullAddress() },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="grid gap-1 py-3 sm:grid-cols-[160px_1fr]"
                    >
                      <dt className="font-mono text-[9px] uppercase tracking-[0.13em] text-ink-mute">
                        {row.label}
                      </dt>
                      <dd className="text-[13.5px] text-ink">{row.value}</dd>
                    </div>
                  ))}
                </dl>

                {bookingState === "error" ? (
                  <div className="mt-4">
                    <FormError message={bookingError} onRetry={confirmBooking} />
                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.11em] text-ink underline underline-offset-4"
                    >
                      Choose a different time
                    </button>
                  </div>
                ) : null}

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button variant="quiet" size="sm" onClick={() => goToStep(4)}>
                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Edit
                    details
                  </Button>
                  <MagneticButton
                    onClick={confirmBooking}
                    loading={bookingState === "loading"}
                    size="lg"
                  >
                    {bookingState === "loading" ? "Holding" : "Confirm and hold"}
                  </MagneticButton>
                </div>
                <p className="mt-3 text-[11.5px] leading-snug text-ink-mute">
                  By confirming you agree to our{" "}
                  <a href="/terms" className="underline underline-offset-2">
                    terms
                  </a>{" "}
                  and{" "}
                  <a href="/privacy" className="underline underline-offset-2">
                    privacy policy
                  </a>
                  .
                </p>
              </div>
            ) : null}
          </div>

          {step === 3 && selectedSlot ? (
            <p
              className="mt-3 font-mono text-[9px] uppercase tracking-[0.11em] text-ink-mute"
              aria-live="polite"
            >
              Selected: {formatDateLong(selectedSlot.date)} at {selectedSlot.label}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
