const { projects } = require("../../utils/mock")
const { can } = require("../../utils/permission")

Page({
  data: {
    project: projects[0],
    roleName: "施工监理",
    canCreate: false,
    result: "normal",
    records: [
      { id: "i1", node: "水电工程", inspector: "监理甲", time: "04-28 10:30", result: "发现问题", desc: "厨房水管固定间距需调整" },
      { id: "i2", node: "拆改工程", inspector: "监理甲", time: "04-26 17:10", result: "正常", desc: "拆改完成，现场清理达标" }
    ],
    checks: [
      { name: "现场安全", ok: true },
      { name: "材料堆放", ok: true },
      { name: "工艺标准", ok: false },
      { name: "照片留档", ok: true }
    ]
  },
  onLoad(options) {
    const project = projects.find(item => item.id === options.id) || projects[0]
    this.setData({ project })
  },
  onShow() {
    const role = getApp().globalData.role || "construction_supervisor"
    this.setData({
      roleName: getApp().globalData.roleName || "施工监理",
      canCreate: can(role, "createInspection")
    })
  },
  setResult(e) {
    this.setData({ result: e.currentTarget.dataset.result })
  },
  submit() {
    if (!this.data.canCreate) {
      wx.showToast({ title: "当前角色不能提交巡检", icon: "none" })
      return
    }
    const resultText = this.data.result === "normal" ? "正常" : "发现问题"
    const records = [{
      id: `i${this.data.records.length + 1}`,
      node: this.data.project.node,
      inspector: this.data.roleName,
      time: "刚刚",
      result: resultText,
      desc: this.data.result === "normal" ? "本次巡检无明显异常" : "已发起整改，等待施工队处理"
    }].concat(this.data.records)
    this.setData({ records })
    wx.showToast({ title: "巡检已提交", icon: "success" })
  },
  createRectification() {
    wx.navigateTo({ url: `/pages/rectification/detail?id=${this.data.project.id}` })
  }
})
