// Central permission matrix for the mini program.
// Backend can map login users to these role codes, then frontend uses can(role, action)
// to decide whether a page entry, field, or operation button should be visible.
const roleGroups = {
  managers: [
    "hq_admin",
    "operations_reviewer",
    "commercial_lead",
    "commercial_reviewer",
    "district_lead",
    "store_manager"
  ],
  sales: ["agent"],
  delivery: ["project_manager"],
  supervision: ["construction_supervisor"],
  workers: ["worker"],
  crew: ["crew_worker"],
  owners: ["owner"]
}

const roleHomeShortcuts = {
  hq_admin: ["project", "approval", "dashboard", "message"],
  operations_reviewer: ["project", "approval", "dashboard", "message"],
  commercial_lead: ["project", "approval", "dashboard", "message"],
  commercial_reviewer: ["project", "approval", "dashboard", "message"],
  district_lead: ["project", "approval", "dashboard", "message"],
  store_manager: ["project", "approval", "dashboard", "message"],
  agent: ["project", "approval", "dashboard", "message"],
  project_manager: ["project", "approval", "message"],
  construction_supervisor: ["project", "message"],
  worker: ["project", "approval", "message"],
  crew_worker: ["project", "message"],
  // owner: ["project", "message"]
}

const scopeMap = {
  hq_admin: "全公司",
  operations_reviewer: "所属运营组",
  commercial_lead: "所属商务组",
  commercial_reviewer: "授权商务组/区域",
  district_lead: "所属区域",
  store_manager: "本门店",
  agent: "本人参与销售项目",
  project_manager: "本人负责项目",
  construction_supervisor: "本人巡检项目",
  worker: "本施工队负责项目",
  crew_worker: "本人节点任务",
  owner: "本人房源"
}

function inGroup(role, groupName) {
  return (roleGroups[groupName] || []).includes(role)
}

function can(role, action) {
  const isManager = inGroup(role, "managers")
  const isHq = role === "hq_admin"
  const isAgent = inGroup(role, "sales")
  const isProjectManager = inGroup(role, "delivery")
  const isSupervisor = inGroup(role, "supervision")
  const isWorker = inGroup(role, "workers")
  const isCrew = inGroup(role, "crew")
  // Owner role is temporarily disabled until the owner-facing scope is confirmed.
  // Keep the role definition above for future activation, but do not expose owner
  // project pages or public progress views in the current trial version.
  const isOwner = false
  const canSeeProjectWork = isManager || isAgent || isProjectManager || isSupervisor || isWorker

  // HQ is the test and audit super-role requested by the business side:
  // it can see all data and all operation buttons, including cost and sync.
  if (isHq) return true

  const rules = {
    // Home/project-level entries.
    viewProject: isManager || isAgent || isProjectManager || isSupervisor || isWorker || isCrew || isOwner,
    viewProjectList: isManager || isAgent || isProjectManager || isSupervisor || isWorker || isCrew || isOwner,
    viewProjectReceive: isManager || isAgent || isProjectManager || isWorker,
    viewDashboard: isManager || isAgent,

    // Approval and dispatch flow: managers approve, project manager owns dispatch.
    approveApplication: isManager || isProjectManager,
    assignCrew: isProjectManager,
    acceptProject: isProjectManager,
    acceptConstructionDispatch: isWorker,
    manageCrew: isWorker,

    // Construction execution: construction team and crew can upload/update;
    // project manager/supervisor are responsible for acceptance.
    viewNodeList: canSeeProjectWork || isCrew,
    uploadNodePhoto: isWorker || isCrew,
    updateNodeProgress: isWorker || isCrew,
    submitNodeForAcceptance: isWorker,
    reviewAcceptance: isProjectManager || isSupervisor,

    // Construction process content used by both internal tracking and public sync.
    viewConstructionLog: canSeeProjectWork || isCrew,
    editConstructionLog: isWorker || isCrew,

    viewPhotoArchive: canSeeProjectWork,
    uploadArchivePhoto: isWorker || isCrew,

    // Site quality loop: supervisor starts inspection/rectification,
    // construction team submits result, PM/supervisor closes the loop.
    viewInspection: isProjectManager || isSupervisor,
    createInspection: isSupervisor,

    viewRectification: isManager || isAgent || isProjectManager || isSupervisor || isWorker,
    createRectification: isSupervisor,
    submitRectification: isWorker,
    reviewRectification: isProjectManager || isSupervisor,

    viewMaterial: isHq || isProjectManager || isSupervisor || isWorker,
    confirmMaterial: isProjectManager || isSupervisor,

    // Budget/cost fields are sensitive. Aside from HQ's super-role override,
    // only project managers can view them in the current permission plan.
    viewCost: isProjectManager,
    editCost: isProjectManager,

    viewDelivery: isManager || isAgent || isProjectManager || isSupervisor,
    confirmDelivery: isProjectManager || isSupervisor,
    // Sync can be submitted repeatedly. PM/supervisor decide which timeline
    // assets are visible on the demo listing after each content update.
    syncShowcase: isProjectManager || isSupervisor,

    viewSalesMaterial: isManager || isAgent || isProjectManager,
    editSalesMaterial: isAgent || isProjectManager,

    viewOwnerProgress: isManager || isAgent || isProjectManager || isSupervisor || isOwner
  }

  return Boolean(rules[action])
}

function getHomeShortcutKeys(role) {
  if (role === "owner") return []
  return roleHomeShortcuts[role] || roleHomeShortcuts.project_manager
}

function getScopeText(role) {
  return scopeMap[role] || "本人相关数据"
}

module.exports = {
  roleGroups,
  can,
  getHomeShortcutKeys,
  getScopeText
}
