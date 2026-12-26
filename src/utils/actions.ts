"use server";

import { headers } from "next/headers";
import { subscribeMember } from "@/utils/ghost";

const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const EXPECTED_ACTION = "subscribe";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SubscribeState {
  success: boolean;
  message: string;
}

interface TurnstileVerifyResponse {
  success: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
}

export async function subscribe(
  _prevState: SubscribeState,
  formData: FormData,
): Promise<SubscribeState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const token = formData.get("cf-turnstile-response");

  if (!email) {
    return { success: false, message: "Email is required" };
  }

  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { success: false, message: "Please enter a valid email address." };
  }

  const secret = process.env.TURNSTILE_SECRET;
  const expectedHostnames = new Set(
    (process.env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean),
  );

  if (
    !secret ||
    expectedHostnames.size === 0 ||
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048
  ) {
    return {
      success: false,
      message: "Verification failed. Please refresh and try again.",
    };
  }

  const headerList = await headers();
  const clientIp =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "";
  const country = headerList.get("x-vercel-ip-country") || "";
  const region = headerList.get("x-vercel-ip-country-region") || "";
  const city = headerList.get("x-vercel-ip-city") || "";
  const referer = headerList.get("referer") || "";
  const userAgent = headerList.get("user-agent") || "";

  let verifyResult: TurnstileVerifyResponse;
  try {
    const verifyParams = new URLSearchParams({
      secret,
      response: token,
    });
    if (clientIp) {
      verifyParams.set("remoteip", clientIp);
    }

    const verifyRes = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: AbortSignal.timeout(10_000),
      body: verifyParams,
    });
    if (!verifyRes.ok) {
      throw new Error(`siteverify ${verifyRes.status}`);
    }
    verifyResult = (await verifyRes.json()) as TurnstileVerifyResponse;
  } catch {
    return {
      success: false,
      message: "Verification failed. Please try again.",
    };
  }

  if (
    !verifyResult.success ||
    verifyResult.action !== EXPECTED_ACTION ||
    !verifyResult.hostname ||
    !expectedHostnames.has(verifyResult.hostname)
  ) {
    console.warn("[subscribe] turnstile rejected", {
      ip: clientIp || "unknown",
      country: country || "unknown",
      hostname: verifyResult.hostname || "unknown",
      errors: verifyResult["error-codes"] ?? [],
    });
    return {
      success: false,
      message: "Verification failed. Please try again.",
    };
  }

  const geo = [country, region, city].filter(Boolean).join("/") || "unknown";
  const noteParts = [
    `ip=${clientIp || "unknown"}`,
    `geo=${geo}`,
    referer ? `ref=${referer}` : null,
    userAgent ? `ua=${userAgent.slice(0, 200)}` : null,
  ].filter(Boolean);
  const note = noteParts.join(" | ");

  console.log("[subscribe]", {
    email,
    ip: clientIp || "unknown",
    geo,
    referer: referer || "unknown",
    userAgent: userAgent.slice(0, 200),
  });

  try {
    const res = await subscribeMember(email, email.split("@")[0], note);

    if (res && !res.errors) {
      return { success: true, message: "Successfully subscribed!" };
    }
    return {
      success: false,
      message: "Failed to subscribe. Please try again.",
    };
  } catch {
    return { success: false, message: "An unexpected error occurred." };
  }
}
