import { getDb, closeDb } from "../backend/src/db/client.js";
import {
  tenants,
  tenantSettings,
  sites,
  teams,
  jobRoles,
  workAreas,
  trainingModules,
  users,
  devLoginAccounts
} from "../backend/src/db/schema.js";
import { eq } from "drizzle-orm";
import * as path from "path";
import * as fs from "fs";
import dotenv from "dotenv";

// Pre-load env file to guarantee DATABASE_URL is available
const rootEnvPath = path.resolve(process.cwd(), ".env");
const backendEnvPath = path.resolve(process.cwd(), "backend/.env");
if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
} else {
  dotenv.config();
}

async function main() {
  const db = getDb();
  console.log("Connected to database successfully. Seeding Demo Enterprise...");

  const tenantId = "ten-demo-ent";

  // 1. Seed Tenant
  const tenantData = {
    id: tenantId,
    name: "Demo Enterprise",
    industry: "Logistics & Safety Operations",
    slug: "demo-enterprise",
    status: "Active",
    complianceBaselineStatus: "Provisioned",
    createdAt: new Date().toISOString()
  };

  console.log("Seeding Tenant record...");
  await db.insert(tenants).values(tenantData).onConflictDoNothing();

  // 2. Seed Tenant Settings
  const settingsData = {
    id: "set-demo-ent",
    tenantId: tenantId,
    organizationName: "Demo Enterprise",
    contactEmail: "admin@demo-enterprise.com",
    sessionTimeoutMinutes: 30,
    requireMfa: false,
    passwordComplexity: "Medium",
    updatedAt: new Date().toISOString()
  };

  console.log("Seeding Tenant Settings...");
  await db.insert(tenantSettings).values(settingsData).onConflictDoNothing();

  // 3. Seed Master Data: Sites
  const sitesData = [
    { id: "site-demo-1", tenantId, name: "Metro Hub Alpha", location: "Sector 1 Logistics Zone", createdAt: new Date().toISOString() },
    { id: "site-demo-2", tenantId, name: "Coastal Depot Beta", location: "Sector 9 Harbor Center", createdAt: new Date().toISOString() }
  ];

  console.log("Seeding Sites...");
  for (const s of sitesData) {
    await db.insert(sites).values(s).onConflictDoNothing();
  }

  // 4. Seed Master Data: Teams
  const teamsData = [
    { id: "team-demo-1", tenantId, name: "Express Fleet Operations", description: "Logistics and shipping dispatch frontline workforce.", createdAt: new Date().toISOString() },
    { id: "team-demo-2", tenantId, name: "Depot Support & Facilities", description: "Depot safety, facilities maintenance, and local readiness.", createdAt: new Date().toISOString() },
    { id: "team-demo-3", tenantId, name: "Compliance & Safety Audit", description: "Internal audit, safety training oversight, and compliance reviews.", createdAt: new Date().toISOString() }
  ];

  console.log("Seeding Teams...");
  for (const t of teamsData) {
    await db.insert(teams).values(t).onConflictDoNothing();
  }

  // 5. Seed Master Data: Job Roles
  const jobRolesData = [
    { id: "role-demo-1", tenantId, name: "Delivery Dispatch Specialist", code: "DDS-01", description: "Handles vehicle dispatching, driver scheduling, and high-frequency dispatch routing.", createdAt: new Date().toISOString() },
    { id: "role-demo-2", tenantId, name: "Fleet Operations Lead", code: "FOL-02", description: "Manages on-road fleet safety operations and oversees defensive driving standards.", createdAt: new Date().toISOString() },
    { id: "role-demo-3", tenantId, name: "Safety Audit Coordinator", code: "SAC-03", description: "Coordinates regular safety checks, inspects depot equipment, and tracks compliance logs.", createdAt: new Date().toISOString() },
    { id: "role-demo-4", tenantId, name: "Depot Logistics Associate", code: "DLA-04", description: "Assists with package staging, heavy equipment operation, and warehouse floor workflows.", createdAt: new Date().toISOString() }
  ];

  console.log("Seeding Job Roles...");
  for (const jr of jobRolesData) {
    await db.insert(jobRoles).values(jr).onConflictDoNothing();
  }

  // 6. Seed Master Data: Work Areas
  const workAreasData = [
    { id: "work-demo-1", tenantId, name: "Active Dispatch & Depot", description: "High-traffic loading zones, vehicle bays, and dispatch control rooms.", createdAt: new Date().toISOString() },
    { id: "work-demo-2", tenantId, name: "Administrative & Training Center", description: "Offices, training rooms, and compliance records storage.", createdAt: new Date().toISOString() }
  ];

  console.log("Seeding Work Areas...");
  for (const wa of workAreasData) {
    await db.insert(workAreas).values(wa).onConflictDoNothing();
  }

  // 7. Seed 10 Dummy Courses (Training Modules)
  const coursesData = [
    { id: "mod-demo-1", tenantId, title: "Defensive Driving & Road Safety", description: "Advanced methods for avoiding road hazards, managing braking distances, and maintaining fleet safety on the highway.", status: "PUBLISHED", category: "Safety", durationMinutes: 45, createdAt: new Date().toISOString() },
    { id: "mod-demo-2", tenantId, title: "Hazardous Materials Handling & Placarding", description: "Essential compliance guidelines for safely labeling, loading, and transporting hazardous chemical cargo.", status: "PUBLISHED", category: "Compliance", durationMinutes: 60, createdAt: new Date().toISOString() },
    { id: "mod-demo-3", tenantId, title: "Warehouse Operations & Safety Essentials", description: "Basic warehouse protocols including pedestrian awareness, proper lifting techniques, and zone boundaries.", status: "PUBLISHED", category: "Safety", durationMinutes: 30, createdAt: new Date().toISOString() },
    { id: "mod-demo-4", tenantId, title: "First Aid & Emergency Spill Procedures", description: "Standard operating procedures for managing chemical leaks, minor cuts, and severe injuries at the depot.", status: "PUBLISHED", category: "Compliance", durationMinutes: 20, createdAt: new Date().toISOString() },
    { id: "mod-demo-5", tenantId, title: "Heavy Equipment Pre-Trip Inspection", description: "Step-by-step walkaround audit for forklifts, package staging lifts, and terminal tractors.", status: "PUBLISHED", category: "Technical", durationMinutes: 15, createdAt: new Date().toISOString() },
    { id: "mod-demo-6", tenantId, title: "Conflict De-escalation & Customer Relations", description: "Strategies for resolving operational friction on routes, handling client feedback, and maintaining professionalism.", status: "PUBLISHED", category: "Operations", durationMinutes: 25, createdAt: new Date().toISOString() },
    { id: "mod-demo-7", tenantId, title: "Cargo Securement & Weight Distribution", description: "Practical guides for strapping loads, verifying tie-down limits, and balancing axle weights.", status: "PUBLISHED", category: "Technical", durationMinutes: 40, createdAt: new Date().toISOString() },
    { id: "mod-demo-8", tenantId, title: "Fatigue Management & Hours of Service Compliance", description: "Understanding regulatory drive-time limits, logging rest breaks, and identifying fatigue symptoms.", status: "PUBLISHED", category: "Compliance", durationMinutes: 30, createdAt: new Date().toISOString() },
    { id: "mod-demo-9", tenantId, title: "Cyber Security Awareness for Logistics Staff", description: "Recognizing email phishing, handling customer shipping records securely, and maintaining device safety.", status: "DRAFT", category: "Security", durationMinutes: 15, createdAt: new Date().toISOString() },
    { id: "mod-demo-10", tenantId, title: "Environmental Compliance & Waste Management", description: "Disposal requirements for operational waste, recycling standards, and fuel efficiency best practices.", status: "DRAFT", category: "Compliance", durationMinutes: 30, createdAt: new Date().toISOString() }
  ];

  console.log("Seeding 10 Dummy Courses...");
  for (const c of coursesData) {
    await db.insert(trainingModules).values(c).onConflictDoNothing();
  }

  // 8. Generate and Seed 100 Users
  const firstNames = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Lisa", "Daniel", "Nancy", "Matthew", "Betty", "Anthony", "Sandra", "Mark", "Margaret", "Donald", "Ashley", "Steven", "Kimberly", "Andrew", "Emily", "Paul", "Donna", "Joshua", "Michelle", "Kenneth", "Dorothy", "Kevin", "Carol", "Brian", "Amanda", "George", "Melissa", "Timothy", "Deborah", "Ronald", "Stephanie", "Edward", "Rebecca", "Jason", "Sharon", "Jeffrey", "Laura", "Ryan", "Cynthia", "Jacob", "Kathleen", "Gary", "Amy", "Nicholas", "Shirley", "Eric", "Angela", "Jonathan", "Helen", "Stephen", "Anna", "Larry", "Brenda", "Justin", "Pamela", "Scott", "Nicole", "Brandon", "Emma", "Benjamin", "Samantha", "Samuel", "Katherine", "Gregory", "Christine", "Alexander", "Debra", "Frank", "Rachel", "Patrick", "Carolyn", "Raymond", "Janet", "Jack", "Maria", "Dennis", "Heather", "Jerry", "Diane"];
  const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts", "Gomez", "Phillips", "Evans", "Diaz", "Howell", "Watson", "Stewart", "Morris", "Nguyen", "Ortiz", "Jenkins", "Gutierrez", "Perry", "Butler", "Barnes", "Fisher", "Henderson", "Coleman", "Simmons", "Patterson", "Jordan", "Reynolds", "Hamilton", "Graham", "Kim", "Gonzales", "Alexander", "Ramos", "Wallace", "Griffin", "West", "Cole", "Hayes", "Chavez", "Gibson", "Tyler", "Chavez", "Silva", "Powell", "Yoshida", "Suzuki", "Sato", "Tanaka", "Takahashi", "Watanabe", "Ito", "Yamamoto", "Nakamura", "Kobayashi", "Kato"];

  console.log("Generating and Seeding 100 User accounts...");
  const usersToInsert = [];

  for (let i = 0; i < 100; i++) {
    const fn = firstNames[i];
    const ln = lastNames[i];
    let name = `${fn} ${ln}`;
    let email = `${fn.toLowerCase()}.${ln.toLowerCase()}@demo-enterprise.com`;
    if (i === 0) {
      name = "Demo Tenant Admin";
      email = "admin@demo-enterprise.com";
    } else if (i === 10) {
      name = "Demo Tenant Manager";
      email = "manager@demo-enterprise.com";
    } else if (i === 25) {
      name = "Demo Trainee";
      email = "trainee@demo-enterprise.com";
    }
    const employeeId = `EMP-DEMO-${String(i + 1).padStart(3, "0")}`;
    const id = `usr-demo-${i + 1}`;

    // Determine status distribution: 90% Active, 5% Pending, 5% Deactivated
    let status = "Active";
    if (i >= 90 && i < 95) {
      status = "Pending";
    } else if (i >= 95) {
      status = "Deactivated";
    }

    // Determine role distribution: 3 Admins, 7 Authors, 15 Managers, 75 Learners
    let role = "LEARNER";
    if (i < 3) {
      role = "TENANT_ADMIN";
    } else if (i >= 3 && i < 10) {
      role = "AUTHOR";
    } else if (i >= 10 && i < 25) {
      role = "ASSESSOR_MANAGER";
    }

    // Determine deterministic associations
    const siteId = i % 2 === 0 ? "site-demo-1" : "site-demo-2";
    const teamId = i % 3 === 0 ? "team-demo-1" : i % 3 === 1 ? "team-demo-2" : "team-demo-3";
    const jobRoleId = i % 4 === 0 ? "role-demo-1" : i % 4 === 1 ? "role-demo-2" : i % 4 === 2 ? "role-demo-3" : "role-demo-4";
    const workAreaId = i % 2 === 0 ? "work-demo-1" : "work-demo-2";

    usersToInsert.push({
      id,
      tenantId,
      name,
      email,
      employeeId,
      status,
      role,
      siteId,
      teamId,
      jobRoleId,
      workAreaId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  for (const u of usersToInsert) {
    await db.insert(users).values(u).onConflictDoNothing();
  }
  console.log(`Seeded ${usersToInsert.length} users successfully.`);

  // 9. Add development login accounts for the main Admin, Manager and Trainee for testing convenience
  const devLogins = [
    {
      id: "dev-demo-admin",
      loginId: "demo.admin",
      password: "admin123",
      displayName: "Demo Tenant Admin",
      role: "TENANT_ADMIN",
      tenantId: tenantId,
      userId: "usr-demo-1",
      workspacesJson: JSON.stringify(["admin_workspace", "manager_view", "learner_app"]),
      defaultWorkspace: "admin_workspace",
      defaultPage: "ad_dashboard",
      enabled: true,
      createdAt: new Date().toISOString()
    },
    {
      id: "dev-demo-manager",
      loginId: "demo.manager",
      password: "manager123",
      displayName: "Demo Tenant Manager",
      role: "ASSESSOR_MANAGER",
      tenantId: tenantId,
      userId: "usr-demo-11",
      workspacesJson: JSON.stringify(["manager_view", "learner_app"]),
      defaultWorkspace: "manager_view",
      defaultPage: "mg_dashboard",
      enabled: true,
      createdAt: new Date().toISOString()
    },
    {
      id: "dev-demo-trainee",
      loginId: "demo.trainee",
      password: "learner123",
      displayName: "Demo Trainee",
      role: "LEARNER",
      tenantId: tenantId,
      userId: "usr-demo-26",
      workspacesJson: JSON.stringify(["learner_app"]),
      defaultWorkspace: "learner_app",
      defaultPage: "ln_dashboard",
      enabled: true,
      createdAt: new Date().toISOString()
    }
  ];

  console.log("Seeding Dev Login bypass accounts...");
  for (const dl of devLogins) {
    await db
      .insert(devLoginAccounts)
      .values(dl)
      .onConflictDoUpdate({
        target: devLoginAccounts.loginId,
        set: {
          password: dl.password,
          displayName: dl.displayName,
          role: dl.role,
          tenantId: dl.tenantId,
          userId: dl.userId,
          workspacesJson: dl.workspacesJson,
          defaultWorkspace: dl.defaultWorkspace,
          defaultPage: dl.defaultPage,
          enabled: dl.enabled
        }
      });
  }

  console.log("Seeding completed successfully.");
}

main()
  .catch((error: unknown) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
