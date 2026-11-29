"use server";

// Server Action 辅助函数——session 读取、用户信息获取等共用逻辑
import { createClient } from "@/lib/supabase/server";

/**
 * 身份验证辅助函数
 * 职责：初始化 Supabase 客户端并确保用户已登录
 * 如果未登录则抛出异常，否则返回 supabase 实例和 user 对象
 * 
 * 这是一个服务端专用的辅助函数，供 Server Actions 共享使用。
 */
export async function getAuthSession() {
  const supabase = await createClient();
  // getClaims 本地验签 JWT，不发网络请求（getUser 每次都要往返 Supabase Auth）
  // ponytail: 会话被服务端撤销后，JWT 过期前仍有效；与中间件的判定口径一致
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims?.sub) throw new Error("User not found");

  return { supabase, user: { id: claims.sub, email: claims.email as string | undefined } };
}
