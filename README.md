# VR House Vue

基于 `Vue 3 + Vite + Three.js` 的室内全景漫游项目，当前用于展示 `312 办公室` 与 `走廊` 两个场景，并提供热点交互、传感器信息展示、控制入口预留和调试面板。

## 功能概览

- 多场景全景漫游与场景切换
- 漫游模式 / 全景总览模式切换
- `info / sensor / control` 三类热点
- 传感器热点悬浮信息与详情弹窗
- 控制类热点动作入口预留，便于后续接入设备控制 API
- 场景和热点调试面板
- 品牌化加载页与顶部信息栏
- 局域网访问支持
- 本地配置驱动，可平滑切换到后端 API 数据源

## 技术栈

- `Vue 3`
- `Vite`
- `Three.js`
- `@tweenjs/tween.js`
- `mitt`
- `ESLint`

## 本地运行

```bash
npm install
npm run dev
```

默认访问地址：

- 本机：`http://localhost:5173`
- 局域网：`http://你的IP:5173`

项目已在 `vite.config.js` 中启用 `host: 0.0.0.0`，同网段设备可直接访问。

## 可用脚本

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run lint:fix
npm run check:scenes
```

其中 `npm run check:scenes` 会校验 `sceneConfig` 中的场景和热点结构是否完整。

## 目录结构

```text
public/
  img/                          全景立方体贴图
  icon_logo.png                加载页 Logo
  icon_arrow-d93e5a7d.png      导航箭头
  interactive-5a591ffc.png     热点光圈序列帧
scripts/
  validate-scenes.mjs          场景配置校验脚本
src/
  components/
    debug/                     调试面板
    hotspot/                   热点图层与提示卡片
    layout/                    顶部栏、场景切换、底部提示
    modals/                    传感器详情弹窗
    overview/                  全景总览视图
    viewer/                    Three.js 视图、过渡、加载页
  composables/                 场景、热点、调试、加载相关逻辑
  config/                      品牌、资源、场景、调试配置
  core/                        场景管理
  services/                    数据服务层
  utils/                       动画、加载器、工具函数
  App.vue                      页面装配入口
API_REQUIREMENTS.md            后端接口需求说明
OPTIMIZATION.md                优化记录
```

## 当前场景配置

当前内置两个场景：

- `office`：`312 办公室`
- `corridor`：`走廊`

默认进入场景为 `office`，可通过 `src/config/sceneConfig.js` 调整场景列表、相机视角和热点。

热点支持两种空间表达方式：

- `direction`：适合纯全景图上的锚点，镜头轻微位移时更稳定
- `position`：适合有明确三维坐标的对象

## 数据来源

当前默认使用本地配置 `src/config/sceneConfig.js`。

如果后续切换到后端 API，可通过环境变量指定数据源：

```bash
VITE_SCENE_DATA_SOURCE=api
VITE_API_BASE_URL=http://your-host/api/vr
```

前端已预留以下入口用于切换数据源：

- `src/services/sceneService.js`
- `src/composables/useSceneRuntime.js`
- `src/core/SceneManager.js`

## 新增场景流程

1. 将 6 张立方体贴图放入 `public/img/`
2. 在 `src/config/sceneConfig.js` 中新增场景对象
3. 设置 `camera.enter` 与 `camera.leave`
4. 为场景补充热点
5. 运行 `npm run check:scenes`
6. 启动项目验证切换、热点和视角表现

## 调试能力

项目内置热点调试面板，默认关闭。调试时可在浏览器控制台使用：

```js
window.debugTools.setPanelVisible('hotspot', true)
window.debugThree.getCoords()
window.debugThree.probeHotspot({ offsetX: 120, offsetY: -60, marker: true })
window.hotspotDebug.getState()
window.hotspotDebug.copyScene()
```

调试面板支持：

- 查看当前场景热点数量与可见数量
- 查看热点投影位置和方向
- 拖拽编辑热点方向
- 复制相机、热点、场景代码片段
- 面板内直接切换场景

## 后端接口对接

完整接口清单见 `API_REQUIREMENTS.md`。

建议优先实现：

1. `GET /api/vr/runtime-config`
2. `GET /api/vr/scenes/:sceneId/hotspots`
3. `GET /api/vr/devices/:deviceId`
4. `POST /api/vr/devices/:deviceId/commands`

## 当前说明

- 品牌配置位于 `src/config/appConfig.js`
- 默认标题为 `312 全景漫游`
- 当前支持 `漫游` 与 `全景` 两种查看模式
- 控制类热点目前仅做入口预留，未实际连接设备控制接口
