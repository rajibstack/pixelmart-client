"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  Image as ImageIcon,
  FileArchive,
  CheckCircle2,
  AlertCircle,
  Lock,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { authClient } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const categories = [
  "UI Kits",
  "Templates",
  "Source Code",
  "Graphics",
  "Icons",
  "E-Books",
  "Presentation Templates",
];

const permittedFileTypes = ["ZIP", "FIG", "TSX", "SVG", "PDF"];
const maxFileSizeMb = 250;

export default function AddProductPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("UI Kits");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [previewUrls, setPreviewUrls] = useState("");
  const [fileStorageKey, setFileStorageKey] = useState("");
  const [fileType, setFileType] = useState("ZIP");
  const [fileSizeMb, setFileSizeMb] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [tags, setTags] = useState("");

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function guardSeller() {
      try {
        const session = await authClient.getSession();
        if (!active) return;

        const currentUser = session?.data?.user || null;
        if (!currentUser) {
          router.replace("/login?next=/dashboard/seller/products/add");
          return;
        }

        if (currentUser.role === "admin") {
          router.replace("/dashboard/admin");
          return;
        }

        if (currentUser.role !== "seller") {
          router.replace("/become-a-seller");
          return;
        }

        setUser(currentUser);
      } finally {
        if (active) setChecking(false);
      }
    }

    guardSeller();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleThumbnailUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      setError("ImgBB key missing. Paste a direct thumbnail URL instead.");
      return;
    }

    setError("");
    setUploadingThumb(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!data?.success || !data?.data?.url) {
        setError("Thumbnail upload failed.");
        return;
      }
      setThumbnail(data.data.url);
    } catch {
      setError("Could not upload thumbnail image.");
    } finally {
      setUploadingThumb(false);
    }
  }

  function handleDigitalFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toUpperCase() || "";
    const sizeMb = Number((file.size / (1024 * 1024)).toFixed(2));

    if (!permittedFileTypes.includes(ext)) {
      setError(`Unsupported file type (.${ext}). Allowed: ${permittedFileTypes.join(", ")}.`);
      return;
    }

    if (sizeMb > maxFileSizeMb) {
      setError(`File exceeds ${maxFileSizeMb} MB limit.`);
      return;
    }

    setError("");
    setFileType(ext);
    setFileSizeMb(String(sizeMb || 0.1));
    setFileStorageKey(`private/assets/${Date.now()}-${file.name.replace(/\s+/g, "-")}`);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const numericPrice = Number(price);
    const numericDiscount = discountPrice ? Number(discountPrice) : null;
    const numericSize = Number(fileSizeMb);

    if (
      !title.trim() ||
      !shortDescription.trim() ||
      !description.trim() ||
      !thumbnail.trim() ||
      !fileStorageKey.trim()
    ) {
      setError("Complete all required product and private asset fields.");
      return;
    }

    if (!permittedFileTypes.includes(fileType)) {
      setError("Select a permitted digital file type.");
      return;
    }

    if (!numericSize || numericSize <= 0 || numericSize > maxFileSizeMb) {
      setError(`File size must be between 0.1 MB and ${maxFileSizeMb} MB.`);
      return;
    }

    if (!numericPrice || numericPrice <= 0) {
      setError("Regular price must be greater than 0.");
      return;
    }

    if (numericDiscount !== null && (numericDiscount <= 0 || numericDiscount >= numericPrice)) {
      setError("Discount price must be lower than regular price.");
      return;
    }

    const previewImages = previewUrls
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);

    const parsedTags = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/seller/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: title.trim(),
          category,
          shortDescription: shortDescription.trim(),
          description: description.trim(),
          thumbnail: thumbnail.trim(),
          previewImages,
          fileStorageKey: fileStorageKey.trim(),
          fileType,
          fileSizeMb: numericSize,
          price: numericPrice,
          discountPrice: numericDiscount,
          tags: parsedTags,
          status: "Pending",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Failed to submit product for review.");
        return;
      }

      setSuccess("Product submitted with Pending status for Admin review.");
      router.replace("/dashboard/seller/products");
    } catch {
      setError("Network error while submitting product.");
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30 text-sm text-muted-foreground">
        Verifying seller access...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-muted/30 text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />
          <Link href="/dashboard/seller">
            <Button variant="secondary" className="h-9 px-3.5 text-xs">
              <ArrowLeft className="h-4 w-4" />
              Back to Overview
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge variant="secondary" className="font-mono text-[11px] uppercase">
                Pending Admin Approval
              </Badge>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Add Digital Product
              </h1>
              <p className="text-sm text-muted-foreground">
                Submitting as {user?.name || "Seller"}. Self-approval is disabled.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-6 flex items-start gap-2.5 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-sm text-foreground"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="prod-title" className="text-sm font-medium text-foreground">
                  Product Name
                </label>
                <Input
                  id="prod-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="SaaS Dashboard UI Kit"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prod-category" className="text-sm font-medium text-foreground">
                  Category
                </label>
                <select
                  id="prod-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-10 w-full rounded-[var(--radius)] border border-border bg-background px-3 text-sm text-foreground"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prod-short" className="text-sm font-medium text-foreground">
                Short Description
              </label>
              <Input
                id="prod-short"
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Clean Figma & Tailwind component system for analytics apps."
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prod-desc" className="text-sm font-medium text-foreground">
                Full Description
              </label>
              <textarea
                id="prod-desc"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include deliverables, licensing terms, browser/editor compatibility, and changelog."
                className="w-full rounded-[var(--radius)] border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prod-thumb" className="text-sm font-medium text-foreground">
                Thumbnail Image URL or Upload
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <ImageIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="prod-thumb"
                    type="url"
                    required
                    value={thumbnail}
                    onChange={(e) => setThumbnail(e.target.value)}
                    placeholder="https://i.ibb.co/..."
                    className="h-10 pl-9"
                  />
                </div>
                <label className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[var(--radius)] border border-border bg-background px-3.5 text-xs font-medium text-foreground hover:bg-muted">
                  <span>{uploadingThumb ? "Uploading..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailUpload}
                    disabled={uploadingThumb}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prod-previews" className="text-sm font-medium text-foreground">
                Preview Image URLs (Comma-separated)
              </label>
              <Input
                id="prod-previews"
                value={previewUrls}
                onChange={(e) => setPreviewUrls(e.target.value)}
                placeholder="https://.../preview-1.png, https://.../preview-2.png"
                className="h-10"
              />
            </div>

            <div className="rounded-2xl border border-border bg-muted/30 p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Lock className="h-4 w-4 text-primary" />
                <span>Private Digital Product File (Stored via Storage Key)</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="prod-storage-key" className="text-xs font-medium text-foreground">
                    Storage Key / Identifier
                  </label>
                  <Input
                    id="prod-storage-key"
                    required
                    value={fileStorageKey}
                    onChange={(e) => setFileStorageKey(e.target.value)}
                    placeholder="private/assets/saas-kit-v1.zip"
                    className="h-10 bg-background"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Select Asset File</label>
                  <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius)] border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted">
                    <FileArchive className="h-4 w-4 text-primary" />
                    <span>Pick File</span>
                    <input
                      type="file"
                      accept=".zip,.fig,.tsx,.svg,.pdf"
                      onChange={handleDigitalFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="prod-filetype" className="text-xs font-medium text-foreground">
                    File Type
                  </label>
                  <select
                    id="prod-filetype"
                    value={fileType}
                    onChange={(e) => setFileType(e.target.value)}
                    className="h-10 w-full rounded-[var(--radius)] border border-border bg-background px-3 text-sm text-foreground"
                  >
                    {permittedFileTypes.map((ft) => (
                      <option key={ft} value={ft}>
                        {ft}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="prod-filesize" className="text-xs font-medium text-foreground">
                    File Size (MB, max {maxFileSizeMb} MB)
                  </label>
                  <Input
                    id="prod-filesize"
                    type="number"
                    step="0.1"
                    min="0.1"
                    max={maxFileSizeMb}
                    required
                    value={fileSizeMb}
                    onChange={(e) => setFileSizeMb(e.target.value)}
                    placeholder="24.5"
                    className="h-10 bg-background"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="prod-price" className="text-sm font-medium text-foreground">
                  Regular Price ($)
                </label>
                <Input
                  id="prod-price"
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="49"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prod-discount" className="text-sm font-medium text-foreground">
                  Discount Price (Optional)
                </label>
                <Input
                  id="prod-discount"
                  type="number"
                  step="0.01"
                  min="1"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  placeholder="39"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prod-tags" className="text-sm font-medium text-foreground">
                  Tags (Comma-separated)
                </label>
                <Input
                  id="prod-tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="figma, saas, ui kit"
                  className="h-10"
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-border pt-5">
              <Button
                type="submit"
                disabled={submitting || uploadingThumb}
                className="h-11 px-6"
              >
                <Upload className="h-4 w-4" />
                {submitting ? "Submitting..." : "Submit for Approval"}
              </Button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}