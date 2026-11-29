import { AssetsDashboard } from "@/features/assets/components/assets-dashboard";

// 外壳不再等数据库：数据由客户端缓存提供，切回页面瞬时显示
export default function Assets() {
  return <AssetsDashboard />;
}
