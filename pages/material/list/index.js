const { projects } = require("../../../utils/mock")
const { can } = require("../../../utils/permission")

const materials = [
  { id: "m1", category: "水电", name: "阻燃线管", brand: "示例牌 A", spec: "PVC 20mm", qty: "180米", amount: "¥2,000", status: "已确认" },
  { id: "m2", category: "水电", name: "强电电线", brand: "示例牌 B", spec: "2.5平方", qty: "9卷", amount: "¥3,000", status: "已确认" },
  { id: "m3", category: "瓦工", name: "防水涂料", brand: "示例牌 C", spec: "K11", qty: "6桶", amount: "¥2,000", status: "待确认" },
  { id: "m4", category: "木工", name: "生态板", brand: "示例牌 D", spec: "E0级", qty: "18张", amount: "¥4,000", status: "待补图" },
  { id: "m5", category: "油漆", name: "乳胶漆", brand: "示例牌 E", spec: "内墙通用型", qty: "8桶", amount: "¥3,000", status: "待确认" }
]

function getStats(list) {
  return {
    total: list.length,
    confirmed: list.filter(item => item.status === "已确认").length,
    pending: list.filter(item => item.status !== "已确认").length,
    amount: "¥14,000"
  }
}

Page({
  data: {
    project: projects[0],
    roleName: "项目经理",
    canView: false,
    canViewCost: false,
    canConfirm: false,
    materials,
    stats: getStats(materials),
    tabs: ["全部", "水电", "瓦工", "木工", "油漆"],
    active: "全部",
    shownMaterials: materials
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    this.setData({ project })
  },
  onShow() {
    const app = getApp()
    const role = app.globalData.role || "project_manager"
    this.setData({
      roleName: app.globalData.roleName || "项目经理",
      canView: can(role, "viewMaterial"),
      canViewCost: can(role, "viewCost"),
      canConfirm: can(role, "confirmMaterial")
    })
  },
  changeTab(e) {
    if (!this.data.canView) return
    const active = e.currentTarget.dataset.tab
    const shownMaterials = active === "全部" ? this.data.materials : this.data.materials.filter(item => item.category === active)
    this.setData({ active, shownMaterials })
  },
  confirmItem(e) {
    if (!this.data.canView) {
      wx.showToast({ title: "当前角色无材料清单权限", icon: "none" })
      return
    }
    if (!this.data.canConfirm) {
      wx.showToast({ title: "当前角色只能查看材料", icon: "none" })
      return
    }
    const id = e.currentTarget.dataset.id
    const materials = this.data.materials.map(item => item.id === id ? { ...item, status: "已确认" } : item)
    const shownMaterials = this.data.active === "全部" ? materials : materials.filter(item => item.category === this.data.active)
    this.setData({ materials, shownMaterials, stats: getStats(materials) })
  },
  goDelivery() {
    if (!can(getApp().globalData.role || "project_manager", "viewDelivery")) {
      wx.showToast({ title: "当前角色无交付确认权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/delivery/index?id=${this.data.project.id}` })
  }
})
