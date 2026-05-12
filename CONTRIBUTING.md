# 贡献指南 / Contributing Guide

感谢你对 **车视界 (Car Vision)** 项目的关注！

## 开发流程

1. Fork 本仓库
2. 创建你的功能分支：`git checkout -b feature/amazing-feature`
3. 提交你的修改：`git commit -m 'feat: add amazing feature'`
4. 推送到分支：`git push origin feature/amazing-feature`
5. 提交 Pull Request

## Commit 规范

请遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <description>

feat:     新功能
fix:      Bug 修复
docs:     文档变更
style:    代码格式（不影响代码运行的变更）
refactor: 重构（既不修复 Bug 也不增加功能）
perf:     性能优化
test:     增加测试
chore:    构建过程或辅助工具的变更
```

示例：
```
feat(frontend): 添加车型对比雷达图
fix(api): 修复试驾预约时间校验
docs: 更新 README 安装说明
```

## 分支策略

- `main` — 稳定版本
- `develop` — 开发分支
- `feature/*` — 功能分支
- `fix/*` — 修复分支

## 开发环境

### 前端开发

```bash
cd car-vision-frontend
npm install
npm run dev
```

### 后端开发

```bash
cd car-vision-backend
npm install
npm run dev
```

### 代码规范

- 使用 TypeScript 严格模式
- 组件使用 PascalCase 命名
- 工具函数使用 camelCase 命名
- 文件名与导出的主组件/函数保持一致

## Pull Request 要求

- PR 标题清晰描述变更内容
- 包含变更的简要说明
- 如有相关 Issue 请关联
- 确保代码通过现有测试
- 新功能请补充相应测试

## 问题反馈

使用 [Issues](../../issues) 提交 Bug 报告或功能建议，请包含：

- 问题描述
- 复现步骤
- 预期行为与实际行为
- 环境信息（浏览器、Node.js 版本等）

## License

贡献的代码将沿用本项目的 [MIT License](LICENSE)。
