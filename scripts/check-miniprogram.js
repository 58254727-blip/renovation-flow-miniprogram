const fs = require("fs")
const path = require("path")
const vm = require("vm")
const Module = require("module")

const root = path.resolve(__dirname, "..")
const appJsonPath = path.join(root, "app.json")
const assetExtensions = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".mp3", ".mp4"])
const textExtensions = new Set([".js", ".json", ".wxml", ".wxss"])
const projectConfigPath = path.join(root, "project.config.json")
const projectConfig = fs.existsSync(projectConfigPath) ? JSON.parse(fs.readFileSync(projectConfigPath, "utf8")) : {}

// This script is a lightweight CI-style guard for the mini program source tree.
// It intentionally avoids WeChat-specific build APIs so it can run on any machine
// before handoff to backend/frontend teammates.

function walk(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if ([".git", "node_modules"].includes(entry.name)) return []
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) return walk(fullPath)
    return [fullPath]
  })
}

function rel(file) {
  return path.relative(root, file).replace(/\\/g, "/")
}

function read(file) {
  return fs.readFileSync(file, "utf8")
}

function pushIssue(issues, level, file, message) {
  issues.push({ level, file: file ? rel(file) : "", message })
}

function parseJson(file, issues) {
  try {
    return JSON.parse(read(file))
  } catch (error) {
    pushIssue(issues, "ERROR", file, `JSON parse failed: ${error.message}`)
    return null
  }
}

function checkJs(files, issues) {
  files.filter(file => path.extname(file) === ".js").forEach(file => {
    try {
      new vm.Script(Module.wrap(read(file)), { filename: file })
    } catch (error) {
      pushIssue(issues, "ERROR", file, `JS syntax failed: ${error.message}`)
    }
  })
}

function checkJson(files, issues) {
  files.filter(file => path.extname(file) === ".json").forEach(file => parseJson(file, issues))
}

function checkReplacementChars(files, issues) {
  files.filter(file => textExtensions.has(path.extname(file))).forEach(file => {
    const content = read(file)
    if (content.includes("\uFFFD")) {
      pushIssue(issues, "WARN", file, "Contains Unicode replacement character")
    }
  })
}

function checkPages(issues) {
  const appJson = parseJson(appJsonPath, issues)
  if (!appJson || !Array.isArray(appJson.pages)) return

  // Every page registered in app.json should have the standard four page files.
  appJson.pages.forEach(page => {
    const base = path.join(root, page)
    ;[".js", ".wxml", ".json", ".wxss"].forEach(ext => {
      if (!fs.existsSync(`${base}${ext}`)) {
        pushIssue(issues, ext === ".wxss" ? "WARN" : "ERROR", `${base}${ext}`, `Missing page file for ${page}`)
      }
    })
  })

  ;(appJson.tabBar && appJson.tabBar.list || []).forEach(item => {
    if (!appJson.pages.includes(item.pagePath)) {
      pushIssue(issues, "ERROR", appJsonPath, `tabBar pagePath is not in app.json pages: ${item.pagePath}`)
    }
  })
}

function checkUnregisteredPages(files, issues) {
  const appJson = parseJson(appJsonPath, issues)
  const pages = new Set((appJson && appJson.pages) || [])

  // A page directory with .js/.wxml/.json usually means it is navigable UI.
  // If it is not registered in app.json, WeChat will not package it as a page.
  files
    .filter(file => rel(file).startsWith("pages/") && path.extname(file) === ".js")
    .forEach(file => {
      const pagePath = rel(file).replace(/\.js$/, "")
      const base = file.replace(/\.js$/, "")
      const looksLikePage = [".wxml", ".json"].every(ext => fs.existsSync(`${base}${ext}`))
      if (looksLikePage && !pages.has(pagePath)) {
        pushIssue(issues, "WARN", file, `Page file is not registered in app.json: ${pagePath}`)
      }
    })
}

