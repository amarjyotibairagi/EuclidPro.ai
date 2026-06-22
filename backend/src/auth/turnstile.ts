import { env } from "../config/env.js";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

type TurnstileSiteverifyResponse = {
  success: boolean;
  "error-codes"?: string[];
  challenge_ts?: string;
  hostname?: string;
  action?: string;
  cdata?: string;
};

export type TurnstileVerificationResult = {
  success: boolean;
  errorCodes: string[];
  hostname?: string;
  action?: string;
};

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<TurnstileVerificationResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const payload = new URLSearchParams({
      secret: env.turnstileSecretKey,
      response: token
    });

    if (remoteIp) {
      payload.set("remoteip", remoteIp);
    }

    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body: payload,
      signal: controller.signal
    });

    if (!response.ok) {
      return {
        success: false,
        errorCodes: [`siteverify_http_${response.status}`]
      };
    }

    const result = (await response.json()) as TurnstileSiteverifyResponse;

    return {
      success: result.success === true,
      errorCodes: result["error-codes"] || [],
      hostname: result.hostname,
      action: result.action
    };
  } catch (error: unknown) {
    const code = error instanceof Error && error.name === "AbortError"
      ? "siteverify_timeout"
      : "siteverify_unavailable";

    return {
      success: false,
      errorCodes: [code]
    };
  } finally {
    clearTimeout(timeout);
  }
}
