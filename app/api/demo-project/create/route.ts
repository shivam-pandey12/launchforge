import { FieldValue } from "firebase-admin/firestore";
import { checklistTemplates } from "@/lib/checklists/templates";
import { calculateChecklistStats } from "@/lib/checklists/scoring";
import { calculateBrandCompletion } from "@/lib/brand-vault/scoring";
import type { BrandVaultFormValues } from "@/lib/brand-vault/types";
import { generatePublicSlug } from "@/lib/slug";
import { getAdminDb, verifyFirebaseIdToken } from "@/lib/firebase/admin";

function timestamp() {
  return FieldValue.serverTimestamp();
}

function demoChecklistItems(projectId: string, ownerId: string) {
  return checklistTemplates
    .filter((item) => !item.applicableProjectTypes || item.applicableProjectTypes.includes("SaaS") || item.applicableProjectTypes.includes("Website"))
    .sort((a, b) => a.order - b.order)
    .slice(0, 24)
    .map((item, index) => ({
      ...item,
      id: "",
      projectId,
      ownerId,
      completed: index < 7,
      completedAt: index < 7 ? null : null,
      createdAt: null,
      updatedAt: null,
      source: "template" as const,
      applicableProjectTypes: undefined
    }));
}

export async function POST(request: Request) {
  try {
    const token = await verifyFirebaseIdToken(request.headers.get("authorization"));
    const db = getAdminDb();
    const existing = await db
      .collection("projects")
      .where("ownerId", "==", token.uid)
      .where("demoProject", "==", true)
      .limit(1)
      .get();

    if (!existing.empty) {
      const projectId = existing.docs[0].id;
      await db.collection("users").doc(token.uid).set({
        demoProjectCreated: true,
        betaWelcomeSeen: true,
        onboardingStep: 2,
        updatedAt: timestamp()
      }, { merge: true });
      return Response.json({ ok: true, projectId, existing: true });
    }

    const userSnapshot = await db.collection("users").doc(token.uid).get();
    const workspaceId = String(userSnapshot.data()?.activeWorkspaceId || userSnapshot.data()?.defaultWorkspaceId || "");
    const projectRef = db.collection("projects").doc();
    const projectId = projectRef.id;
    const ownerId = token.uid;
    const checklist = demoChecklistItems(projectId, ownerId);
    const stats = calculateChecklistStats(checklist);
    const brandProfile: BrandVaultFormValues = {
      projectId,
      ownerId,
      logoUrl: "",
      primaryColor: "#11100D",
      secondaryColor: "#F7F1E6",
      accentColor: "#D6B76A",
      backgroundColor: "#FFF8EC",
      textColor: "#111111",
      typographyStyle: "Premium Mixed",
      visualStyle: "Ivory Premium",
      brandTone: "Premium",
      defaultCta: "Visit project",
      defaultHashtags: ["launchday", "indiebuilder", "buildinpublic"],
      socialLinks: {
        website: "",
        instagram: "",
        youtube: "",
        x: "",
        linkedin: "",
        github: "",
        productHunt: "",
        discord: "",
        supportEmail: ""
      },
      screenshots: [],
      taglineVariants: ["A sample project to explore LaunchForge."],
      longDescription: "Use this demo project to test Launch Radar, Brand Vault, Captions, Launch Studio, Dispatch, Audits, and Launch Health.",
      brandNotes: "Demo profile for learning the LaunchForge beta workflow."
    };
    const brandCompletion = calculateBrandCompletion(brandProfile);
    const captionRef = projectRef.collection("captions").doc();
    const designRef = projectRef.collection("launchDesigns").doc();
    const dispatchRef = projectRef.collection("dispatchPosts").doc();
    const batch = db.batch();

    batch.set(projectRef, {
      id: projectId,
      ownerId,
      workspaceId,
      projectAccessMode: "workspace",
      collaborators: [],
      lastCollaborationAt: null,
      requiresApprovalBeforePublish: false,
      projectName: "Demo Launch Project",
      projectType: "SaaS",
      tagline: "A sample project to explore LaunchForge.",
      description: "Use this demo project to test Launch Radar, Brand Vault, Captions, Launch Studio, Dispatch, Audits, and Launch Health.",
      websiteUrl: "",
      launchDate: "",
      audience: "Indie builders exploring LaunchForge",
      status: "Pre-launch",
      logoUrl: "",
      brandColors: [],
      socialLinks: [],
      createdAt: timestamp(),
      updatedAt: timestamp(),
      archivedAt: null,
      isArchived: false,
      publicSlug: generatePublicSlug("Demo Launch Project"),
      launchReadinessScore: stats.readinessScore,
      checklistCompletedCount: stats.completedCount,
      checklistTotalCount: stats.totalCount,
      checklistRequiredTotal: stats.requiredTotal,
      checklistRequiredCompleted: stats.requiredCompleted,
      checklistCriticalMissingCount: stats.criticalMissingCount,
      checklistLastUpdatedAt: timestamp(),
      latestAuditId: "",
      latestAuditScore: 0,
      latestAuditLevel: "Poor",
      latestAuditAt: null,
      latestAuditStatus: "",
      latestAuditCriticalIssues: 0,
      latestAuditUrl: "",
      demoProject: true,
      createdFromDemo: true
    });

    checklist.forEach((item) => {
      const itemRef = projectRef.collection("checklistItems").doc();
      batch.set(itemRef, {
        id: itemRef.id,
        projectId,
        ownerId,
        templateKey: item.templateKey,
        title: item.title,
        description: item.description,
        category: item.category,
        points: item.points,
        required: item.required,
        critical: item.critical,
        difficulty: item.difficulty,
        estimatedTime: item.estimatedTime,
        helpText: item.helpText,
        howToComplete: item.howToComplete,
        completed: item.completed,
        completedAt: item.completed ? timestamp() : null,
        createdAt: timestamp(),
        updatedAt: timestamp(),
        order: item.order,
        phase: item.phase,
        source: "template"
      });
    });

    batch.set(projectRef.collection("brandVault").doc("profile"), {
      ...brandProfile,
      ...brandCompletion,
      createdAt: timestamp(),
      updatedAt: timestamp()
    });

    batch.set(captionRef, {
      id: captionRef.id,
      projectId,
      ownerId,
      title: "Demo launch announcement",
      captionType: "Launch Announcement",
      platform: "LinkedIn",
      tone: "Premium",
      templateKey: "classic-launch-announcement",
      content: "Demo Launch Project is getting ready.\n\nA sample project to explore LaunchForge.\n\nUse this demo to try Launch Radar, Brand Vault, captions, launch graphics, Dispatch drafts, and Launch Health before creating your real launch project.",
      variables: {
        headline: "Demo Launch Project is getting ready.",
        projectName: "Demo Launch Project",
        tagline: "A sample project to explore LaunchForge.",
        audience: "indie builders",
        launchDate: "",
        featureOne: "Launch-ready checklist",
        featureTwo: "Reusable launch copy",
        featureThree: "Clean readiness report",
        updateSummary: "",
        version: "",
        cta: "Visit project",
        link: "",
        customNote: "This is sample copy for learning the beta workflow."
      },
      hashtags: ["launchday", "indiebuilder", "buildinpublic"],
      status: "Saved",
      copiedCount: 0,
      createdAt: timestamp(),
      updatedAt: timestamp(),
      lastCopiedAt: null
    });

    batch.set(designRef, {
      id: designRef.id,
      projectId,
      ownerId,
      title: "Demo launch card",
      designType: "Launch Announcement",
      format: "Instagram Square",
      customWidth: 1080,
      customHeight: 1080,
      templateKey: "ivory-launch",
      status: "Saved",
      content: {
        headline: "Demo Launch Project",
        subheading: "A sample project to explore LaunchForge.",
        body: "Try the launch workflow before creating your real project.",
        featureOne: "Launch Radar",
        featureTwo: "Brand Vault",
        featureThree: "Dispatch draft",
        cta: "Visit project",
        url: "",
        badgeText: "Beta demo",
        footerText: "Prepared with LaunchForge",
        captionExcerpt: "Demo Launch Project is getting ready."
      },
      style: {
        primaryColor: "#11100D",
        secondaryColor: "#F7F1E6",
        accentColor: "#D6B76A",
        backgroundColor: "#FFF8EC",
        textColor: "#111111",
        layoutStyle: "Editorial",
        visualStyle: "Ivory Premium",
        typographyStyle: "Premium Mixed",
        brandTone: "Premium",
        backgroundPattern: "Subtle Grid",
        borderStyle: "Soft"
      },
      assets: {
        logoUrl: "",
        screenshotUrl: "",
        backgroundImageUrl: "",
        iconUrl: ""
      },
      linkedCaptionId: captionRef.id,
      exportedCount: 0,
      createdAt: timestamp(),
      updatedAt: timestamp(),
      lastExportedAt: null
    });

    batch.set(dispatchRef, {
      id: dispatchRef.id,
      projectId,
      ownerId,
      title: "Demo beta update",
      slug: "demo-beta-update",
      summary: "A private sample update draft for exploring Dispatch.",
      content: "This demo update is private by default. Use it to learn how Dispatch drafts become public-safe launch updates when you choose to publish.",
      updateType: "Announcement",
      status: "Draft",
      version: "",
      tags: ["demo", "beta"],
      coverImageUrl: "",
      linkedCaptionId: captionRef.id,
      linkedDesignId: designRef.id,
      featured: false,
      pinned: false,
      publishedAt: null,
      createdAt: timestamp(),
      updatedAt: timestamp(),
      archivedAt: null,
      viewCount: 0,
      shareCount: 0
    });

    batch.set(db.collection("users").doc(ownerId), {
      demoProjectCreated: true,
      betaWelcomeSeen: true,
      onboardingStep: 2,
      updatedAt: timestamp()
    }, { merge: true });

    await batch.commit();

    return Response.json({ ok: true, projectId, existing: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create demo project.";
    const status = message === "AUTH_REQUIRED" ? 401 : 400;
    return Response.json({ ok: false, error: message }, { status });
  }
}
