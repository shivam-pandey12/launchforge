"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  CreditCard,
  FileClock,
  FolderKanban,
  LifeBuoy,
  LayoutTemplate,
  RadioTower,
  Search,
  ShieldCheck,
  TrendingUp,
  UserCog,
  Users,
  type LucideIcon
} from "lucide-react";
import { adminApiRequest } from "@/lib/admin/api-client";
import {
  normalizeAdminBetaFeedback,
  normalizeAdminLog,
  normalizeAdminProject,
  normalizeAdminUser,
  normalizeBillingEvent,
  normalizePayment,
  normalizePublicPage,
  normalizeSupportMessage,
  normalizeTemplateUsage,
  normalizeUsage,
  subscribeAdminCollection
} from "@/lib/admin/firestore";
import type {
  AdminBetaFeedback,
  AdminLog,
  AdminPayment,
  AdminProject,
  AdminTemplateUsage,
  AdminUsage,
  AdminUser,
  BillingEventSummary,
  PublicPageModeration,
  SupportMessage
} from "@/lib/admin/types";
import { accountStatuses, supportPriorities, supportStatuses } from "@/lib/admin/types";
import { betaFeedbackCategories, betaFeedbackModules, betaFeedbackStatuses } from "@/lib/beta-feedback/types";
import type { PlanId, PlanStatus } from "@/lib/billing/types";
import { useAuth } from "@/components/providers/auth-provider";
import { EmptyState } from "@/components/shared/empty-state";
import { SkeletonCard } from "@/components/shared/loading-state";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatFirestoreDate } from "@/lib/date";
import { calculatePublicSeoScore } from "@/lib/public-pages/seo-score";
import { templateRegistry } from "@/lib/templates/registry";
import { cn } from "@/lib/utils";
import { brand } from "@/lib/constants";

type AdminData = {
  users: AdminUser[];
  projects: AdminProject[];
  payments: AdminPayment[];
  usage: AdminUsage[];
  publicPages: PublicPageModeration[];
  support: SupportMessage[];
  betaFeedback: AdminBetaFeedback[];
  logs: AdminLog[];
  billingEvents: BillingEventSummary[];
  templateUsage: AdminTemplateUsage[];
};

type EnvironmentDiagnosticGroup = {
  label: string;
  ready: boolean;
  present: string[];
  missing: string[];
  optionalMissing: string[];
};

type EnvironmentDiagnostics = {
  ready: boolean;
  firebaseClient: EnvironmentDiagnosticGroup;
  firebaseAdmin: EnvironmentDiagnosticGroup;
  razorpay: EnvironmentDiagnosticGroup;
  app: EnvironmentDiagnosticGroup;
};

const emptyData: AdminData = {
  users: [],
  projects: [],
  payments: [],
  usage: [],
  publicPages: [],
  support: [],
  betaFeedback: [],
  logs: [],
  billingEvents: [],
  templateUsage: []
};

function useAdminData() {
  const [data, setData] = useState<AdminData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    const unsubs = [
      subscribeAdminCollection("users", normalizeAdminUser, (users) => setData((current) => ({ ...current, users })), (message) => setErrors((current) => [...current, message]), { orderByField: "createdAt", take: 100 }),
      subscribeAdminCollection("projects", normalizeAdminProject, (projects) => setData((current) => ({ ...current, projects })), (message) => setErrors((current) => [...current, message]), { orderByField: "updatedAt", take: 100 }),
      subscribeAdminCollection("payments", normalizePayment, (payments) => setData((current) => ({ ...current, payments })), (message) => setErrors((current) => [...current, message]), { collectionGroup: true, orderByField: "createdAt", take: 100 }),
      subscribeAdminCollection("usage", normalizeUsage, (usage) => setData((current) => ({ ...current, usage })), (message) => setErrors((current) => [...current, message]), { collectionGroup: true, orderByField: "updatedAt", take: 100 }),
      subscribeAdminCollection("publicLaunchPages", normalizePublicPage, (publicPages) => setData((current) => ({ ...current, publicPages })), (message) => setErrors((current) => [...current, message]), { orderByField: "updatedAt", take: 100 }),
      subscribeAdminCollection("supportMessages", normalizeSupportMessage, (support) => setData((current) => ({ ...current, support })), (message) => setErrors((current) => [...current, message]), { orderByField: "createdAt", take: 100 }),
      subscribeAdminCollection("betaFeedback", normalizeAdminBetaFeedback, (betaFeedback) => setData((current) => ({ ...current, betaFeedback })), (message) => setErrors((current) => [...current, message]), { orderByField: "createdAt", take: 150 }),
      subscribeAdminCollection("adminLogs", normalizeAdminLog, (logs) => setData((current) => ({ ...current, logs })), (message) => setErrors((current) => [...current, message]), { orderByField: "createdAt", take: 100 }),
      subscribeAdminCollection("billingEvents", normalizeBillingEvent, (billingEvents) => setData((current) => ({ ...current, billingEvents })), (message) => setErrors((current) => [...current, message]), { orderByField: "createdAt", take: 100 }),
      subscribeAdminCollection("templateUsage", normalizeTemplateUsage, (templateUsage) => setData((current) => ({ ...current, templateUsage })), (message) => setErrors((current) => [...current, message]), { collectionGroup: true, orderByField: "createdAt", take: 200 })
    ];
    const timer = window.setTimeout(() => setLoading(false), 700);
    return () => {
      window.clearTimeout(timer);
      unsubs.forEach((unsubscribe) => unsubscribe());
    };
  }, []);

  return { data, loading, error: errors[0] || null };
}

function AdminHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-5 rounded-[1.6rem] border border-[var(--border)] bg-[rgba(255,248,236,0.78)] p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold-deep)]">{eyebrow}</p>
      <h2 className="mt-2 font-display text-4xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">{description}</p>
    </div>
  );
}

function MetricCard({ label, value, icon: Icon }: { label: string; value: string | number; icon: LucideIcon }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[var(--muted)]">{label}</p>
          <p className="mt-3 font-display text-4xl font-semibold text-[var(--foreground)]">{value}</p>
        </div>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(185,155,85,0.22)] bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </Card>
  );
}

function SearchBox({ value, onChange, placeholder = "Search" }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <label className="relative block">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
      <Input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="pl-10" />
    </label>
  );
}

function userLabel(users: AdminUser[], uid: string) {
  const user = users.find((item) => item.uid === uid);
  return user?.email || uid || "Unknown";
}

function AdminTableCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-[1.25rem] border border-[var(--border)] bg-white/48 p-4", className)}>{children}</div>;
}

export function AdminOverviewPage() {
  const { data, loading, error } = useAdminData();
  const stats = useMemo(() => {
    const paidThisMonth = data.payments.filter((payment) => payment.status === "paid").reduce((sum, payment) => sum + payment.amount, 0);
    return {
      totalUsers: data.users.length,
      activeUsers: data.users.filter((user) => user.accountStatus === "active").length,
      proUsers: data.users.filter((user) => user.plan === "pro").length,
      studioUsers: data.users.filter((user) => user.plan === "studio").length,
      totalProjects: data.projects.length,
      publicPages: data.publicPages.filter((page) => page.isPublic).length,
      revenue: Math.round(paidThisMonth / 100),
      failedPayments: data.payments.filter((payment) => payment.status === "failed").length,
      auditRuns: data.usage.reduce((sum, usage) => sum + usage.auditsUsed, 0),
      pngExports: data.usage.reduce((sum, usage) => sum + usage.pngExportsUsed, 0),
      publicViews: data.publicPages.reduce((sum, page) => sum + page.viewCount + page.updatesViewCount, 0),
      publicCta: data.publicPages.reduce((sum, page) => sum + page.ctaClickCount, 0),
      publicShares: data.publicPages.reduce((sum, page) => sum + page.shareCount, 0),
      openSupport: data.support.filter((item) => item.status === "Open").length,
      newFeedback: data.betaFeedback.filter((item) => item.status === "New").length,
      flaggedPages: data.publicPages.filter((page) => page.disabledByAdmin || page.moderationStatus !== "Active").length
    };
  }, [data]);

  if (loading) return <div className="grid gap-4 md:grid-cols-3"><SkeletonCard /><SkeletonCard /><SkeletonCard /></div>;

  return (
    <div>
      <AdminHeader eyebrow="Overview" title="Operations command center" description="Monitor users, billing, usage, support, public pages, and recent admin actions from one protected admin surface." />
      {error ? <Alert variant="warning" className="mb-5">{error}</Alert> : null}
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
        <MetricCard label="Total users" value={stats.totalUsers} icon={Users} />
        <MetricCard label="Active users" value={stats.activeUsers} icon={CheckCircle2} />
        <MetricCard label="Pro users" value={stats.proUsers} icon={CreditCard} />
        <MetricCard label="Studio users" value={stats.studioUsers} icon={ShieldCheck} />
        <MetricCard label="Projects" value={stats.totalProjects} icon={FolderKanban} />
        <MetricCard label="Public pages" value={stats.publicPages} icon={RadioTower} />
        <MetricCard label="Revenue snapshot" value={`₹${stats.revenue}`} icon={CreditCard} />
        <MetricCard label="Failed payments" value={stats.failedPayments} icon={AlertTriangle} />
        <MetricCard label="Audit runs" value={stats.auditRuns} icon={Activity} />
        <MetricCard label="PNG exports" value={stats.pngExports} icon={BarChart3} />
        <MetricCard label="Public views" value={stats.publicViews} icon={TrendingUp} />
        <MetricCard label="Public CTA clicks" value={stats.publicCta} icon={Activity} />
        <MetricCard label="Public shares" value={stats.publicShares} icon={RadioTower} />
        <MetricCard label="Open support" value={stats.openSupport} icon={LifeBuoy} />
        <MetricCard label="New beta feedback" value={stats.newFeedback} icon={Activity} />
        <MetricCard label="Flagged pages" value={stats.flaggedPages} icon={RadioTower} />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <RecentList title="Recent users" items={data.users.slice(0, 5).map((user) => ({ title: user.email || user.name, detail: `${user.plan} · ${user.role}` }))} />
        <RecentList title="Recent payments" items={data.payments.slice(0, 5).map((payment) => ({ title: `${userLabel(data.users, payment.userId)} · ${payment.status}`, detail: `${payment.plan} · ₹${payment.amount / 100}` }))} />
        <RecentList title="Beta feedback" items={data.betaFeedback.slice(0, 5).map((item) => ({ title: `${item.module} · ${item.category}`, detail: `${item.status} · ${item.message.slice(0, 90)}` }))} />
        <RecentList title="Admin activity" items={data.logs.slice(0, 5).map((log) => ({ title: log.action, detail: log.description }))} />
      </div>
    </div>
  );
}

function RecentList({ title, items }: { title: string; items: { title: string; detail: string }[] }) {
  return (
    <Card>
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      <div className="mt-4 grid gap-3">
        {items.length ? items.map((item, index) => (
          <AdminTableCard key={`${item.title}-${index}`}>
            <p className="font-semibold">{item.title}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">{item.detail}</p>
          </AdminTableCard>
        )) : <p className="text-sm text-[var(--muted)]">Nothing to show yet.</p>}
      </div>
    </Card>
  );
}

