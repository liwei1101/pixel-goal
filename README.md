# Pixel Goals - 像素目标管理

每个项目自动生成一幅独一无二的 12x12 像素画，完成里程碑时像素区域逐步点亮。全部完成时获得一幅完整的像素作品，可分享到公开画廊。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Vue 3（选项式 API） |
| 构建工具 | Vite 5 |
| 后端/数据库 | Supabase (PostgreSQL + Auth) |
| 部署 | Vercel（静态 SPA） |
| CSS | 纯 CSS + CSS Variables |

## 快速开始

### 1. 配置环境变量

在项目根目录创建 .env 文件：

VITE_SUPABASE_URL=https://rdjqfyyzbidomtqvhdmv.supabase.co  
VITE_SUPABASE_ANON_KEY=sb_publishable_IeH3InMBfpp8jvc0oohaAA_0FqQDSGY

### 2. 初始化数据库

在 Supabase SQL Editor 中运行 supabase-setup.sql 创建表结构，然后运行 supabase-fix.sql 授予权限。

### 3. 本地运行

cd pixel-goals  
pnpm install  
pnpm dev

### 4. 部署到 Vercel

1. 将代码推送到 GitHub  
2. 在 vercel.com 导入仓库  
3. 在 Vercel 项目设置中添加环境变量：VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY  
4. 部署即可

## 功能清单

- 邮箱密码登录/注册  
- 项目创建（自动生成随机像素画 + 里程碑分区）  
- 项目列表（像素画缩略图 + 进度条）  
- 里程碑管理（CRUD + 子任务）  
- 像素点亮动画（波浪填充效果）  
- 完成庆祝（粒子动画 + 庆祝音效）  
- 连续打卡统计（徽章系统）  
- 像素画廊（公开作品展示）  
- 公开分享（只读页面）  
- 移动端适配（底部Tab导航、响应式网格）  
- 桌面端侧边栏导航  
- 每日鼓励语  
- 项目统计面板  

## 注意事项

- 所有代码使用 Vue 3 选项式 API  
- 未使用 Pinia/Vuex，全局状态通过 reactive 实现  
- 未使用 Tailwind 或其他 UI 框架，纯 CSS  
- 音效使用 Web Audio API 生成，无需加载外部音频文件  
