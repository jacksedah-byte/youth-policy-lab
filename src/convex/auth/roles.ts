/**
 * Institutional roles and permissions.
 *
 * The permission map is shared by the Convex backend (enforcement) and the
 * React admin interface (what to show). The backend is the source of truth:
 * every mutation re-checks the caller's permission, so hiding a button never
 * substitutes for authorisation.
 */

export const INSTITUTIONAL_ROLES = [
  "super_admin",
  "executive_admin",
  "research_director",
  "researcher",
  "editor",
  "events_admin",
  "partnerships_admin",
  "data_admin",
  "fellowship_admin",
  "viewer",
] as const;

export type InstitutionalRole = (typeof INSTITUTIONAL_ROLES)[number];

export const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Administrator",
  executive_admin: "Executive Administrator",
  research_director: "Research Director",
  researcher: "Researcher",
  editor: "Editor",
  events_admin: "Events Administrator",
  partnerships_admin: "Partnerships Administrator",
  data_admin: "Data Administrator",
  fellowship_admin: "Fellowship Administrator",
  viewer: "Viewer",
  admin: "Super Administrator",
  member: "Researcher",
  user: "Viewer",
};

export const PERMISSIONS = {
  publicationsManage: "publications.manage",
  publicationsApprove: "publications.approve",
  articlesManage: "articles.manage",
  articlesApprove: "articles.approve",
  peopleManage: "people.manage",
  projectsManage: "projects.manage",
  eventsManage: "events.manage",
  opportunitiesManage: "opportunities.manage",
  applicationsManage: "applications.manage",
  enquiriesManage: "enquiries.manage",
  observatoryManage: "observatory.manage",
  subscribersView: "subscribers.view",
  partnersManage: "partners.manage",
  usersManage: "users.manage",
  auditView: "audit.view",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const ALL: Permission[] = Object.values(PERMISSIONS);

const VIEWER: Permission[] = [];

const RESEARCHER: Permission[] = [
  PERMISSIONS.publicationsManage,
  PERMISSIONS.articlesManage,
  PERMISSIONS.projectsManage,
];

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  super_admin: ALL,
  executive_admin: [
    PERMISSIONS.publicationsApprove,
    PERMISSIONS.articlesApprove,
    PERMISSIONS.peopleManage,
    PERMISSIONS.projectsManage,
    PERMISSIONS.eventsManage,
    PERMISSIONS.partnersManage,
    PERMISSIONS.enquiriesManage,
    PERMISSIONS.auditView,
  ],
  research_director: [
    PERMISSIONS.publicationsManage,
    PERMISSIONS.publicationsApprove,
    PERMISSIONS.articlesManage,
    PERMISSIONS.peopleManage,
    PERMISSIONS.projectsManage,
    PERMISSIONS.eventsManage,
    PERMISSIONS.observatoryManage,
  ],
  researcher: RESEARCHER,
  editor: [PERMISSIONS.articlesManage, PERMISSIONS.articlesApprove],
  events_admin: [PERMISSIONS.eventsManage],
  partnerships_admin: [PERMISSIONS.partnersManage, PERMISSIONS.enquiriesManage],
  data_admin: [PERMISSIONS.observatoryManage, PERMISSIONS.projectsManage],
  fellowship_admin: [PERMISSIONS.opportunitiesManage, PERMISSIONS.applicationsManage],
  viewer: VIEWER,
  admin: ALL,
  member: RESEARCHER,
  user: VIEWER,
};

export function permissionsForRole(role: string | undefined): Permission[] {
  if (!role) return [];
  return ROLE_PERMISSIONS[role] ?? [];
}

export function hasPermission(role: string | undefined, permission: Permission): boolean {
  return permissionsForRole(role).includes(permission);
}

export function isInstitutionalRole(role: string | undefined): role is InstitutionalRole {
  return !!role && (INSTITUTIONAL_ROLES as readonly string[]).includes(role);
}

/** Roles that may see the retired briefings/watchlist tools. */
export function isLegacyAdmin(role: string | undefined): boolean {
  return role === "admin" || role === "super_admin";
}
