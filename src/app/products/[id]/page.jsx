"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Star,
  ShoppingCart,
  Heart,
  Zap,
  ShieldCheck,
  FileArchive,
  Tag,
  Calendar,
  User,
  Trash2,
  Edit3,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { VerifiedSellerBadge } from "@/components/ui/VerifiedSellerBadge";
import { authClient } from "@/lib/auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function extractCartItems(payload) {
  const raw = payload?.data?.items ?? payload?.items ?? [];
  return Array.isArray(raw) ? raw : [];
}

function extractWishlistItems(payload) {
  const raw =
    payload?.data ?? payload?.items ?? payload?.wishlist ?? payload?.data?.items ?? [];
  return Array.isArray(raw) ? raw : [];
}

function getItemProductId(item) {
  return String(
    item?.productId?._id ||
      item?.product?._id ||
      item?.productId ||
      item?._id ||
      item?.id ||
      ""
  );
}

function getReviewId(rev) {
  return String(rev?._id || rev?.id || "");
}

function notifyCartUpdated(count) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("pixelmart:cart-updated", { detail: { count } })
    );
  }
}

function notifyWishlistUpdated(count) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("pixelmart:wishlist-updated", { detail: { count } })
    );
  }
}

function ProductDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id;

  const [user, setUser] = useState(null);
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [inCart, setInCart] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState("");

  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [editingReviewId, setEditingReviewId] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  async function syncCartFromBackend(targetProductId) {
    try {
      const res = await fetch(`${API_BASE}/api/cart`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      const items = extractCartItems(data);
      setCartCount(items.length);
      notifyCartUpdated(items.length);

      if (targetProductId) {
        const exists = items.some(
          (item) => getItemProductId(item) === String(targetProductId)
        );
        setInCart(exists);
      }
    } catch {}
  }

  async function syncWishlistFromBackend(targetProductId) {
    try {
      const res = await fetch(`${API_BASE}/api/wishlist`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      const items = extractWishlistItems(data);
      setWishlistCount(items.length);
      notifyWishlistUpdated(items.length);

      if (targetProductId) {
        const exists = items.some(
          (item) => getItemProductId(item) === String(targetProductId)
        );
        setInWishlist(exists);
      }
    } catch {}
  }

  useEffect(() => {
    let active = true;

    async function load() {
      if (!productId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setCartError("");
      try {
        const session = await authClient.getSession();
        const currentUser = session?.data?.user || null;
        if (active) setUser(currentUser);

        const res = await fetch(`${API_BASE}/api/products/${productId}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error("Product not found.");
        }
        const data = await res.json();
        const item = data?.product || data?.data || data;
        if (active && item?._id) {
          setProduct(item);
          setActiveImage(item.thumbnail || item.previewImages?.[0] || "");
          if (currentUser) {
            await Promise.all([
              syncCartFromBackend(item._id),
              syncWishlistFromBackend(item._id),
            ]);
          }
        }
      } catch {
        if (active) {
          setProduct(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [productId]);

  function redirectToLogin() {
    router.push(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
  }

  async function handleToggleWishlist() {
    setCartError("");
    setCartMessage("");

    if (!user) {
      redirectToLogin();
      return;
    }

    const targetId = String(product?._id || productId || "");
    if (!targetId) return;

    setTogglingWishlist(true);
    try {
      const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: targetId }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Could not update wishlist.");
      }

      const nextWishlisted =
        typeof data?.wishlisted === "boolean" ? data.wishlisted : !inWishlist;
      setInWishlist(nextWishlisted);
      setCartMessage(
        nextWishlisted ? "Saved to wishlist." : "Removed from wishlist."
      );
      await syncWishlistFromBackend(targetId);
    } catch (err) {
      setCartError(err?.message || "Failed to update wishlist.");
    } finally {
      setTogglingWishlist(false);
    }
  }

  async function handleAddToCart() {
    setCartError("");
    setCartMessage("");

    if (!user) {
      redirectToLogin();
      return;
    }

    const targetId = product?._id || productId;
    if (!targetId) return;

    setAddingToCart(true);
    try {
      const res = await fetch(`${API_BASE}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: targetId }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Could not add item to cart.");
      }

      const items = extractCartItems(data);
      const count = items.length;
      setCartCount(count);
      setInCart(true);
      notifyCartUpdated(count);
      setCartMessage("Added to cart.");
      await syncCartFromBackend(targetId);
    } catch (err) {
      setCartError(err?.message || "Failed to add to cart.");
    } finally {
      setAddingToCart(false);
    }
  }

  async function handleBuyNow() {
    if (!user) {
      redirectToLogin();
      return;
    }

    const targetId = product?._id || productId;
    if (!inCart && targetId) {
      await fetch(`${API_BASE}/api/cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId: targetId }),
      }).catch(() => {});
    }

    router.push(`/checkout?productId=${encodeURIComponent(targetId)}`);
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");

    if (!user) {
      redirectToLogin();
      return;
    }

    if (String(product.sellerId || "") === String(user.id || "")) {
      setReviewError("Sellers cannot review their own products.");
      return;
    }

    if (!commentInput.trim()) {
      setReviewError("Please write a review comment.");
      return;
    }

    const endpoint = editingReviewId
      ? `${API_BASE}/api/reviews/${editingReviewId}`
      : `${API_BASE}/api/products/${product._id}/reviews`;
    const method = editingReviewId ? "PATCH" : "POST";

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          rating: Number(ratingInput),
          comment: commentInput.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setReviewError(
          data?.message || "Only verified purchasers can submit or update a review."
        );
        return;
      }

      const nextReview =
        data?.review ||
        data?.data || {
          _id: editingReviewId || `rev-${Date.now()}`,
          author: user.name || "Verified Buyer",
          rating: Number(ratingInput),
          comment: commentInput.trim(),
          date: new Date().toISOString().slice(0, 10),
          userId: user.id,
        };

      setProduct((prev) => {
        const existing = prev.reviews || [];
        const updated = editingReviewId
          ? existing.map((r) =>
              getReviewId(r) === String(editingReviewId) ? nextReview : r
            )
          : [nextReview, ...existing];
        return { ...prev, reviews: updated };
      });

      setCommentInput("");
      setRatingInput(5);
      setEditingReviewId("");
      setReviewSuccess(editingReviewId ? "Review updated." : "Review submitted.");
    } catch {
      setReviewError("Could not submit review right now.");
    }
  }

  async function handleDeleteReview(reviewId) {
    setReviewError("");
    const targetId = String(reviewId || "");
    if (!targetId) return;

    try {
      const res = await fetch(`${API_BASE}/api/reviews/${targetId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        setReviewError("Unable to delete this review.");
        return;
      }
      setProduct((prev) => ({
        ...prev,
        reviews: (prev.reviews || []).filter((r) => getReviewId(r) !== targetId),
      }));
      if (editingReviewId === targetId) {
        setEditingReviewId("");
        setCommentInput("");
      }
    } catch {
      setReviewError("Network error while deleting review.");
    }
  }

  if (loading && !product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar user={user} cartCount={cartCount} wishlistCount={wishlistCount} />
        <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
          <h1 className="text-2xl font-bold">Product not found</h1>
          <Link href="/catalog">
            <Button variant="secondary">Back to Catalog</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const regularPrice = Number(product.price || 0);
  const rawDiscount = Number(product.discountPrice);
  const hasDiscount =
    !Number.isNaN(rawDiscount) && rawDiscount > 0 && rawDiscount < regularPrice;
  const finalPrice = hasDiscount ? rawDiscount : regularPrice;
  const discountAmount = Math.max(0, regularPrice - finalPrice);
  const isOwnerSeller =
    Boolean(user?.id) && String(product.sellerId || "") === String(user.id);
  const isVerifiedSeller = Boolean(
    product.isVerifiedSeller ||
      product.seller?.isVerifiedSeller ||
      product.sellerVerificationStatus === "verified"
  );

  const gallery = [
    ...(product.thumbnail ? [product.thumbnail] : []),
    ...(product.previewImages || []),
  ].filter((v, i, arr) => v && arr.indexOf(v) === i);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar user={user} cartCount={cartCount} wishlistCount={wishlistCount} />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore Products
          </Link>
        </div>

        <section className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-4">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-3xl border border-border bg-muted">
              <img
                src={activeImage || product.thumbnail}
                alt={product.title}
                className="h-full w-full object-cover"
              />
            </div>

            {gallery.length > 1 && (
              <div className="flex flex-wrap gap-3">
                {gallery.map((imgUrl) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`h-20 w-32 cursor-pointer overflow-hidden rounded-xl border transition ${
                      activeImage === imgUrl
                        ? "border-primary ring-2 ring-primary/30"
                        : "border-border opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-xl font-bold text-foreground">Product Overview</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>

              <div className="grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <FileArchive className="h-4 w-4 text-primary" />
                  <span>
                    {product.fileType || "ZIP"} · {product.fileSizeMb || 25} MB
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>
                    Updated{" "}
                    {product.updatedAt
                      ? new Date(product.updatedAt).toLocaleDateString()
                      : "Recent"}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <span>Commercial License</span>
                </div>
              </div>

              {Array.isArray(product.tags) && product.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                  {product.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="h-fit space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">{product.category}</Badge>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-foreground">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {Number(product.averageRating ?? product.rating ?? 0).toFixed(1)}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                {product.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                {product.shortDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-sm">
              <User className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">Created by</span>
              <Link
                href={`/catalog?q=${encodeURIComponent(product.sellerName || "")}`}
                className="font-semibold text-foreground hover:text-primary"
              >
                {product.sellerName || "Creator"}
              </Link>
              <VerifiedSellerBadge verified={isVerifiedSeller} />
            </div>

            <div className="space-y-2 rounded-2xl border border-border bg-muted/30 p-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>${regularPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Discount</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold text-foreground">
                <span>Final Amount</span>
                <span>${finalPrice.toFixed(2)}</span>
              </div>
            </div>

            {cartError && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{cartError}</span>
              </div>
            )}

            {cartMessage && (
              <div className="flex items-start gap-2 rounded-xl border border-primary/30 bg-accent px-3 py-2.5 text-xs text-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{cartMessage}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <Button onClick={handleBuyNow} className="h-11 w-full">
                <Zap className="h-4 w-4" />
                {user ? "Buy Now" : "Login to Purchase"}
              </Button>
              <Button
                variant="secondary"
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="h-11 w-full"
              >
                <ShoppingCart className="h-4 w-4" />
                {addingToCart
                  ? "Adding..."
                  : inCart
                    ? `In Cart (${cartCount})`
                    : "Add to Cart"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleToggleWishlist}
                disabled={togglingWishlist}
                className="h-11 w-full"
              >
                <Heart
                  className={`h-4 w-4 ${
                    inWishlist ? "fill-rose-500 text-rose-500" : ""
                  }`}
                />
                {togglingWishlist
                  ? "Updating..."
                  : inWishlist
                    ? "Saved in Wishlist"
                    : "Add to Wishlist"}
              </Button>
            </div>
          </aside>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-xl font-bold text-foreground">
              Verified Buyer Reviews ({(product.reviews || []).length})
            </h2>

            {(product.reviews || []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews yet.</p>
            ) : (
              <div className="space-y-3">
                {(product.reviews || []).map((rev) => {
                  const revId = getReviewId(rev);
                  const isOwner =
                    user && rev.userId && String(rev.userId) === String(user.id);
                  return (
                    <div
                      key={revId}
                      className="space-y-2 rounded-xl border border-border bg-muted/30 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {rev.author || rev.reviewerName || "Verified Buyer"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {rev.date
                              ? rev.date
                              : rev.createdAt
                                ? new Date(rev.createdAt).toLocaleDateString()
                                : ""}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{rev.comment}</p>
                      {isOwner && (
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReviewId(revId);
                              setRatingInput(rev.rating || 5);
                              setCommentInput(rev.comment || "");
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(revId)}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs text-destructive hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs"
          >
            <h3 className="text-lg font-bold text-foreground">
              {editingReviewId ? "Update Your Review" : "Write a Buyer Review"}
            </h3>

            {isOwnerSeller && (
              <p className="rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                Sellers cannot review their own products.
              </p>
            )}

            {reviewError && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{reviewError}</span>
              </div>
            )}

            {reviewSuccess && (
              <div className="flex items-start gap-2 rounded-xl border border-primary/30 bg-accent px-3 py-2.5 text-xs text-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{reviewSuccess}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="rev-rating" className="text-xs font-medium text-foreground">
                Rating
              </label>
              <select
                id="rev-rating"
                disabled={isOwnerSeller}
                value={ratingInput}
                onChange={(e) => setRatingInput(Number(e.target.value))}
                className="h-10 w-full rounded-[var(--radius)] border border-border bg-background px-3 text-sm text-foreground"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Good</option>
                <option value={3}>3 - Average</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rev-comment" className="text-xs font-medium text-foreground">
                Comment
              </label>
              <textarea
                id="rev-comment"
                rows={4}
                disabled={isOwnerSeller}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Share how this asset helped your project..."
                className="w-full rounded-[var(--radius)] border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={isOwnerSeller} className="h-10 flex-1">
                {editingReviewId ? "Update Review" : "Submit Review"}
              </Button>
              {editingReviewId && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingReviewId("");
                    setCommentInput("");
                  }}
                  className="h-10 px-3"
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading product details...
        </div>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}