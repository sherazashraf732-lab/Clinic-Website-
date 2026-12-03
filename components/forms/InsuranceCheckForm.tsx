"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { api, isApiError } from "@/lib/api";
import type { InsuranceCheckResult } from "@/lib/api/types";
import { insuranceCheckSchema, type InsuranceCheckValues } from "@/lib/schemas";
import { Input } from "@/components/ui/Field";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { FormError } from "./FormFeedback";
import { cn, telHref } from "@/lib/utils";
import { clinic } from "@/lib/data/clinic";

export function InsuranceCheckForm({ compact = false }: { compact?: boolean }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InsuranceCheckValues>({ resolver: zodResolver(insuranceCheckSchema) });
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<InsuranceCheckResult | null>(null);
  const [lastValues, setLastValues] = useState<InsuranceCheckValues | null>(null);

  const submit = async (values: InsuranceCheckValues) => {
    setState("loading");
    setResult(null);
    setMessage("");
    setLastValues(values);
    try {
      const response = await api.checkInsurance(
        values.carrier,
        values.memberId || undefined,
      );
      setResult(response);
      setState("idle");
    } catch (error) {
      setMessage(
        isApiError(error)
          ? error.message
          : "We could not check that plan right now. Please try again.",
      );
      setState("error");
    }
  };

  return (
    <div className={cn(compact ? "" : "border border-ink/12 bg-paper p-6 md:p-8")}>
      <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr_auto] sm:items-end">
          <Input
            label="Insurance carrier"
            placeholder="e.g. Blue Cross Blue Shield"
            autoComplete="organization"
            error={errors.carrier?.message}
            {...register("carrier")}
          />
          <Input
            label="Member ID (optional)"
            placeholder="ABC123456"
            error={errors.memberId?.message}
            hint={
              compact ? undefined : "Kept in memory only — never stored in your browser."
            }
            {...register("memberId")}
          />
          <MagneticButton
            type="submit"
            loading={state === "loading"}
            size="md"
            className="mb-0.5"
            showArrow={false}
          >
            {state === "loading" ? "Checking" : "Check"}
          </MagneticButton>
        </div>
      </form>

      {state === "error" ? (
        <div className="mt-4">
          <FormError message={message} onRetry={() => lastValues && submit(lastValues)} />
        </div>
      ) : null}

      {result ? (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "mt-4 border p-4",
            result.accepted
              ? "border-open/25 bg-open/[0.06]"
              : "border-accent/35 bg-accent/[0.06]",
          )}
        >
          <div className="flex items-start gap-3">
            {result.accepted ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-open"
                aria-hidden="true"
              />
            ) : (
              <HelpCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
            )}
            <div>
              <p className="text-[13.5px] font-medium text-ink">
                {result.accepted ? "In network" : "Not found in our list"}
                {result.planName ? ` — ${result.planName}` : ""}
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                {result.notes}
              </p>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                Verify by phone:{" "}
                <a href={telHref(clinic.phone)} className="underline underline-offset-2">
                  {clinic.phone}
                </a>
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {!result && !compact ? (
        <p className="mt-3 flex items-start gap-2 font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
          <XCircle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
          Applies to primary care visits. Surgery, imaging and specialist referrals are
          billed separately.
        </p>
      ) : null}
    </div>
  );
}
