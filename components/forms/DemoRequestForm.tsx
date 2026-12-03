"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, isApiError } from "@/lib/api";
import { demoRequestSchema, demoRoles, type DemoRequestValues } from "@/lib/schemas";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError, FormSuccess } from "./FormFeedback";

export function DemoRequestForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DemoRequestValues>({
    resolver: zodResolver(demoRequestSchema),
    defaultValues: { role: "Owner" },
  });
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [lastValues, setLastValues] = useState<DemoRequestValues | null>(null);

  const submit = async (values: DemoRequestValues) => {
    setState("loading");
    setMessage("");
    setLastValues(values);
    try {
      const result = await api.requestDemo({
        name: values.name,
        email: values.email,
        practice: values.practice,
        role: values.role,
        weeklyVisits: values.weeklyVisits || undefined,
        message: values.message || undefined,
      });
      setMessage(result.message);
      setState("success");
      reset({ role: "Owner" });
    } catch (error) {
      setMessage(
        isApiError(error)
          ? error.message
          : "We could not send the request. Please try again, or email care@northfieldfamilymed.example.",
      );
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <FormSuccess title="Demo requested" message={message}>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setState("idle");
            setMessage("");
          }}
        >
          Send another request
        </Button>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Your name" autoComplete="name" error={errors.name?.message} required {...register("name")} />
        <Input
          label="Work email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          required
          {...register("email")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Clinic or practice"
          autoComplete="organization"
          error={errors.practice?.message}
          required
          {...register("practice")}
        />
        <Select label="Your role" error={errors.role?.message} required {...register("role")}>
          {demoRoles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </Select>
      </div>
      <Input
        label="Visits per week (optional)"
        inputMode="numeric"
        error={errors.weeklyVisits?.message}
        {...register("weeklyVisits")}
      />
      <Textarea
        label="What would you like to see? (optional)"
        error={errors.message?.message}
        hint="Please do not include patient information — this form is for sales enquiries only."
        {...register("message")}
      />

      {state === "error" ? (
        <FormError
          message={message}
          onRetry={() => lastValues && submit(lastValues)}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={state === "loading"} size="md">
          Book the demo
        </Button>
        <span className="text-[11px] leading-snug text-ink-mute">
          Seven minutes, fake patients, no vendor account required.
        </span>
      </div>
    </form>
  );
}
