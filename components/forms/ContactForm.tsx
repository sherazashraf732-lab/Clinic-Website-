"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, isApiError } from "@/lib/api";
import { contactSchema, contactTopics, type ContactFormValues } from "@/lib/schemas";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Button } from "@/components/ui/Button";
import { FormError, FormSuccess } from "./FormFeedback";

export function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: "General question" },
  });

  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [lastValues, setLastValues] = useState<ContactFormValues | null>(null);

  const submit = async (values: ContactFormValues) => {
    setState("loading");
    setMessage("");
    setLastValues(values);
    try {
      const result = await api.submitContact({
        name: values.name,
        email: values.email,
        phone: values.phone || undefined,
        topic: values.topic,
        message: values.message,
      });
      setMessage(result.message);
      setState("success");
      reset({ topic: "General question" });
    } catch (error) {
      setMessage(
        isApiError(error)
          ? error.message
          : "We could not send your message. Please try again, or call the front desk.",
      );
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <FormSuccess title="Message received" message={message}>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setState("idle");
            setMessage("");
          }}
        >
          Send another message
        </Button>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Your name"
          autoComplete="name"
          error={errors.name?.message}
          required
          {...register("name")}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          required
          {...register("email")}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Phone (optional)"
          type="tel"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Select
          label="Topic"
          error={errors.topic?.message}
          required
          {...register("topic")}
        >
          {contactTopics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </Select>
      </div>

      <Textarea
        label="Message"
        error={errors.message?.message}
        hint="Please do not include sensitive medical details — this form is not encrypted end-to-end."
        required
        {...register("message")}
      />

      {state === "error" ? (
        <FormError message={message} onRetry={() => lastValues && submit(lastValues)} />
      ) : null}

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <MagneticButton type="submit" loading={state === "loading"}>
          {state === "loading" ? "Sending" : "Send message"}
        </MagneticButton>
        <p className="max-w-xs text-[11.5px] leading-snug text-ink-mute">
          Replies within one business day. For urgent medical concerns, call{" "}
          <a href="tel:+15125550142" className="underline underline-offset-2">
            (512) 555-0142
          </a>
          .
        </p>
      </div>
    </form>
  );
}