export function AdminUsersPage() {
  const { data, loading } = useAdminData();
  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState("all");
  const [status, setStatus] = useState("all");
  const [role, setRole] = useState("all");
  const users = data.users.filter((user) => {
    const q = search.toLowerCase();
    return (!q || `${user.name} ${user.email}`.toLowerCase().includes(q))
      && (plan === "all" || user.plan === plan)
      && (status === "all" || user.accountStatus === status)
      && (role === "all" || user.role === role);
  });

  return (
    <div>
      <AdminHeader eyebrow="Users" title="User management" description="Search, filter, inspect plans and account status, then open a secure detail page for manual actions." />
      <AdminFilters>
        <SearchBox value={search} onChange={setSearch} placeholder="Search name or email" />
        <Select value={plan} onChange={(event) => setPlan(event.target.value)}><option value="all">All plans</option><option value="free">Free</option><option value="pro">Pro</option><option value="studio">Studio</option></Select>
        <Select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{accountStatuses.map((item) => <option key={item}>{item}</option>)}</Select>
        <Select value={role} onChange={(event) => setRole(event.target.value)}><option value="all">All roles</option><option value="user">user</option><option value="admin">admin</option><option value="owner">owner</option></Select>
      </AdminFilters>
      <AdminList loading={loading} emptyTitle="No users found">
        {users.map((user) => (
          <AdminTableCard key={user.uid} className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_auto] lg:items-center">
            <div><p className="font-semibold">{user.name}</p><p className="break-all text-sm text-[var(--muted)]">{user.email}</p></div>
            <Badge variant={user.plan === "free" ? "soft" : "gold"}>{user.plan} · {user.planStatus}</Badge>
            <Badge variant="outline">{user.role}</Badge>
            <Badge variant={user.accountStatus === "active" ? "soft" : "outline"}>{user.accountStatus}</Badge>
            <Link href={`/admin/users/${user.uid}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>Open</Link>
          </AdminTableCard>
        ))}
      </AdminList>
    </div>
  );
}

function AdminFilters({ children }: { children: ReactNode }) {
  return <div className="mb-5 grid gap-3 rounded-[1.35rem] border border-[var(--border)] bg-white/42 p-4 md:grid-cols-4">{children}</div>;
}

function AdminList({ loading, emptyTitle, children }: { loading: boolean; emptyTitle: string; children: ReactNode }) {
  if (loading) return <div className="grid gap-4"><SkeletonCard /><SkeletonCard /><SkeletonCard /></div>;
  if (!children || (Array.isArray(children) && children.length === 0)) {
    return <EmptyState icon={Search} title={emptyTitle} description="Try changing filters or wait for admin-readable data to arrive." />;
  }
  return <div className="grid gap-3">{children}</div>;
}

export function AdminUserDetailPage({ userId }: { userId: string }) {
  const { data, loading } = useAdminData();
  const target = data.users.find((user) => user.uid === userId);
  const userUsage = data.usage.filter((usage) => usage.userId === userId);
  const payments = data.payments.filter((payment) => payment.userId === userId);
  const projects = data.projects.filter((project) => project.ownerId === userId);

  if (loading) return <SkeletonCard />;
  if (!target) return <EmptyState icon={UserCog} title="User not found" description="This user could not be found or is not readable by this admin account." />;

  return <AdminUserDetailContent key={target.uid} target={target} userUsage={userUsage} payments={payments} projects={projects} />;
}

function AdminUserDetailContent({
  target,
  userUsage,
  payments,
  projects
}: {
  target: AdminUser;
  userUsage: AdminUsage[];
  payments: AdminPayment[];
  projects: AdminProject[];
}) {
  const { user: actor } = useAuth();
  const [plan, setPlan] = useState<PlanId>(target.plan);
  const [planStatus, setPlanStatus] = useState<PlanStatus>(target.planStatus);
  const [expiresAt, setExpiresAt] = useState(target.planExpiresAt?.toDate().toISOString().slice(0, 10) || "");
  const [accountStatus, setAccountStatus] = useState(target.accountStatus);
  const [notes, setNotes] = useState(target.adminNotes);
  const [message, setMessage] = useState<string | null>(null);

  async function run(path: string, body: Record<string, unknown>, success: string) {
    setMessage(null);
    try {
      await adminApiRequest(path, actor, body);
      setMessage(success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Admin action failed.");
    }
  }

  return (
    <div>
      <AdminHeader eyebrow="User detail" title={target.email || target.name} description="Review profile, plan, usage, payments, projects, and perform server-verified admin actions." />
      {message ? <Alert variant={message.includes("failed") || message.includes("required") ? "error" : "success"} className="mb-5">{message}</Alert> : null}
      <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
        <Card>
          <h3 className="font-display text-3xl font-semibold">Profile</h3>
          <div className="mt-5 grid gap-3 text-sm">
            <InfoRow label="UID" value={target.uid} />
            <InfoRow label="Name" value={target.name} />
            <InfoRow label="Email" value={target.email} />
            <InfoRow label="Role" value={target.role} />
            <InfoRow label="Projects" value={String(projects.length)} />
            <InfoRow label="Created" value={formatFirestoreDate(target.createdAt, "recently")} />
          </div>
        </Card>
        <Card>
          <h3 className="font-display text-3xl font-semibold">Manual plan update</h3>
          <div className="mt-5 grid gap-3">
            <Label>Plan</Label>
            <Select value={plan} onChange={(event) => setPlan(event.target.value as PlanId)}><option value="free">Free</option><option value="pro">Pro</option><option value="studio">Studio</option></Select>
            <Label>Plan status</Label>
            <Select value={planStatus} onChange={(event) => setPlanStatus(event.target.value as PlanStatus)}><option value="free">free</option><option value="active">active</option><option value="expired">expired</option><option value="cancelled">cancelled</option><option value="payment_pending">payment_pending</option><option value="payment_failed">payment_failed</option></Select>
            <Label>Expiry date</Label>
            <Input type="date" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} />
            <Button onClick={() => run(`/api/admin/users/${target.uid}/update-plan`, { plan, planStatus, expiresAt }, "Plan updated and logged.")}>Update plan</Button>
          </div>
        </Card>
        <Card>
          <h3 className="font-display text-3xl font-semibold">Status and notes</h3>
          <div className="mt-5 grid gap-3">
            <Label>Account status</Label>
            <Select value={accountStatus} onChange={(event) => setAccountStatus(event.target.value as (typeof accountStatuses)[number])}>{accountStatuses.map((item) => <option key={item}>{item}</option>)}</Select>
            <Button onClick={() => run(`/api/admin/users/${target.uid}/update-status`, { accountStatus }, "Account status updated and logged.")}>Update status</Button>
            <Label>Admin notes</Label>
            <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
            <Button variant="secondary" onClick={() => run(`/api/admin/users/${target.uid}/notes`, { adminNotes: notes }, "Admin notes saved and logged.")}>Save notes</Button>
          </div>
        </Card>
        <Card>
          <h3 className="font-display text-3xl font-semibold">Usage and payments</h3>
          <div className="mt-5 grid gap-3">
            {userUsage.slice(0, 3).map((usage) => <AdminTableCard key={usage.id}><p className="font-semibold">{usage.monthKey}</p><p className="text-sm text-[var(--muted)]">{usage.auditsUsed} audits · {usage.pngExportsUsed} PNG exports · {usage.publicPagesEnabled} public pages</p></AdminTableCard>)}
            {payments.slice(0, 5).map((payment) => <AdminTableCard key={payment.id}><p className="font-semibold">{payment.plan} · ₹{payment.amount / 100}</p><p className="text-sm text-[var(--muted)]">{payment.status} · {payment.razorpayPaymentId || payment.razorpayOrderId}</p></AdminTableCard>)}
          </div>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return <div className="flex flex-col gap-1 rounded-2xl bg-white/42 p-3 sm:flex-row sm:justify-between"><span className="font-semibold text-[var(--muted)]">{label}</span><span className="break-all text-[var(--foreground)]">{value}</span></div>;
}

function EnvGroupCard({ group }: { group: EnvironmentDiagnosticGroup }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white/48 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-[var(--foreground)]">{group.label}</p>
        <Badge variant={group.ready ? "gold" : "outline"}>{group.ready ? "Ready" : "Needs config"}</Badge>
      </div>
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Missing</p>
      <p className="mt-1 break-words text-sm text-[var(--muted)]">
        {group.missing.length ? group.missing.join(", ") : "No required variables missing."}
      </p>
      {group.optionalMissing.length ? (
        <>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Optional missing</p>
          <p className="mt-1 break-words text-sm text-[var(--muted)]">{group.optionalMissing.join(", ")}</p>
        </>
      ) : null}
    </div>
  );
}

export function AdminProjectsPage() {
  const { data, loading } = useAdminData();
  const [search, setSearch] = useState("");
  const projects = data.projects.filter((project) => !search || `${project.projectName} ${userLabel(data.users, project.ownerId)}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div>
      <AdminHeader eyebrow="Projects" title="Project management" description="Review project ownership, readiness, audit signals, public status, and moderation state." />
      <AdminFilters><SearchBox value={search} onChange={setSearch} placeholder="Search project or owner" /></AdminFilters>
      <AdminList loading={loading} emptyTitle="No projects found">
        {projects.map((project) => (
          <AdminTableCard key={project.id} className="grid gap-4 lg:grid-cols-[1.5fr_1fr_0.8fr_0.8fr_auto] lg:items-center">
            <div><p className="font-semibold">{project.projectName}</p><p className="break-all text-sm text-[var(--muted)]">{userLabel(data.users, project.ownerId)}</p></div>
            <Badge variant="soft">{project.projectType} · {project.status}</Badge>
            <Badge variant="outline">Health {project.launchReadinessScore}%</Badge>
            <Badge variant={project.flaggedByAdmin ? "outline" : "soft"}>{project.moderationStatus}</Badge>
            <Link href={`/admin/projects/${project.id}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>Open</Link>
          </AdminTableCard>
        ))}
      </AdminList>
    </div>
  );
}

export function AdminProjectDetailPage({ projectId }: { projectId: string }) {
  const { data, loading } = useAdminData();
  const project = data.projects.find((item) => item.id === projectId);
  const publicPage = data.publicPages.find((page) => page.projectId === projectId);

  if (loading) return <SkeletonCard />;
  if (!project) return <EmptyState icon={FolderKanban} title="Project not found" description="This project is not available to the admin panel." />;

  return <AdminProjectDetailContent key={project.id} project={project} publicPage={publicPage} users={data.users} />;
}

function AdminProjectDetailContent({
  project,
  publicPage,
  users
}: {
  project: AdminProject;
  publicPage?: PublicPageModeration;
  users: AdminUser[];
}) {
  const { user } = useAuth();
  const [notes, setNotes] = useState(project.adminNotes);
  const [flaggedReason, setFlaggedReason] = useState(project.flaggedReason);
  const [message, setMessage] = useState<string | null>(null);

  async function moderate(action: string) {
    try {
      await adminApiRequest(`/api/admin/projects/${project.id}/moderate`, user, { action, adminNotes: notes, flaggedReason });
      setMessage("Project moderation updated and logged.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Project moderation failed.");
    }
  }

  return (
    <div>
      <AdminHeader eyebrow="Project detail" title={project.projectName} description="Inspect ownership, readiness, audit state, Dispatch status, and moderation notes." />
      {message ? <Alert variant={message.includes("failed") ? "error" : "success"} className="mb-5">{message}</Alert> : null}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card><h3 className="font-display text-3xl font-semibold">Project info</h3><div className="mt-5 grid gap-3"><InfoRow label="Owner" value={userLabel(users, project.ownerId)} /><InfoRow label="Type" value={String(project.projectType)} /><InfoRow label="Status" value={String(project.status)} /><InfoRow label="Readiness" value={`${project.launchReadinessScore}%`} /><InfoRow label="Audit" value={`${project.latestAuditScore}% · ${project.latestAuditStatus || "not run"}`} /></div></Card>
        <Card><h3 className="font-display text-3xl font-semibold">Public page</h3>{publicPage ? <div className="mt-5 grid gap-3"><InfoRow label="Slug" value={publicPage.publicSlug} /><InfoRow label="Public" value={publicPage.isPublic ? "Yes" : "No"} /><InfoRow label="Moderation" value={publicPage.disabledByAdmin ? `Disabled: ${publicPage.disabledReason}` : publicPage.moderationStatus} /><Link href={`/launch/${publicPage.publicSlug}`} target="_blank" className={buttonVariants({ variant: "secondary", size: "sm" })}>Open public page</Link></div> : <p className="mt-4 text-sm text-[var(--muted)]">No public Dispatch page found.</p>}</Card>
        <Card className="lg:col-span-2">
          <h3 className="font-display text-3xl font-semibold">Moderation</h3>
          <div className="mt-5 grid gap-3">
            <Label>Flag reason</Label>
            <Input value={flaggedReason} onChange={(event) => setFlaggedReason(event.target.value)} />
            <Label>Admin notes</Label>
            <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => moderate("flag")}>Flag project</Button>
              <Button variant="secondary" onClick={() => moderate("reviewed")}>Mark reviewed</Button>
              <Button variant="danger" onClick={() => moderate("archive")}>Archive by admin</Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function AdminPaymentsPage() {
  const { data, loading } = useAdminData();
  return <GenericAdminList loading={loading} title="Payments" eyebrow="Billing" description="Review safe Razorpay payment records across users." icon={CreditCard} items={data.payments.map((payment) => ({ id: payment.id, title: `${userLabel(data.users, payment.userId)} · ${payment.status}`, detail: `${payment.plan} · ₹${payment.amount / 100} · ${payment.razorpayPaymentId || payment.razorpayOrderId}` }))} />;
}

export function AdminBillingEventsPage() {
  const { data, loading } = useAdminData();
  return <GenericAdminList loading={loading} title="Billing events" eyebrow="Razorpay webhooks" description="Recent billing/webhook event summaries. Raw secrets are never shown." icon={FileClock} items={data.billingEvents.map((event) => ({ id: event.id, title: `${event.eventType || "event"} · ${event.processed ? "processed" : "pending"}`, detail: `${event.userId || "unknown user"} · ${event.plan || "no plan"} · ${event.razorpayPaymentId || event.razorpayOrderId}` }))} />;
}

export function AdminUsagePage() {
  const { data, loading } = useAdminData();
  return <GenericAdminList loading={loading} title="Usage monitoring" eyebrow="Limits" description="Monitor monthly audits, PNG exports, projects, captions, designs, and public page usage." icon={BarChart3} items={data.usage.map((usage) => ({ id: `${usage.userId}-${usage.monthKey}`, title: `${userLabel(data.users, usage.userId)} · ${usage.monthKey}`, detail: `${usage.auditsUsed} audits · ${usage.pngExportsUsed} PNG exports · ${usage.captionsCreated} captions · ${usage.designsCreated} designs · ${usage.publicPagesEnabled} public pages` }))} />;
}

export function AdminTemplatesPage() {
  const { data } = useAdminData();
  const grouped = templateRegistry.reduce<Record<string, number>>((acc, template) => {
    acc[template.module] = (acc[template.module] || 0) + 1;
    return acc;
  }, {});
  const usageByTemplate = data.templateUsage.reduce<Record<string, number>>((acc, usage) => {
    const key = `${usage.module}-${usage.templateKey}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <AdminHeader eyebrow="Templates" title="Template registry" description="Read-only view of Phase 13 static templates, plan locks, featured/new states, modules, tags, and registry coverage." />
      <div className="mb-5 grid gap-4 md:grid-cols-4">
        {Object.entries(grouped).map(([module, count]) => (
          <MetricCard key={module} label={module.replace("-", " ")} value={count} icon={LayoutTemplate} />
        ))}
      </div>
      <div className="grid gap-3">
        {templateRegistry.map((template) => (
          <AdminTableCard key={`${template.module}-${template.templateKey}`} className="grid gap-4 lg:grid-cols-[1.2fr_0.75fr_0.5fr_0.45fr_1fr] lg:items-center">
            <div>
              <p className="font-semibold">{template.title}</p>
              <p className="break-all text-xs text-[var(--muted)]">{template.templateKey}</p>
            </div>
            <Badge variant="soft">{template.module}</Badge>
            <Badge variant={template.planRequired === "free" ? "outline" : "gold"}>{template.planRequired}</Badge>
            <Badge variant="outline">{usageByTemplate[`${template.module}-${template.templateKey}`] || 0} uses</Badge>
            <p className="text-sm text-[var(--muted)]">
              {template.category} · {template.tags.slice(0, 4).join(", ")}
              {template.isFeatured ? " · Featured" : ""}
              {template.isNew ? " · New" : ""}
            </p>
          </AdminTableCard>
        ))}
      </div>
    </div>
  );
}

export function AdminPublicPagesPage() {
  const { user } = useAuth();
  const { data, loading } = useAdminData();
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  async function action(slug: string, mode: "disable" | "enable") {
    try {
      await adminApiRequest(`/api/admin/public-pages/${slug}/${mode}`, user, { reason });
      setMessage(mode === "disable" ? "Public page disabled and logged." : "Public page re-enabled and logged.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Moderation action failed.");
    }
  }

  async function repair(page: PublicPageModeration) {
    try {
      await adminApiRequest("/api/dispatch/public/repair", user, { projectId: page.projectId });
      setMessage("Public mirror repaired from private Dispatch settings and published posts.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Public mirror repair failed.");
    }
  }
  return (
    <div>
      <AdminHeader eyebrow="Public pages" title="Dispatch moderation" description="Disable abusive public pages, re-enable reviewed pages, and inspect moderation state." />
      {message ? <Alert variant={message.includes("failed") ? "error" : "success"} className="mb-5">{message}</Alert> : null}
      <div className="mb-5 grid gap-3 rounded-[1.35rem] border border-[var(--border)] bg-white/42 p-4">
        <Label htmlFor="reason">Disable/review reason</Label>
        <Input id="reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Reason shown in admin logs" />
      </div>
      <AdminList loading={loading} emptyTitle="No public pages found">
        {data.publicPages.map((page) => {
          const seo = calculatePublicSeoScore(page, 0);
          return (
            <AdminTableCard key={page.publicSlug} className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr_0.75fr_0.9fr_auto] lg:items-center">
              <div>
                <p className="font-semibold">{page.projectName || page.publicSlug}</p>
                <p className="break-all text-sm text-[var(--muted)]">/launch/{page.publicSlug}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  SEO title {page.seoTitle ? "ready" : "missing"} · Description {page.seoDescription ? "ready" : "missing"}
                </p>
              </div>
              <Badge variant={page.isPublic ? "gold" : "outline"}>{page.isPublic ? "Public" : "Private"}</Badge>
              <Badge variant={page.disabledByAdmin ? "outline" : "soft"}>{page.disabledByAdmin ? "Disabled" : page.moderationStatus}</Badge>
              <div className="text-sm text-[var(--muted)]">
                <p className="font-semibold text-[var(--foreground)]">{seo.score}/100 · {seo.level}</p>
                <p>{page.viewCount + page.updatesViewCount} views · {page.shareCount} shares · {page.ctaClickCount} CTA</p>
                <p>{page.viewCount > 0 ? Math.round((page.ctaClickCount / Math.max(page.viewCount + page.updatesViewCount, 1)) * 1000) / 10 : 0}% CTA rate</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/launch/${page.publicSlug}`} target="_blank" className={buttonVariants({ variant: "secondary", size: "sm" })}>View</Link>
                <Button size="sm" variant="secondary" onClick={() => repair(page)}>Repair</Button>
                {page.disabledByAdmin ? <Button size="sm" onClick={() => action(page.publicSlug, "enable")}>Enable</Button> : <Button size="sm" variant="danger" onClick={() => action(page.publicSlug, "disable")}>Disable</Button>}
              </div>
            </AdminTableCard>
          );
        })}
      </AdminList>
    </div>
  );
}

export function AdminSupportPage() {
  const { data, loading } = useAdminData();
  return (
    <div>
      <AdminHeader eyebrow="Support" title="Support inbox" description="Review contact messages, open full message detail, update status, priority, and notes." />
      <AdminList loading={loading} emptyTitle="No support messages">
        {data.support.map((item) => (
          <AdminTableCard key={item.id} className="grid gap-4 lg:grid-cols-[1.3fr_0.8fr_0.8fr_auto] lg:items-center">
            <div><p className="font-semibold">{item.subject || item.category}</p><p className="break-all text-sm text-[var(--muted)]">{item.name} · {item.email}</p></div>
            <Badge variant={item.status === "Open" ? "gold" : "soft"}>{item.status}</Badge>
            <Badge variant="outline">{item.priority}</Badge>
            <Link href={`/admin/support/${item.id}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>Open</Link>
          </AdminTableCard>
        ))}
      </AdminList>
    </div>
  );
}

export function AdminFeedbackPage() {
  const { user } = useAuth();
  const { data, loading } = useAdminData();
  const [status, setStatus] = useState("all");
  const [module, setModule] = useState("all");
  const [category, setCategory] = useState("all");
  const [message, setMessage] = useState<string | null>(null);
  const feedback = data.betaFeedback.filter((item) =>
    (status === "all" || item.status === status)
    && (module === "all" || item.module === module)
    && (category === "all" || item.category === category)
  );

  async function updateFeedback(item: AdminBetaFeedback, nextStatus: string) {
    try {
      await adminApiRequest(`/api/admin/feedback/${item.id}/update`, user, { status: nextStatus, adminNotes: item.adminNotes || "" });
      setMessage("Beta feedback updated and logged.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Feedback update failed.");
    }
  }

  return (
    <div>
      <AdminHeader eyebrow="Beta feedback" title="Beta feedback inbox" description="Review logged-in beta feedback by module, category, rating, status, and current page path." />
      {message ? <Alert variant={message.includes("failed") ? "error" : "success"} className="mb-5">{message}</Alert> : null}
      <AdminFilters>
        <Select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All statuses</option>
          {betaFeedbackStatuses.map((item) => <option key={item}>{item}</option>)}
        </Select>
        <Select value={module} onChange={(event) => setModule(event.target.value)}>
          <option value="all">All modules</option>
          {betaFeedbackModules.map((item) => <option key={item}>{item}</option>)}
        </Select>
        <Select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">All categories</option>
          {betaFeedbackCategories.map((item) => <option key={item}>{item}</option>)}
        </Select>
      </AdminFilters>
      <AdminList loading={loading} emptyTitle="No beta feedback found">
        {feedback.map((item) => (
          <AdminTableCard key={item.id} className="grid gap-4 lg:grid-cols-[1.1fr_0.7fr_0.7fr_0.8fr_auto] lg:items-center">
            <div>
              <p className="font-semibold">{item.module} · {item.category}</p>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{item.message}</p>
              <p className="mt-2 break-all text-xs text-[var(--muted)]">{item.name} · {item.email} · {item.pagePath}</p>
            </div>
            <Badge variant={item.status === "New" ? "gold" : "soft"}>{item.status}</Badge>
            <Badge variant="outline">{item.rating ? `${item.rating}/5` : "No rating"}</Badge>
            <p className="text-xs text-[var(--muted)]">{formatFirestoreDate(item.createdAt, "recently")} · {item.userAgentCategory}</p>
            <div className="flex flex-wrap gap-2">
              {betaFeedbackStatuses.filter((next) => next !== item.status).slice(0, 3).map((next) => (
                <Button key={next} size="sm" variant="secondary" onClick={() => updateFeedback(item, next)}>
                  {next}
                </Button>
              ))}
            </div>
          </AdminTableCard>
        ))}
      </AdminList>
    </div>
  );
}

export function AdminSupportDetailPage({ messageId }: { messageId: string }) {
  const { data, loading } = useAdminData();
  const item = data.support.find((message) => message.id === messageId);
  if (loading) return <SkeletonCard />;
  if (!item) return <EmptyState icon={LifeBuoy} title="Support message not found" description="This message could not be loaded." />;

  return <AdminSupportDetailContent key={item.id} item={item} />;
}

function AdminSupportDetailContent({ item }: { item: SupportMessage }) {
  const { user } = useAuth();
  const [status, setStatus] = useState(item.status);
  const [priority, setPriority] = useState(item.priority);
  const [adminNotes, setAdminNotes] = useState(item.adminNotes);
  const [message, setMessage] = useState<string | null>(null);

  async function save() {
    try {
      await adminApiRequest(`/api/admin/support/${item.id}/update`, user, { status, priority, adminNotes });
      setMessage("Support message updated and logged.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Support update failed.");
    }
  }

  return (
    <div>
      <AdminHeader eyebrow="Support detail" title={item.subject || item.category} description="Read the full support message and update operational state." />
      {message ? <Alert variant={message.includes("failed") ? "error" : "success"} className="mb-5">{message}</Alert> : null}
      <div className="grid gap-5 lg:grid-cols-[1fr_0.75fr]">
        <Card><h3 className="font-display text-3xl font-semibold">Message</h3><div className="mt-5 grid gap-3"><InfoRow label="Name" value={item.name} /><InfoRow label="Email" value={item.email} /><InfoRow label="Category" value={item.category} /><p className="whitespace-pre-line rounded-2xl bg-white/48 p-4 text-sm leading-7">{item.message}</p></div></Card>
        <Card><h3 className="font-display text-3xl font-semibold">Admin state</h3><div className="mt-5 grid gap-3"><Label>Status</Label><Select value={status} onChange={(event) => setStatus(event.target.value as (typeof supportStatuses)[number])}>{supportStatuses.map((value) => <option key={value}>{value}</option>)}</Select><Label>Priority</Label><Select value={priority} onChange={(event) => setPriority(event.target.value as (typeof supportPriorities)[number])}>{supportPriorities.map((value) => <option key={value}>{value}</option>)}</Select><Label>Admin notes</Label><Textarea value={adminNotes} onChange={(event) => setAdminNotes(event.target.value)} /><Button onClick={save}>Save support update</Button></div></Card>
      </div>
    </div>
  );
}

export function AdminLogsPage() {
  const { data, loading } = useAdminData();
  return <GenericAdminList loading={loading} title="Admin logs" eyebrow="Audit trail" description="Review server-written admin action logs for plan changes, moderation, support, and account actions." icon={FileClock} items={data.logs.map((log) => ({ id: log.id, title: `${log.action} · ${log.actorEmail}`, detail: `${log.targetType}/${log.targetId} · ${log.description} · ${formatFirestoreDate(log.createdAt, "recently")}` }))} />;
}

export function AdminSettingsPage() {
  const { profile, user } = useAuth();
  const [diagnostics, setDiagnostics] = useState<{
    configured: boolean;
    initialized: boolean;
    ready: boolean;
    status: string;
    issues: string[];
    env: Record<string, boolean>;
  } | null>(null);
  const [environment, setEnvironment] = useState<EnvironmentDiagnostics | null>(null);
  const [diagnosticError, setDiagnosticError] = useState("");
  const [repairProjectId, setRepairProjectId] = useState("");
  const [repairMessage, setRepairMessage] = useState<string | null>(null);
  const [repairBusy, setRepairBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    const activeUser = user;
    let alive = true;

    async function loadDiagnostics() {
      try {
        const token = await activeUser.getIdToken();
        const response = await fetch("/api/admin/diagnostics/firebase", {
          headers: {
            authorization: `Bearer ${token}`
          }
        });
        const data = (await response.json().catch(() => ({}))) as {
          diagnostics?: typeof diagnostics;
          environment?: typeof environment;
          error?: string;
        };
        if (!alive) return;
        if (!response.ok) {
          setDiagnosticError(data.error || "Firebase Admin diagnostics could not be loaded.");
          return;
        }
        setDiagnostics(data.diagnostics || null);
        setEnvironment(data.environment || null);
      } catch (error) {
        if (alive) setDiagnosticError(error instanceof Error ? error.message : "Firebase Admin diagnostics could not be loaded.");
      }
    }

    void loadDiagnostics();
    return () => {
      alive = false;
    };
  }, [user]);

  async function repairProjectStats() {
    const projectId = repairProjectId.trim();
    if (!projectId) {
      setRepairMessage("Add a project ID before running repair.");
      return;
    }

    setRepairBusy(true);
    setRepairMessage(null);
    try {
      const data = await adminApiRequest(`/api/projects/${projectId}/repair-stats`, user, {});
      const payload = data as { data?: { checklistItems?: number; readinessScore?: number; latestAuditId?: string } };
      setRepairMessage(
        `Project repaired: ${payload.data?.checklistItems ?? 0} checklist items, readiness ${payload.data?.readinessScore ?? 0}%, latest audit ${payload.data?.latestAuditId || "none"}.`
      );
    } catch (error) {
      setRepairMessage(error instanceof Error ? error.message : "Project repair failed.");
    } finally {
      setRepairBusy(false);
    }
  }

  return (
    <div>
      <AdminHeader eyebrow="Settings" title="Admin configuration" description="Review role setup and operational configuration for LaunchForge Admin." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card><h3 className="font-display text-3xl font-semibold">Current admin</h3><div className="mt-5 grid gap-3"><InfoRow label="Email" value={profile?.email || ""} /><InfoRow label="Role" value={profile?.role || "user"} /><InfoRow label="Account status" value={profile?.accountStatus || "active"} /></div></Card>
        <Card><h3 className="font-display text-3xl font-semibold">Initial owner setup</h3><p className="mt-4 text-sm leading-7 text-[var(--muted)]">Set the first owner manually in Firestore: <span className="font-semibold text-[var(--foreground)]">users/{"{yourUid}"}.role = owner</span>. Do not add public role promotion in Phase 12.</p><p className="mt-3 text-sm leading-7 text-[var(--muted)]">Admin API writes require Firebase Admin env vars and verify the requester role server-side.</p><p className="mt-3 rounded-2xl border border-[rgba(185,155,85,0.24)] bg-[rgba(236,215,163,0.18)] px-4 py-3 text-sm font-semibold text-[var(--gold-deep)]">LaunchForge {brand.version}</p></Card>
        <Card className="lg:col-span-2">
          <h3 className="font-display text-3xl font-semibold">Firebase Admin diagnostics</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            This verifies whether server-side operations such as website audits and Dispatch mirror sync can use Firebase Admin. Secret values are never shown.
          </p>
          {diagnosticError ? <Alert variant="warning" className="mt-4">{diagnosticError}</Alert> : null}
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <InfoRow label="Firebase Admin configured" value={diagnostics?.configured ? "Yes" : "No"} />
            <InfoRow label="Admin initialized" value={diagnostics?.initialized ? "Yes" : "No"} />
            <InfoRow label="Audit API ready" value={diagnostics?.ready ? "Yes" : "No"} />
            <InfoRow label="Status" value={diagnostics?.status || "Checking"} />
          </div>
          <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white/48 p-4">
            <p className="text-sm font-semibold text-[var(--foreground)]">Missing or invalid labels</p>
            <p className="mt-2 break-words text-sm text-[var(--muted)]">
              {diagnostics?.issues.length ? diagnostics.issues.join(", ") : "No diagnostic issues reported."}
            </p>
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <h3 className="font-display text-3xl font-semibold">Environment readiness</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            Required variable presence is shown by feature area. Values and secrets are never returned to the browser.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {environment ? (
              <>
                <EnvGroupCard group={environment.firebaseClient} />
                <EnvGroupCard group={environment.firebaseAdmin} />
                <EnvGroupCard group={environment.razorpay} />
                <EnvGroupCard group={environment.app} />
              </>
            ) : (
              <p className="text-sm text-[var(--muted)]">Environment diagnostics are loading.</p>
            )}
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <h3 className="font-display text-3xl font-semibold">Owner repair tools</h3>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            Repair actions recompute derived summaries from private source documents. They do not delete user data and should be used after interrupted saves or support reports.
          </p>
          {repairMessage ? <Alert variant={repairMessage.toLowerCase().includes("failed") || repairMessage.toLowerCase().includes("access") ? "error" : "success"} className="mt-4">{repairMessage}</Alert> : null}
          <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
            <div className="grid gap-2">
              <Label htmlFor="repairProjectId">Project ID</Label>
              <Input id="repairProjectId" value={repairProjectId} onChange={(event) => setRepairProjectId(event.target.value)} placeholder="projects/{projectId}" />
            </div>
            <Button onClick={repairProjectStats} disabled={repairBusy}>
              {repairBusy ? "Repairing..." : "Repair stats"}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function GenericAdminList({ loading, title, eyebrow, description, icon: Icon, items }: { loading: boolean; title: string; eyebrow: string; description: string; icon: LucideIcon; items: { id: string; title: string; detail: string }[] }) {
  return (
    <div>
      <AdminHeader eyebrow={eyebrow} title={title} description={description} />
      <AdminList loading={loading} emptyTitle={`No ${title.toLowerCase()} found`}>
        {items.map((item) => (
          <AdminTableCard key={item.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[rgba(236,215,163,0.28)] text-[var(--gold-deep)]"><Icon className="h-4 w-4" aria-hidden="true" /></span>
              <div className="min-w-0"><p className="break-words font-semibold">{item.title}</p><p className="mt-1 break-all text-sm text-[var(--muted)]">{item.detail}</p></div>
            </div>
          </AdminTableCard>
        ))}
      </AdminList>
    </div>
  );
}
