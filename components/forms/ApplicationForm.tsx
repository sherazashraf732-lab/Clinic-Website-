"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, isApiError } from "@/lib/api";
import { applicationSchema, type ApplicationFormValues } from "@/lib/schemas";
import { openings } from "@/lib/data/careers";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Button } from "@/components/ui/Button";
import { FormError, FormSuccess } from "./FormFeedback";

export function ApplicationForm({ defaultRoleId }: { defaultRoleId?: string }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { roleId: defaultRoleId ?? openings[0]?.id ?? "" },
  });
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [lastValues, setLastValues] = useState<ApplicationFormValues | null>(null);

  const submit = async (values: ApplicationFormValues) => {
    setState("loading");
    setLastValues(values);
    try {
      const result = await api.submitApplication({
        roleId: values.roleId,
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone,
        experience: values.experience,
        message: values.message,
      });
      setMessage(result.message);
      setState("success");
      reset({ roleId: values.roleId });
    } catch (error) {
      setMessage(
        isApiError(error)
          ? error.message
          : "The application did not send. Please try again or email us directly.",
      );
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <FormSuccess title="Application received" message={message}>
        <Button variant="secondary" size="sm" onClick={() => setState("idle")}>
          Submit another application
        </Button>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <Select
        label="Role"
        error={errors.roleId?.message}
        required
        {...register("roleId")}
      >
        {openings.map((opening) => (
          <option key={opening.id} value={opening.id}>
            {opening.title} — {opening.type}
          </option>
        ))}
      </Select>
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
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          required
          {...register("email")}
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
        label="Years of relevant experience"
        placeholder="e.g. 4 years in ambulatory care"
        error={errors.experience?.message}
        required
        {...register("experience")}
      />
      <Textarea
        label="Why this role?"
        rows={5}
        error={errors.message?.message}
        required
        {...register("message")}
      />
      {state === "error" ? (
        <FormError message={message} onRetry={() => lastValues && submit(lastValues)} />
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <MagneticButton type="submit" loading={state === "loading"}>
          {state === "loading" ? "Sending" : "Submit application"}
        </MagneticButton>
        <p className="max-w-xs text-[11.5px] leading-snug text-ink-mute">
          This demo does not accept file uploads. In production this form connects to the
          practice&apos;s HR system.
        </p>
      </div>
    </form>
  );
}
