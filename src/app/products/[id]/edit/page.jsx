"use client";

import { Suspense } from "react";
import { useParams, useRouter } from "next/navigation";

function EditSellerProductContent() {
  const params = useParams();
  const router = useRouter();
  const productId = String(params?.id || "");

  // আপনার আগের EditSellerProductPage-এর বাকি JSX ও state এখানে রাখুন
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <p className="text-xs text-muted-foreground">Editing product: {productId}</p>
    </div>
  );
}

export default function EditSellerProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
          Loading product editor...
        </div>
      }
    >
      <EditSellerProductContent />
    </Suspense>
  );
}