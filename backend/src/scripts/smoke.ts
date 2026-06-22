import { spawn } from "child_process";
import { fileURLToPath } from "url";
import path from "path";

const PORT = 4000;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const TURNSTILE_TEST_TOKEN = "XXXX.DUMMY.TOKEN.XXXX";

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTests(): Promise<boolean> {
  let allPassed = true;

  const testCases = [
    {
      name: "GET /health",
      url: `${BASE_URL}/health`,
      method: "GET",
      headers: {},
      expectedStatus: 200,
      validate: (data: any) => data.ok === true && data.data?.status === "OK",
    },
    {
      name: "GET /ready",
      url: `${BASE_URL}/ready`,
      method: "GET",
      headers: {},
      expectedStatus: 200,
      validate: (data: any) => data.ok === true && data.data?.status === "READY",
    },
    {
      name: "POST /auth/dev-login (tenant admin)",
      url: `${BASE_URL}/auth/dev-login`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        loginId: "tenant.admin",
        password: "admin123",
        turnstileToken: TURNSTILE_TEST_TOKEN
      }),
      expectedStatus: 200,
      validate: (data: any) => (
        data.ok === true &&
        data.data?.role === "TENANT_ADMIN" &&
        Array.isArray(data.data?.workspaces) &&
        data.data.workspaces.includes("admin_workspace")
      ),
    },
    {
      name: "POST /auth/dev-login (missing Turnstile should fail)",
      url: `${BASE_URL}/auth/dev-login`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ loginId: "tenant.admin", password: "admin123" }),
      expectedStatus: 403,
      validate: (data: any) => data.ok === false && data.error?.code === "TURNSTILE_REQUIRED",
    },
    {
      name: "POST /auth/dev-login (bad password should fail)",
      url: `${BASE_URL}/auth/dev-login`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        loginId: "tenant.admin",
        password: "wrong-password",
        turnstileToken: TURNSTILE_TEST_TOKEN
      }),
      expectedStatus: 401,
      validate: (data: any) => data.ok === false && data.error?.code === "INVALID_CREDENTIALS",
    },
    {
      name: "GET /tenants (authorized)",
      url: `${BASE_URL}/tenants`,
      method: "GET",
      headers: {
        "x-user-role": "PLATFORM_ADMIN",
        "x-user-id": "plt-1",
      },
      expectedStatus: 200,
      validate: (data: any) => data.ok === true && Array.isArray(data.data),
    },
    {
      name: "GET /users (authorized)",
      url: `${BASE_URL}/users`,
      method: "GET",
      headers: {
        "x-tenant-id": "ten-1",
        "x-user-id": "usr-1",
        "x-user-role": "Learner",
      },
      expectedStatus: 200,
      validate: (data: any) => data.ok === true && Array.isArray(data.data),
    },
    {
      name: "GET /compliance/competencies (authorized)",
      url: `${BASE_URL}/compliance/competencies`,
      method: "GET",
      headers: {
        "x-tenant-id": "ten-1",
        "x-user-id": "usr-1",
        "x-user-role": "Learner",
      },
      expectedStatus: 200,
      validate: (data: any) => data.ok === true && Array.isArray(data.data),
    },
    {
      name: "GET /settings (authorized)",
      url: `${BASE_URL}/settings`,
      method: "GET",
      headers: {
        "x-tenant-id": "ten-1",
        "x-user-id": "usr-2",
        "x-user-role": "Assessor/Manager",
      },
      expectedStatus: 200,
      validate: (data: any) => data.ok === true && data.data !== null,
    },
    {
      name: "GET /users (missing tenant id - should fail)",
      url: `${BASE_URL}/users`,
      method: "GET",
      headers: {
        "x-user-id": "usr-1",
        "x-user-role": "Learner",
      },
      expectedStatus: 401,
      validate: (data: any) => data.ok === false && data.error?.code === "TENANT_REQUIRED",
    },
  ];

  console.log("\n--- Starting Backend Smoke Tests ---");

  for (const tc of testCases) {
    try {
      const res = await fetch(tc.url, {
        method: tc.method,
        headers: tc.headers as Record<string, string>,
        body: "body" in tc ? tc.body : undefined,
      });

      if (res.status !== tc.expectedStatus) {
        console.error(`FAIL: ${tc.name} - Expected status ${tc.expectedStatus}, got ${res.status}`);
        allPassed = false;
        continue;
      }

      const body = await res.json();
      if (!tc.validate(body)) {
        console.error(`FAIL: ${tc.name} - Validation failed. Got body:`, JSON.stringify(body));
        allPassed = false;
      } else {
        console.log(`PASS: ${tc.name}`);
      }
    } catch (err: any) {
      console.error(`FAIL: ${tc.name} - Error:`, err.message);
      allPassed = false;
    }
  }

  console.log("------------------------------------\n");
  return allPassed;
}

async function main() {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const serverPath = path.resolve(currentDir, "../server.ts");

  console.log("[Smoke Test] Spawning backend server process...");
  const serverProc = spawn("npx", ["tsx", serverPath], {
    env: { ...process.env, PORT: String(PORT) },
    detached: false,
  });

  serverProc.stdout.on("data", (data) => {
    // Optional debug logging of server stdout
  });

  serverProc.stderr.on("data", (data) => {
    console.error(`[Server Stderr] ${data}`);
  });

  let serverIsUp = false;
  for (let i = 0; i < 20; i++) {
    await delay(500);
    try {
      const res = await fetch(`${BASE_URL}/health`);
      if (res.status === 200) {
        serverIsUp = true;
        break;
      }
    } catch {
      // ignore, wait
    }
  }

  if (!serverIsUp) {
    console.error("[Smoke Test] Backend server failed to start within timeout.");
    serverProc.kill("SIGTERM");
    process.exit(1);
  }

  console.log("[Smoke Test] Backend server is up. Running tests...");
  let testsPassed = false;
  try {
    testsPassed = await runTests();
  } catch (err) {
    console.error("[Smoke Test] Unexpected error running tests:", err);
  } finally {
    console.log("[Smoke Test] Stopping backend server process...");
    serverProc.kill("SIGTERM");
  }

  if (testsPassed) {
    console.log("[Smoke Test] Summary: ALL TESTS PASSED.");
    process.exit(0);
  } else {
    console.error("[Smoke Test] Summary: SOME TESTS FAILED.");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal error in smoke test runner:", err);
  process.exit(1);
});
