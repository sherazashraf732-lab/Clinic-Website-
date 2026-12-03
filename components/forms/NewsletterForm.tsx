"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, isApiError } from "@/lib/api";
import { newsletterSchema, type NewsletterFormValues } from "@/lib/schemas";
import { Input } from "@/components/ui/Field";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { FormError, FormSuccess } from "./FormFeedback";

export function NewsletterForm({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewsletterFormValues>({ resolver: zodResolver(newsletterSchema) });
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [lastEmail, setLastEmail] = useState("");

  const submit = async (values: NewsletterFormValues) => {
    setState("loading");
    setMessage("");
    setLastEmail(values.email);
    try {
      const result = await api.subscribeNewsletter(values.email);
      setMessage(result.message);
      setState("success");
      reset();
    } catch (error) {
      setMessage(
        isApiError(error)
          ? error.message
          : "Something went wrong on our end. Please try again in a moment.",
      );
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <FormSuccess title="You're on the list" message={message}>
        <button
          type="button"
          className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-soft underline underline-offset-4 hover:text-accent-text"
          onClick={() => setState("idle")}
        >
          Add another email
        </button>
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-3">
      <div className={tone === "dark" ? "[&_.field-label]:text-sage-light" : ""}>
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>
      {state === "error" ? (
        <FormError message={message} onRetry={() => submit({ email: lastEmail })} />
      ) : null}
      <MagneticButton
        type="submit"
        size="sm"
        variant={tone === "dark" ? "light" : "primary"}
        loading={state === "loading"}
        fullWidth
      >
        {state === "loading" ? "Joining" : "Join the list"}
      </MagneticButton>
      <p
        className={`text-[11.5px] leading-snug ${tone === "dark" ? "text-bone/45" : "text-ink-mute"}`}
      >
        Seasonal notes from our clinicians. No marketing lists, unsubscribe in one click.
      </p>
    </form>
  );
}
