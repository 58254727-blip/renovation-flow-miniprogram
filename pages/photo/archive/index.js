const { projects } = require("../../../utils/mock")
const { can } = require("../../../utils/permission")

const albums = [
  { id: "m1", node: "量房评估", stage: "施工前", mediaType: "panorama", typeLabel: "全景", countText: "1条URL", owner: "项目经理", status: "已归档", statusClass: "green", syncStatus: "可同步", cover: "户型全景" },
  { id: "m2", node: "拆改工程", stage: "施工中", mediaType: "video", typeLabel: "视频", countText: "3个", owner: "施工队", status: "已归档", statusClass: "green", syncStatus: "内审中", cover: "拆改过程" },
  { id: "m3", node: "水电工程", stage: "隐蔽工程", mediaType: "image", typeLabel: "图片", countText: "18张", owner: "施工队", status: "待验收", statusClass: "orange", syncStatus: "可同步", cover: "水压测试" },
  { id: "m4", node: "瓦工工程", stage: "整改", mediaType: "image", typeLabel: "图片", countText: "3张", owner: "施工队", status: "待复验", statusClass: "orange", syncStatus: "不可同步", cover: "闭水试验" },
  { id: "m5", node: "竣工验收", stage: "完工", mediaType: "panorama", typeLabel: "全景", countText: "2条URL", owner: "施工监理", status: "待补充", statusClass: "gray", syncStatus: "待确认", cover: "全屋全景" },
  { id: "m6", node: "同步展示端", stage: "可同步", mediaType: "video", typeLabel: "视频", countText: "2个", owner: "经纪人", status: "待处理", statusClass: "orange", syncStatus: "可同步", cover: "客厅成片" },
  { id: "m7", node: "销售资料", stage: "可同步", mediaType: "image", typeLabel: "图片", countText: "8张", owner: "项目经理", status: "已归档", statusClass: "green", syncStatus: "已同步", cover: "成片精选" }
]

Page({
  data: {
    project: projects[0],
    roleName: "项目经理",
    canView: false,
    canViewDelivery: false,
    canUpload: false,
    canSync: false,
    active: "全部",
    tabs: ["全部", "图片", "视频", "全景", "隐蔽工程", "整改", "可同步"],
    albums,
    shownAlbums: albums,
    stats: {
      total: 37,
      images: 29,
      videos: 5,
      panoramas: 3
    }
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
      canView: can(role, "viewPhotoArchive"),
      canViewDelivery: can(role, "viewDelivery"),
      canUpload: can(role, "uploadArchivePhoto"),
      canSync: can(role, "syncShowcase")
    })
  },
  changeTab(e) {
    if (!this.data.canView) return
    const active = e.currentTarget.dataset.tab
    const typeMap = { 图片: "image", 视频: "video", 全景: "panorama" }
    let shownAlbums = albums
    if (typeMap[active]) {
      shownAlbums = albums.filter(item => item.mediaType === typeMap[active])
    } else if (active !== "全部") {
      shownAlbums = albums.filter(item => item.stage === active || item.syncStatus === active)
    }
    this.setData({ active, shownAlbums })
  },
  upload() {
    if (!this.data.canUpload) {
      wx.showToast({ title: "当前角色只能查看资料", icon: "none" })
      return
    }
    wx.showToast({ title: "试用版：支持图片、视频、全景URL", icon: "none" })
  },
  goNode(e) {
    if (!this.data.canView) {
      wx.showToast({ title: "当前角色无资料归档权限", icon: "none" })
      return
    }
    const examples = {m1: "p1-4", m3: "p2-1", m4: "p3-3", m5: "p4-4", m6: "p2-7", m7: "p4-3"}
    const asset = examples[e.currentTarget.dataset.id]
    if (!asset) return wx.showToast({title: "暂无演示素材", icon: "none"})
    wx.navigateTo({ url: "/pages/asset/detail/index?id=" + this.data.project.id + "&asset=" + asset })
  },
  goDelivery() {
    if (!this.data.canViewDelivery) {
      wx.showToast({ title: "当前角色无交付确认权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/delivery/index?id=${this.data.project.id}` })
  },
  goSyncAssets() {
    if (!this.data.canSync) {
      wx.showToast({ title: "当前角色无同步权限", icon: "none" })
      return
    }
    wx.navigateTo({ url: `/pages/sync/confirm/index?id=${this.data.project.id}` })
  }
})