function normalizeMiniProgramPath(rawUrl) {
  if (!rawUrl || rawUrl.includes("${") || rawUrl.includes("{{")) return null
  const clean = rawUrl.split("?")[0].replace(/^\/+/, "")
  return clean || null
}

function checkReferences(files, issues) {
  const appJson = parseJson(appJsonPath, issues)
  const pages = new Set((appJson && appJson.pages) || [])
  const imageSrcPattern = /<image[^>]+src=["']([^"']+)["']/g
  const navigatePattern = /url:\s*`?["']?\/?(pages\/[A-Za-z0-9_/\-]+)(?:[?`"'])/g

  files.filter(file => path.extname(file) === ".wxml").forEach(file => {
    const content = read(file)
    let match
    while ((match = imageSrcPattern.exec(content))) {
      const target = normalizeMiniProgramPath(match[1])
      if (!target) continue
      if (target.startsWith("http")) continue
      const targetPath = path.join(root, target)
      if (!fs.existsSync(targetPath)) {
        pushIssue(issues, "ERROR", file, `Missing image asset: ${match[1]}`)
      }
    }
  })

  files.filter(file => path.extname(file) === ".js").forEach(file => {
    const content = read(file)
    let match
    while ((match = navigatePattern.exec(content))) {
      const page = match[1]
      if (!pages.has(page)) {
        pushIssue(issues, "ERROR", file, `Navigation target not registered in app.json: ${page}`)
      }
    }
  })
}

function checkAssets(files, issues) {
  // WeChat warns when local package assets get too large. This check respects
  // project.config.json packOptions.ignore so design references do not pollute
  // the main-package size estimate.
  const packageFiles = files.filter(file => !isPackIgnored(file))
  const assets = packageFiles.filter(file => assetExtensions.has(path.extname(file).toLowerCase()))
  const totalBytes = assets.reduce((sum, file) => sum + fs.statSync(file).size, 0)
  assets.forEach(file => {
    const size = fs.statSync(file).size
    if (size > 200 * 1024) {
      pushIssue(issues, "WARN", file, `Asset is larger than 200KB: ${(size / 1024).toFixed(1)}KB`)
    }
  })
  if (totalBytes > 1500 * 1024) {
    pushIssue(issues, "WARN", null, `Total local assets are larger than 1.5MB: ${(totalBytes / 1024).toFixed(1)}KB`)
  }
  return { assets, totalBytes }
}

function isPackIgnored(file) {
  const ignore = projectConfig && projectConfig.packOptions && Array.isArray(projectConfig.packOptions.ignore) ? projectConfig.packOptions.ignore : []
  const relative = rel(file)
  return ignore.some(rule => {
    const value = String(rule.value || "").replace(/\\/g, "/").replace(/^\/+/, "")
    if (!value) return false
    if (rule.type === "folder") return relative === value || relative.startsWith(`${value}/`)
    if (rule.type === "file") return relative === value
    return false
  })
}

function printReport(issues, assetInfo) {
  const errors = issues.filter(issue => issue.level === "ERROR")
  const warnings = issues.filter(issue => issue.level === "WARN")

  console.log("Mini Program Static Check")
  console.log(`Files checked: ${allFiles.length}`)
  console.log(`Assets: ${assetInfo.assets.length}, total ${(assetInfo.totalBytes / 1024).toFixed(1)}KB`)
  console.log(`Errors: ${errors.length}, Warnings: ${warnings.length}`)

  if (issues.length) {
    console.log("")
    issues.forEach(issue => {
      const fileText = issue.file ? `${issue.file}: ` : ""
      console.log(`[${issue.level}] ${fileText}${issue.message}`)
    })
  }

  if (errors.length) process.exitCode = 1
}

const allFiles = walk(root)
const issues = []

checkJs(allFiles, issues)
checkJson(allFiles, issues)
checkReplacementChars(allFiles, issues)
checkPages(issues)
checkUnregisteredPages(allFiles, issues)
checkReferences(allFiles, issues)
const assetInfo = checkAssets(allFiles, issues)
printReport(issues, assetInfo)
