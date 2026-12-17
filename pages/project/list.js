const { projects } = require("../../utils/mock")
const { can, getScopeText } = require("../../utils/permission")

const tabs = ["全部", "施工中", "待验收", "整改中", "待同步"]

const demoProjectMap = {
  p1: {
    title: "样板间 A 108m² 装修代卖",
    owner: "业主甲",
    manager: "经理甲",
    status: "施工中",
    nodeStatus: "水电验收",
    stage: "水电",
    progress: 40,
    payDate: "05-30",
    photos: "18",
    budget: "10万",
    tagText: "green",
    cover: "/assets/project-covers/cover-1.png"
  },
  p2: {
    title: "样板间 B 86m² 装修代卖",
    owner: "业主乙",
    manager: "经理乙",
    status: "待验收",
    nodeStatus: "油漆验收",
    stage: "油漆",
    progress: 85,
    payDate: "05-25",
    photos: "26",
    budget: "8万",
    tagText: "orange",
    cover: "/assets/project-covers/cover-2.png"
  },
  p3: {
    title: "样板间 C 96m² 装修代卖",
    owner: "业主丙",
    manager: "经理丙",
    status: "施工中",
    nodeStatus: "木工",
    stage: "木工",
    progress: 45,
    payDate: "06-10",
    photos: "12",
    budget: "9万",
    tagText: "green",
    cover: "/assets/project-covers/cover-3.png"
  },
  p4: {
    title: "样板间 D 72m² 装修代卖",
    owner: "业主丁",
    manager: "经理丁",
    status: "整改中",
    nodeStatus: "水电整改",
    stage: "水电整改",
    progress: 30,
    payDate: "06-18",
    photos: "14",
    budget: "7万",
    tagText: "red",
    cover: "/assets/project-covers/cover-4.png"
  }
}

function decorate(project, index) {
  const fixed = demoProjectMap[project.id] || demoProjectMap.p1
  return {
    id: project.id || `p${index + 1}`,
    code: project.code || `SAMPLE-0${index + 1}`,
    ...fixed
  }
}

function filterProjects(active, source) {
  if (active.indexOf("待同步") === 0) return source.filter(item => item.nodeStatus.indexOf("同步") >= 0)
  if (active.indexOf("待验收") === 0) return source.filter(item => item.status === "待验收" || item.nodeStatus.indexOf("验收") >= 0)
  if (active.indexOf("施工中") === 0) return source.filter(item => item.status === "施工中")
  if (active.indexOf("整改中") === 0) return source.filter(item => item.status === "整改中")
  return source
}

function scopeProjects(role, source) {
  if (role === "owner") return source.slice(0, 1)
  if (role === "crew_worker") return source.slice(0, 1)
  if (role === "construction_supervisor") return source.slice(0, 2)
  if (role === "worker") return source.slice(0, 2)
  if (role === "project_manager") return source.slice(0, 4)
  return source
}

Page({
  data: {
    tabs,
    active: "全部",
    keyword: "",
    projects: [],
    role: "project_manager",
    roleName: "项目经理",
    scopeText: "本人负责项目",
    canView: true,
    permissions: {
      viewCost: false
    }
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    const canView = can(role, "viewProjectList")
    this.setData({
      role,
      roleName: app.globalData.roleName || "项目经理",
      scopeText: getScopeText(role),
      canView,
      permissions: {
        viewCost: can(role, "viewCost")
      }
    })
    this.applyFilter(this.data.active, this.data.keyword)
  },
  getVisibleProjects() {
    const list = projects.map(decorate)
    if (!list.find(item => item.id === "p4")) {
      list.push({ id: "p4", code: "SAMPLE-04", ...demoProjectMap.p4 })
    }
    return scopeProjects(this.data.role, list)
  },
  applyFilter(active = this.data.active, keyword = this.data.keyword) {
    const text = (keyword || "").trim()
    const filtered = filterProjects(active, this.getVisibleProjects()).filter(item => {
      if (!text) return true
      return `${item.title}${item.code}${item.owner}${item.manager}${item.stage}${item.status}`.includes(text)
    })
    this.setData({ active, keyword, projects: filtered })
  },
  changeTab(e) {
    this.applyFilter(e.currentTarget.dataset.tab, this.data.keyword)
  },
  onSearch(e) {
    this.applyFilter(this.data.active, e.detail.value)
  },
  clearSearch() {
    this.applyFilter(this.data.active, "")
  },
  showFilter() {
    wx.showToast({ title: "筛选面板待接入", icon: "none" })
  },
  goDetail(e) {
    if (!this.data.canView) {
      wx.showToast({ title: "当前角色无项目权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/project/detail?id=${e.currentTarget.dataset.id}` })
  }
})
