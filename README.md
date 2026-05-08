# 智企护航 / Smart Enterprise Guardian

智企护航是一款面向企业舆情监控场景的微信小程序演示项目。它聚焦关键词监控、平台舆情概览、情绪分布、风险提示和运营配置，帮助团队快速了解多平台内容反馈的整体趋势。

Smart Enterprise Guardian is a WeChat Mini Program demo for public opinion monitoring. It focuses on keyword tracking, platform summaries, sentiment distribution, risk signals, and operational configuration for brand monitoring workflows.

> Public demo notice: this repository is a sanitized showcase version. Production cloud functions, private API endpoints, credentials, user-management logic, and deployment configuration have been removed or replaced with mock data.

> 公开说明：本仓库是脱敏后的公开展示版。生产云函数、私有接口、密钥、用户管理逻辑和部署配置已移除或替换为模拟数据。

## Features / 功能亮点

- Keyword monitoring dashboard / 关键词舆情监控面板
- Douyin and Rednote platform overview / 抖音与小红书平台概览
- Sentiment summary and trend cards / 情绪统计与核心指标
- Monitoring settings page / 舆情监控配置页
- ECharts-based visualization demo / 基于 ECharts 的图表演示
- Mock-data-only public preview / 仅使用模拟数据的公开预览

## Screenshots / 演示截图

| Home / 首页 | Keyword Picker / 关键词选择 |
| --- | --- |
| ![Home](docs/screenshots/home.jpg) | ![Keyword Picker](docs/screenshots/keyword-picker.jpg) |

| Settings / 设置 | Douyin List / 抖音详情 |
| --- | --- |
| ![Settings](docs/screenshots/monitor-settings.jpg) | ![Douyin List](docs/screenshots/douyin-list.jpg) |

| Rednote List / 小红书详情 | Admin Users / 用户管理 |
| --- | --- |
| ![Rednote List](docs/screenshots/rednote-list.jpg) | ![Admin Users](docs/screenshots/admin-users.jpg) |

## Tech Stack / 技术栈

- WeChat Mini Program / 微信小程序
- WeChat Cloud Development structure / 微信云开发项目结构
- JavaScript, WXML, WXSS
- ECharts for Weixin
- Mock data for public demo / 公开版使用模拟数据

## What Is Removed / 已移除内容

To protect production assets, the public version does not include:

- Real cloud function implementations
- Private n8n/webhook endpoints
- API keys and access credentials
- Real appid, cloud environment IDs, and private project config
- Admin/user-management backend logic
- Production data schemas and deployment workflow

为保护项目权益，公开版不包含：

- 真实云函数实现
- 私有 n8n/webhook 接口
- API 密钥和访问凭证
- 真实 appid、云环境 ID 和私有项目配置
- 后台用户管理后端逻辑
- 生产数据结构与部署流程

## Run / 运行方式

1. Open the repository in WeChat DevTools.
2. Import it as a Mini Program project.
3. Use your own appid or test appid.
4. Compile the mini-program preview.

The public version is for UI and product demonstration only. It is not a complete deployable SaaS backend.

1. 使用微信开发者工具打开本仓库。
2. 按小程序项目导入。
3. 使用自己的 appid 或测试 appid。
4. 编译预览小程序页面。

公开版仅用于界面与产品展示，不是完整可部署的 SaaS 后端。

## Copyright / 版权

Copyright (c) 2026. All rights reserved.

This public repository is provided for portfolio and demonstration purposes. Commercial reuse, direct resale, or redistribution as a complete product is not permitted without written authorization.

本公开仓库仅用于作品展示和技术演示。未经书面授权，不允许商业复用、直接转售或包装为完整产品再分发。
