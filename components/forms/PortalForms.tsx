"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, isApiError } from "@/lib/api";
import {
  recordsSchema,
  refillSchema,
  type RecordsFormValues,
  type RefillFormValues,
} from "@/lib/schemas";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Button } from "@/components/ui/Button";
import { FormError, FormSuccess } from "./FormFeedback";

const privacyNote =
  "Date of birth is held in memory for this request only. It is never written to browser storage. A production backend must use HIPAA-compliant encrypted storage.";

export function RefillForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RefillFormValues>({ resolver: zodResolver(refillSchema) });
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [lastValues, setLastValues] = useState<RefillFormValues | null>(null);

  const submit = async (values: RefillFormValues) => {
    setState("loading");
    setLastValues(values);
    try {
      const result = await api.submitRefillRequest({
        firstName: values.firstName,
        lastName: values.lastName,
        dob: values.dob,
        phone: values.phone,
        medication: values.medication,
        pharmacy: values.pharmacy,
        notes: values.notes || undefined,
      });
      setMessage(result.message);
      setState("success");
      reset();
    } catch (error) {
      setMessage(
        isApiError(error)
          ? error.message
          : "The request did not send. Please try again or call.",
      );
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <FormSuccess title="Refill request sent" message={message}>
        <Button variant="secondary" size="sm" onClick={() => setState("idle")}>
          Request another refill
        </Button>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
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
        label="Medication and dose"
        placeholder="e.g. Lisinopril 10 mg"
        error={errors.medication?.message}
        required
        {...register("medication")}
      />
      <Input
        label="Pharmacy name and location"
        placeholder="e.g. H-E-B Pharmacy, 45th & Burnet"
        error={errors.pharmacy?.message}
        required
        {...register("pharmacy")}
      />
      <Textarea
        label="Anything we should know? (optional)"
        rows={3}
        error={errors.notes?.message}
        hint={privacyNote}
        {...register("notes")}
      />
      {state === "error" ? (
        <FormError message={message} onRetry={() => lastValues && submit(lastValues)} />
      ) : null}
      <MagneticButton type="submit" loading={state === "loading"}>
        {state === "loading" ? "Sending" : "Send refill request"}
      </MagneticButton>
    </form>
  );
}

export function RecordsForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RecordsFormValues>({
    resolver: zodResolver(recordsSchema),
    defaultValues: { deliveryMethod: "portal" },
  });
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [lastValues, setLastValues] = useState<RecordsFormValues | null>(null);

  const submit = async (values: RecordsFormValues) => {
    setState("loading");
    setLastValues(values);
    try {
      const result = await api.submitRecordsRequest({
        firstName: values.firstName,
        lastName: values.lastName,
        dob: values.dob,
        email: values.email,
        phone: values.phone,
        recordsFor: values.recordsFor,
        dateRange: values.dateRange,
        deliveryMethod: values.deliveryMethod,
        notes: values.notes || undefined,
      });
      setMessage(result.message);
      setState("success");
      reset({ deliveryMethod: "portal" });
    } catch (error) {
      setMessage(
        isApiError(error)
          ? error.message
          : "The request did not send. Please try again or call.",
      );
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <FormSuccess title="Records request received" message={message}>
        <Button variant="secondary" size="sm" onClick={() => setState("idle")}>
          Request more records
        </Button>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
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
        required
        {...register("email")}
      />
      <Input
        label="Which records do you need?"
        placeholder="e.g. Visit notes and labs from 2025"
        error={errors.recordsFor?.message}
        required
        {...register("recordsFor")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Date range"
          placeholder="e.g. Jan 2024 – present"
          error={errors.dateRange?.message}
          required
          {...register("dateRange")}
        />
        <Select
          label="Delivery method"
          error={errors.deliveryMethod?.message}
          required
          {...register("deliveryMethod")}
        >
          <option value="portal">Patient portal</option>
          <option value="email">Encrypted email</option>
          <option value="mail">Postal mail</option>
          <option value="pickup">Pick up in person</option>
        </Select>
      </div>
      <Textarea
        label="Notes (optional)"
        rows={3}
        error={errors.notes?.message}
        hint={privacyNote}
        {...register("notes")}
      />
      {state === "error" ? (
        <FormError message={message} onRetry={() => lastValues && submit(lastValues)} />
      ) : null}
      <MagneticButton type="submit" loading={state === "loading"}>
        {state === "loading" ? "Sending" : "Request records"}
      </MagneticButton>
    </form>
  );
}
