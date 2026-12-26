"use client";

import { motion } from "framer-motion";
import { Send } from "lucide-react";
import Script from "next/script";
import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { subscribe } from "@/utils/actions";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          action?: string;
          theme?: "light" | "dark" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        },
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

const initialState = {
  success: false,
  message: "",
};

function SubmitButton({
  disabled,
  pending,
}: {
  disabled: boolean;
  pending: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-background transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_rgba(79,255,176,0.4)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
    >
      <span className="mr-2">{pending ? "Subscribing..." : "Subscribe"}</span>
      <Send className="h-4 w-4" />
    </button>
  );
}

export default function Subscribe() {
  const [state, formAction, isPending] = useActionState(
    subscribe,
    initialState,
  );
  const [turnstileToken, setTurnstileToken] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  const renderWidget = useCallback(() => {
    if (
      !containerRef.current ||
      !window.turnstile ||
      widgetIdRef.current ||
      !TURNSTILE_SITE_KEY
    ) {
      return;
    }
    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      action: "subscribe",
      theme: "dark",
      callback: (token) => setTurnstileToken(token),
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken(""),
    });
  }, []);

  useEffect(() => {
    renderWidget();
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [renderWidget]);

  useEffect(() => {
    if (!isPending && state.message && !state.success && widgetIdRef.current) {
      setTurnstileToken("");
      window.turnstile?.reset(widgetIdRef.current);
    }
  }, [isPending, state]);

  return (
    <section className="relative w-full py-12 overflow-hidden">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={renderWidget}
      />
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-surface/30 p-8 md:p-12 backdrop-blur-md"
        >
          {/* Decorative background gradient */}
          <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />

          <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Stay in the loop
          </h2>
          <p className="mb-8 text-lg text-text-muted max-w-2xl mx-auto">
            Get the latest insights on web development, design systems, and tech
            trends delivered straight to your inbox.
          </p>

          {!state.success ? (
            <form
              action={formAction}
              className="flex flex-col items-center gap-4 max-w-md mx-auto"
            >
              <div className="flex w-full flex-col sm:flex-row gap-4">
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                  className="flex-1 rounded-full border border-white/10 bg-white/5 px-6 py-3 text-white placeholder-text-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary backdrop-blur-sm"
                />
                <SubmitButton disabled={!turnstileToken} pending={isPending} />
              </div>
              <input
                type="hidden"
                name="cf-turnstile-response"
                value={turnstileToken}
              />
              <div ref={containerRef} className="min-h-[65px]" />
            </form>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-xl border border-primary/20 bg-primary/10 p-4 text-primary"
            >
              🎉 {state.message}
            </motion.div>
          )}

          {state.message && !state.success && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-sm text-red-400"
            >
              {state.message}
            </motion.p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
