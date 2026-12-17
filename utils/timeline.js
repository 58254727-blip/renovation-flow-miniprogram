const coverPool = [
  "/assets/project-covers/cover-1.png",
  "/assets/project-covers/cover-2.png",
  "/assets/project-covers/cover-3.png",
  "/assets/project-covers/cover-4.png"
]

const timeline = [
  {
    id: "process-1",
    nodeId: "n1",
    date: "05-10",
    node: "量房评估",
    stage: "施工前",
    status: "已完成",
    statusClass: "green",
    log: "完成户型复尺，确认装修代卖预算、房屋现状和施工重点。采光、墙地面、厨卫基础情况已完整留档。",
    author: "顾问甲",
    time: "10:30",
    acceptance: "已确认",
    rectification: "无",
    assets: [
      { id: "p1-1", type: "image", typeName: "图片", title: "客厅原始状态", src: coverPool[0] },
      { id: "p1-2", type: "image", typeName: "图片", title: "厨房原始状态", src: coverPool[2] },
      { id: "p1-3", type: "image", typeName: "图片", title: "卫生间原始状态", src: coverPool[3] },
      { id: "p1-4", type: "panorama", typeName: "全景", title: "户型 720 全景" }
    ]
  },
  {
    id: "process-2",
    nodeId: "n4",
    date: "05-12",
    node: "水电工程",
    stage: "隐蔽工程",
    status: "施工中",
    statusClass: "green",
    log: "强弱电分离完成，水路打压测试合格，管线走向已留档。隐蔽工程照片、材料细节和巡检视频已上传。",
    author: "经理甲",
    time: "16:20",
    acceptance: "待验收",
    rectification: "无",
    assets: [
      { id: "p2-1", type: "image", typeName: "图片", title: "客厅强弱电分离", src: coverPool[1] },
      { id: "p2-2", type: "image", typeName: "图片", title: "厨房管线走向", src: coverPool[2] },
      { id: "p2-3", type: "image", typeName: "图片", title: "卫生间布管", src: coverPool[3] },
      { id: "p2-4", type: "image", typeName: "图片", title: "水压表特写", src: coverPool[0] },
      { id: "p2-5", type: "image", typeName: "图片", title: "配电箱整理", src: coverPool[1] },
      { id: "p2-6", type: "image", typeName: "图片", title: "材料进场标识", src: coverPool[2] },
      { id: "p2-7", type: "video", typeName: "视频", title: "水电巡检讲解 00:42" },
      { id: "p2-8", type: "main_material", typeName: "主材", title: "国标电线 / PPR 水管" }
    ]
  },
  {
    id: "process-3",
    nodeId: "n5",
    date: "05-16",
    node: "瓦工工程",
    stage: "泥瓦施工",
    status: "待验收",
    statusClass: "orange",
    log: "卫生间墙砖铺贴完成，闭水试验通过，地砖平整度检查已记录。空鼓检查待监理复核。",
    author: "经理乙",
    time: "14:10",
    acceptance: "待验收",
    rectification: "1项待确认",
    assets: [
      { id: "p3-1", type: "image", typeName: "图片", title: "卫生间墙砖铺贴", src: coverPool[2] },
      { id: "p3-2", type: "image", typeName: "图片", title: "地砖平整度", src: coverPool[3] },
      { id: "p3-3", type: "image", typeName: "图片", title: "阳角收口", src: coverPool[0] },
      { id: "p3-4", type: "image", typeName: "图片", title: "闭水试验水位", src: coverPool[1] },
      { id: "p3-5", type: "image", typeName: "图片", title: "空鼓检查记录", src: coverPool[2] },
      { id: "p3-6", type: "video", typeName: "视频", title: "泥瓦验收过程 01:06" },
      { id: "p3-7", type: "main_material", typeName: "主材", title: "防滑地砖 / 美缝剂" }
    ]
  },
  {
    id: "process-4",
    nodeId: "n8",
    date: "05-21",
    node: "安装保洁",
    stage: "主材家具",
    status: "待进场",
    statusClass: "gray",
    log: "计划家具、窗帘、灯具进场后补充成片资料。重点展示主材品牌、家具搭配和交付后的空间效果。",
    author: "项目组",
    time: "09:00",
    acceptance: "未开始",
    rectification: "无",
    assets: [
      { id: "p4-1", type: "main_material", typeName: "主材", title: "灯具 / 窗帘 / 五金" },
      { id: "p4-2", type: "furniture", typeName: "家具", title: "沙发 / 餐桌 / 床品" },
      { id: "p4-3", type: "image", typeName: "图片", title: "软装参考", src: coverPool[3] },
      { id: "p4-4", type: "panorama", typeName: "全景", title: "完工后全屋 720 全景" }
    ]
  }
]

module.exports = timeline
