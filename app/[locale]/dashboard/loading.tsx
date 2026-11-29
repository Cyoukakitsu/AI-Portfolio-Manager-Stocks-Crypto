import { Skeleton } from "@/components/ui/skeleton";

// 路由切换时立即显示骨架屏，不再等服务端数据返回才有反馈
export default function Loading() {
  return (
    <div className="flex flex-col gap-4 p-3 sm:p-6">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-40 sm:col-span-2" />
        <Skeleton className="h-40" />
      </div>
      <Skeleton className="h-80" />
    </div>
  );
}
