/**
 * E2E audit script — exercises auth API flows the frontend relies on.
 */
const API = "http://localhost:5000/api";

async function req(method, path, { body, cookieJar } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (cookieJar?.cookie) headers.Cookie = cookieJar.cookie;
  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.getSetCookie?.() ?? [];
  if (cookieJar && setCookie.length) {
    cookieJar.cookie = setCookie.map((c) => c.split(";")[0]).join("; ");
  }
  let data;
  const text = await res.text();
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, setCookie };
}

function extractUser(data) {
  const inner = data?.data && typeof data.data === "object" ? data.data : data;
  return inner?.user ?? inner?.profile ?? inner?.currentUser ?? null;
}

function extractToken(data) {
  const inner = data?.data && typeof data.data === "object" ? data.data : data;
  return inner?.token ?? inner?.accessToken ?? inner?.access_token ?? inner?.jwt ?? null;
}

const results = [];

function pass(name, detail) {
  results.push({ name, ok: true, detail });
  console.log(`✅ ${name}${detail ? `: ${detail}` : ""}`);
}

function fail(name, detail) {
  results.push({ name, ok: false, detail });
  console.log(`❌ ${name}${detail ? `: ${detail}` : ""}`);
}

async function login(email, password) {
  const jar = {};
  const res = await req("POST", "/auth/login", { body: { email, password }, cookieJar: jar });
  const user = extractUser(res.data);
  const token = extractToken(res.data);
  return { res, user, token, jar };
}

async function me(jar, token) {
  const headers = { "Content-Type": "application/json" };
  if (jar.cookie) headers.Cookie = jar.cookie;
  if (token && token !== "cookie") headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}/auth/me`, { headers, credentials: "include" });
  const data = await res.json();
  return { status: res.status, user: extractUser(data), data };
}

async function logout(jar, token) {
  const headers = { "Content-Type": "application/json" };
  if (jar.cookie) headers.Cookie = jar.cookie;
  if (token && token !== "cookie") headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}/auth/logout`, { method: "POST", headers });
  return res.status;
}

async function main() {
  console.log("=== TECH MFA E2E Audit ===\n");

  // 1. Forex student login
  const forex = await login("test@techmfa.com", "password123");
  if (forex.res.status === 200 && forex.user) {
    const academy = forex.user.academy;
    if (academy === "forex") {
      pass("Forex login", `academy=${academy}, role=${forex.user.role ?? "student"}`);
    } else {
      fail("Forex login academy", `expected forex, got ${JSON.stringify(academy)}`);
    }
    if (forex.token || forex.jar.cookie) {
      pass("Forex session established", forex.token ? "token in body" : "cookie set");
    } else {
      fail("Forex session", "no token or cookie");
    }
  } else {
    fail("Forex login", `status=${forex.res.status} ${JSON.stringify(forex.res.data)}`);
  }

  // 2. Tech student login
  const tech = await login("techtest@techmfa.com", "password123");
  if (tech.res.status === 200 && tech.user) {
    const academy = tech.user.academy;
    if (academy === "tech") {
      pass("Tech login", `academy=${academy}`);
    } else {
      fail("Tech login academy", `expected tech, got ${JSON.stringify(academy)}`);
    }
  } else {
    fail("Tech login", `status=${tech.res.status}`);
  }

  // 3. Admin login
  const admin = await login("admin@techmfa.com", "admin123");
  if (admin.res.status === 200 && admin.user) {
    if (admin.user.role === "admin") {
      pass("Admin login", `role=admin`);
    } else {
      fail("Admin role", `expected admin, got ${admin.user.role}`);
    }
  } else {
    fail("Admin login", `status=${admin.res.status}`);
  }

  // 4. Session restore (/auth/me) for tech student
  const meTech = await me(tech.jar, tech.token);
  if (meTech.status === 200 && meTech.user?.email === "techtest@techmfa.com") {
    pass("Session restore (/auth/me)", `academy=${meTech.user.academy}, email=${meTech.user.email}`);
  } else {
    fail("Session restore", `status=${meTech.status} user=${JSON.stringify(meTech.user)}`);
  }

  // 5. Logout then /auth/me should fail
  const logoutStatus = await logout(tech.jar, tech.token);
  const meAfterLogout = await me(tech.jar, tech.token);
  if (logoutStatus >= 200 && logoutStatus < 300) {
    pass("Logout API", `status=${logoutStatus}`);
  } else {
    fail("Logout API", `status=${logoutStatus}`);
  }
  if (meAfterLogout.status === 401 || !meAfterLogout.user) {
    pass("Session cleared after logout", `me status=${meAfterLogout.status}`);
  } else {
    fail("Session after logout", `still authenticated: ${JSON.stringify(meAfterLogout.user)}`);
  }

  // 6. Unauthenticated /auth/me
  const meAnon = await me({}, null);
  if (meAnon.status === 401 || !meAnon.user) {
    pass("Unauthenticated /auth/me rejected", `status=${meAnon.status}`);
  } else {
    fail("Unauthenticated /auth/me", `unexpected user returned`);
  }

  // Summary
  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok);
  console.log(`\n=== ${passed}/${results.length} API checks passed ===`);
  if (failed.length) {
    console.log("\nFailures:");
    failed.forEach((f) => console.log(`  - ${f.name}: ${f.detail}`));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
