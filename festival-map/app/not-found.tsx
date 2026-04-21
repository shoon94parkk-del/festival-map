import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <p className="text-sm font-medium text-[color:var(--color-brand-strong)]">404</p>
          <h1 className="text-3xl font-semibold tracking-tight text-[color:var(--color-ink)]">축제를 찾을 수 없습니다</h1>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-base leading-7 text-[color:var(--color-ink-soft)]">
            요청하신 상세 페이지가 없거나, 데이터가 아직 시드되지 않았을 수 있습니다. 홈 화면으로 돌아가 다른 축제를
            확인해보세요.
          </p>
          <Link href="/">
            <Button>홈으로 이동</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
