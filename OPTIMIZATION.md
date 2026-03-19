# Optimization Notes

这份文档只记录当前阶段**暂不继续落地**的大项优化。
本轮已经完成的内容不再重复列出；图片与首屏资源优化按要求暂缓。

## 1. 中文文案与编码统一清理
当前主要文件已经整理过一轮，但仓库里仍可能有历史乱码或旧注释风格不一致的问题。

建议后续统一处理：
- 全仓库统一保存为 UTF-8
- 统一注释语言和语气
- 清理历史遗留乱码字符串

优先文件：
- `src/utils/loader.js`
- 其他历史较早的工具文件

## 2. 资源配置进一步配置化
目前已经把品牌和通用文案、部分 tooltip / modal / scene-switcher 参数收口到 `appConfig.js`，但还可以继续做：
- 热点 tooltip 的颜色方案配置化
- 传感器弹窗主题色配置化
- 调试面板字段显示项配置化
- 加载页动画节奏配置化

收益：
- 视觉迭代不必频繁改组件源码
- 非开发同学更容易参与配置调整

## 3. 热点类型继续扩展为 schema 驱动
当前热点结构已经统一为：
```js
{
  id,
  type,
  roomId,
  title,
  description,
  targetRoomId,
  direction,
  position,
  payload,
  actions,
  tooltip,
  meta,
  style,
}
```

后续如果要继续扩展，建议再补：
- `permissions`
- `conditions`
- `panel`

适用场景：
- 视频热点
- 外链热点
- 权限型热点
- 多状态设备热点

## 4. 调试工具继续产品化
当前调试工具已经支持：
- 热点可见性查看
- 方向拖拽编辑
- 一键复制 camera / hotspot / scene 片段
- 调试面板内切换场景

后续可以继续加：
- 面板内直接新增热点
- 面板内切换热点类型和颜色
- 直接导出完整 JSON 文件
- 可视化修改热点样式和 payload

## 5. 图片与首屏资源优化
本项按当前要求**暂不修改**。

后续建议方向：
- 全景图压缩与多分辨率策略
- 首屏关键资源体积控制
- CDN / 缓存策略

## 6. 组件层级继续统一
当前组件已整理为：
```text
components/
  layout/
  viewer/
  hotspot/
  debug/
  modals/
```

后续可继续统一：
- 组件命名约定
- 样式变量约定
- 动画命名约定
- 组件测试约定

## 7. 自动化检查继续补齐
当前已增加：
- `npm run check:scenes`

后续可继续加：
- ESLint
- Stylelint
- Vue SFC 静态检查
- 构建前校验链路
- 简单的配置快照测试
