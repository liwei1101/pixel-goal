-- =============================================
-- 修复：授予已认证用户对数据表的访问权限
-- =============================================
-- 为什么要这段 SQL？
-- Supabase 的权限控制分两层：
--   第一层 GRANT：告诉数据库“哪些角色可以操作哪些表”（能不能进门）
--   第二层 RLS：控制“进门后能看哪些行”（能碰哪些数据）
-- 
-- supabase-setup.sql 只建了第二层（RLS 策略），缺了第一层（GRANT）
-- 导致用户登录后还是报“permission denied for table”
-- 这段 SQL 就是补上第一层，把门打开
-- =============================================

-- 为什么要 USAGE ON SCHEMA？
-- 用户需要先有 schema 的使用权限才能访问里面的表
GRANT USAGE ON SCHEMA public TO authenticated, anon;

-- 为什么要 GRANT ALL 给 authenticated？
-- authenticated = 已登录用户，需要读写自己的数据
-- GRANT ALL 后 RLS 会进一步限制具体操作的行
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- 为什么要 GRANT SELECT 给 anon？
-- anon = 未登录用户，只需要看公开项目的权限
-- RLS 中的 policy 会进一步控制只能看 is_public = true 的行
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
