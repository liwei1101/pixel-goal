-- =============================================
-- 像素目標管理 - 数据库全量初始化
-- 使用方法：首次创建 Supabase 项目后，在 SQL Editor 中全量运行
-- 注意：单独运行这个脚本后，还需要执行 supabase-fix.sql 授予 GRANT 权限
-- =============================================

-- 为什么要启用 uuid-ossp 扩展？
-- Supabase 默认使用 UUID 作为主键，比自增 ID 更适合分布式场景
-- 可以避免多设备/多服务间 ID 冲突
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. profiles - 用户扩展信息表
-- =============================================
-- 为什么要建这个表？
-- Supabase Auth 只存邮箱和密码，没有昵称、头像等用户信息
-- 用户注册后自动创建一条 profile 记录，方便以后扩展用户功能
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 为什么要这个触发器？
-- 用户注册时自动创建 profile 记录，不用手动去插一条
-- 避免漏建 profile 导致功能异常
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS 
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, split_part(NEW.email, '@', 1));
  RETURN NEW;
END;
 LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "用户可以看自己的 profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "用户可以更新自己的 profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- =============================================
-- 2. projects - 项目表
-- =============================================
-- 为什么要 pixel_grid 字段存整个像素画数据？
-- 随机生成的像素画需要保存下来，每次查看时直接读取
-- JSONB 格式方便渲染，也方便以后做图形分析
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT DEFAULT '',
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  is_public BOOLEAN DEFAULT false,
  pixel_grid JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 为什么要更新触发器？
-- 前端排序和展示依赖 updated_at 字段，需要自动更新
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS 
BEGIN NEW.updated_at = now(); RETURN NEW;
END;  LANGUAGE plpgsql;

CREATE TRIGGER projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- 为什么要这些索引？
-- 项目列表页按 user_id 查询、画廊页按公开+已完成筛选
-- 没有索引的话数据多了会慢
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_public_completed ON projects(is_public, status);

-- 为什么启用 RLS？
-- 保证用户只能操作自己的项目，不能看到或修改别人的数据
-- 注意：RLS 策略只控制行级权限，还需要 GRANT 给用户进门的权限（见 supabase-fix.sql）
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "用户可以看自己的项目" ON projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户可以创建项目" ON projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "用户可以更新自己的项目" ON projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "用户可以删除自己的项目" ON projects FOR DELETE USING (auth.uid() = user_id);
-- 公开项目对所有人可见（包括未登录用户），用于像素画廊功能
CREATE POLICY "公开项目对所有人可见" ON projects FOR SELECT USING (is_public = true);

-- =============================================
-- 3. milestones - 里程碑表
-- =============================================
-- 为什么要 pixel_indices 字段？
-- 每个里程碑对应像素画中的一块区域，存的是 12x12 网格中的像素索引
-- 完成里程碑时，前端根据这些索引把对应像素点亮
CREATE TABLE IF NOT EXISTS milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  pixel_indices INTEGER[] NOT NULL DEFAULT '{}',
  target_date DATE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_milestones_project_id ON milestones(project_id);

ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
-- 为什么用 EXISTS 子查询？
-- 里程碑没有直接的 user_id，需要从 project 继承权限
CREATE POLICY "用户可以通过项目访问里程碑" ON milestones FOR SELECT USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = milestones.project_id
    AND (projects.user_id = auth.uid() OR projects.is_public = true))
);
CREATE POLICY "用户可以创建自己项目的里程碑" ON milestones FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = milestones.project_id AND projects.user_id = auth.uid())
);
CREATE POLICY "用户可以更新自己项目的里程碑" ON milestones FOR UPDATE USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = milestones.project_id AND projects.user_id = auth.uid())
);
CREATE POLICY "用户可以删除自己项目的里程碑" ON milestones FOR DELETE USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = milestones.project_id AND projects.user_id = auth.uid())
);

-- =============================================
-- 4. subtasks - 子任务表
-- =============================================
-- 为什么要子任务？
-- 一个里程碑可以拆成多个小步骤，逐个勾选完成
-- 全部子任务完成后，里程碑自动标记为完成
CREATE TABLE IF NOT EXISTS subtasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  milestone_id UUID NOT NULL REFERENCES milestones(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_done BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subtasks_milestone_id ON subtasks(milestone_id);

ALTER TABLE subtasks ENABLE ROW LEVEL SECURITY;
-- 权限同样通过 project 继承
CREATE POLICY "用户可以通过里程碑访问子任务" ON subtasks FOR SELECT USING (
  EXISTS (SELECT 1 FROM milestones JOIN projects ON projects.id = milestones.project_id
    WHERE milestones.id = subtasks.milestone_id
    AND (projects.user_id = auth.uid() OR projects.is_public = true))
);
CREATE POLICY "用户可以创建子任务" ON subtasks FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM milestones JOIN projects ON projects.id = milestones.project_id
    WHERE milestones.id = subtasks.milestone_id AND projects.user_id = auth.uid())
);
CREATE POLICY "用户可以更新子任务" ON subtasks FOR UPDATE USING (
  EXISTS (SELECT 1 FROM milestones JOIN projects ON projects.id = milestones.project_id
    WHERE milestones.id = subtasks.milestone_id AND projects.user_id = auth.uid())
);
CREATE POLICY "用户可以删除子任务" ON subtasks FOR DELETE USING (
  EXISTS (SELECT 1 FROM milestones JOIN projects ON projects.id = milestones.project_id
    WHERE milestones.id = subtasks.milestone_id AND projects.user_id = auth.uid())
);

-- =============================================
-- 5. daily_logs - 每日活动记录
-- =============================================
-- 为什么要这张表？
-- 用来计算用户连续打卡天数（streak）
-- 每次完成子任务时更新当天 completed_count
-- UNIQUE(user_id, log_date) 保证每天每人一条记录
CREATE TABLE IF NOT EXISTS daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  completed_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, log_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_logs_user_date ON daily_logs(user_id, log_date);

ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "用户可以看自己的每日日志" ON daily_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户可以创建自己的每日日志" ON daily_logs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "用户可以更新自己的每日日志" ON daily_logs FOR UPDATE USING (auth.uid() = user_id);
