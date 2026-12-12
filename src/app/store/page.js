"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Heart, RefreshCw } from "lucide-react";
import { useDebounce } from "use-debounce";
import ChatBot from "../Components/Chatbot";
import { apiFetch } from "@/lib/api";
import { PRODUCTS_URL, PRICE_MAX, WHATSAPP_NUMBER } from "@/lib/config";
import { useSession, logout, authFetch, SessionExpiredError } from "@/lib/auth";
import { useLocalStorageState, useToasts, useEscape } from "./hooks";
import {
  StoreHeader, ProductCard, ProductSkeleton, CartDrawer, WishlistRow, OrdersList,
  FilterSheet, ProductModal, RatingModal, Toasts, DEFAULT_FILTERS, SORT_OPTIONS, formatPrice, shopOf,
} from "./components";

// Only keep the fields the cart and wishlist need, so localStorage stays small.
const slim = (p) => ({
  _id: p._id, title: p.title, price: Number(p.price) || 0, imgSrc: p.imgSrc,
  stock: Number.isFinite(Number(p.stock)) ? Number(p.stock) : undefined,
  category: p.category, avgRating: p.avgRating, shopName: shopOf(p), unit: p.unit || "",
});

const matches = (p, q) => {
  const s = q.toLowerCase();
  return [p.title, p.description, p.category, shopOf(p)].some((v) => (v || "").toLowerCase().includes(s));
};

export default function StorePage() {
  const router = useRouter();
  const session = useSession();
  const [toasts, toast] = useToasts();

  const [activeTab, setActiveTab] = useState("products");
  const [cart, setCart] = useLocalStorageState("cart", []);
  const [wishlist, setWishlist] = useLocalStorageState("wishlist", []);
  const [orders, setOrders] = useLocalStorageState("kg_orders", []);
  const [details, setDetails] = useLocalStorageState("kg_checkout_details", { name: "", phone: "", address: "", notes: "" });

  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState(["all"]);
  const [allShops, setAllShops] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search] = useDebounce(searchInput.trim(), 400);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [ratingFor, setRatingFor] = useState(null);
  const [ratingStats, setRatingStats] = useState(null);
  const [submittingRating, setSubmittingRating] = useState(false);

  // ----- Fetch products (one request per change, stale responses ignored) -----
  const requestUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.category !== "all") params.set("category", filters.category);
    if (filters.shop && filters.shop !== "all") params.set("shop", filters.shop);
    params.set("limit", "100");
    if (filters.minRating > 0) params.set("minRating", filters.minRating);
    params.set("sortBy", filters.sortBy);
    params.set("order", filters.sortOrder);
    if (filters.minPrice > 0) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice < PRICE_MAX) params.set("maxPrice", filters.maxPrice);
    if (search) params.set("q", search);
    return `${PRODUCTS_URL}${search ? "/search" : ""}?${params}`;
  }, [filters, search]);
  const requestKey = `${requestUrl}#${reloadKey}`;
  const [result, setResult] = useState({ key: null, error: null });
  const loading = result.key !== requestKey;
  const error = loading ? null : result.error;

  useEffect(() => {
    const controller = new AbortController();
    apiFetch(requestUrl, { signal: controller.signal })
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.products) ? data.products : [];
        setProducts(list);
        // Remember every category we've seen, so filtering by one category
        // doesn't make the others disappear from the list.
        setAllCategories((prev) => {
          const seen = new Set(prev);
          list.forEach((p) => p.category?.trim() && seen.add(p.category.trim()));
          return ["all", ...[...seen].filter((c) => c !== "all").sort()];
        });
        setAllShops((prev) => {
          const seen = new Set(prev);
          list.forEach((p) => shopOf(p) && seen.add(shopOf(p)));
          return [...seen].sort();
        });
        setResult({ key: requestKey, error: null });
      })
      .catch((err) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, error: err.message });
      });
    return () => controller.abort();
  }, [requestUrl, requestKey]);

  // Keep cart and wishlist prices/stock in sync with the latest product data,
  // so a saved cart never checks out at an old price.
  useEffect(() => {
    if (products.length === 0) return;
    const byId = new Map(products.map((p) => [p._id, p]));
    const refresh = (items) => {
      let changed = false;
      const next = items.map((i) => {
        const p = byId.get(i._id);
        if (!p) return i;
        const fresh = slim(p);
        if (fresh.price !== i.price || fresh.stock !== i.stock || fresh.avgRating !== i.avgRating) {
          changed = true;
          return { ...i, ...fresh, quantity: i.quantity && fresh.stock > 0 ? Math.min(i.quantity, fresh.stock) : i.quantity };
        }
        return i;
      });
      return changed ? next : items;
    };
    setCart(refresh);
    setWishlist(refresh);
  }, [products, setCart, setWishlist]);

  // Search filters the current list right away; the server search refines it.
  const visibleProducts = useMemo(() => {
    const q = searchInput.trim();
    const shop = filters.shop && filters.shop !== "all" ? filters.shop : null;
    return products.filter((p) => (!q || matches(p, q)) && (!shop || shopOf(p) === shop));
  }, [products, searchInput, filters.shop]);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === selectedId) || wishlist.find((p) => p._id === selectedId) || null,
    [products, wishlist, selectedId]
  );

  const wishlistIds = useMemo(() => new Set(wishlist.map((w) => w._id)), [wishlist]);
  const itemCount = cart.reduce((n, i) => n + i.quantity, 0);
  const total = cart.reduce((n, i) => n + i.price * i.quantity, 0);
  const myRating = (p) => (session && p?.ratings?.find((r) => r.userId === session.userId)) || null;

  // ----- Cart -----
  const addToCart = useCallback((product, closeModal = false) => {
    if (!(product.stock > 0)) return toast("This product is out of stock", "error");
    const existing = cart.find((i) => i._id === product._id);
    if (existing && existing.quantity >= product.stock) {
      return toast(`Only ${product.stock} available`, "error");
    }
    setCart((prev) =>
      existing
        ? prev.map((i) => (i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i))
        : [...prev, { ...slim(product), quantity: 1 }]
    );
    toast(`${product.title} added to cart`, "success");
    if (closeModal) setSelectedId(null);
  }, [cart, setCart, toast]);

  const updateQty = useCallback((id, qty) => {
    setCart((prev) =>
      qty < 1
        ? prev.filter((i) => i._id !== id)
        : prev.map((i) => (i._id === id ? { ...i, quantity: Number.isFinite(i.stock) ? Math.min(qty, i.stock) : qty } : i))
    );
  }, [setCart]);

  const removeFromCart = useCallback((id) => setCart((prev) => prev.filter((i) => i._id !== id)), [setCart]);

  const toggleWishlist = useCallback((product) => {
    const had = wishlistIds.has(product._id);
    setWishlist((prev) => (had ? prev.filter((i) => i._id !== product._id) : [...prev, slim(product)]));
    toast(had ? "Removed from wishlist" : "Saved to wishlist");
  }, [wishlistIds, setWishlist, toast]);

  const checkout = () => {
    if (cart.length === 0) return;
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const lines = cart.map((i) => `• ${i.title}${i.unit ? ` (${i.unit})` : ""} × ${i.quantity} = ${formatPrice(i.price * i.quantity)}`);
    const message = [
      `*New order #${id.slice(-6).toUpperCase()}*`,
      "",
      ...lines,
      "",
      `*Total: ${formatPrice(total)}*`,
      "",
      `Name: ${details.name.trim()}`,
      `Phone: ${details.phone.trim()}`,
      `Address: ${details.address.trim()}`,
      details.notes?.trim() ? `Notes: ${details.notes.trim()}` : null,
      session ? `Account: ${session.username}` : null,
    ].filter((l) => l !== null).join("\n");

    // No "noopener" feature here: with it window.open always returns null and
    // we couldn't tell a blocked pop-up from a working one.
    const win = window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
    if (!win) {
      toast("Please allow pop-ups to open WhatsApp", "error");
      return;
    }
    win.opener = null;
    setOrders((prev) => [{ id, createdAt: new Date().toISOString(), items: cart, total }, ...prev].slice(0, 20));
    setCart([]);
    setIsCartOpen(false);
    toast("Order sent to WhatsApp. We'll confirm it there.", "success");
  };

  const reorder = (order) => {
    const byId = new Map(products.map((p) => [p._id, p]));
    let skipped = 0;
    setCart((prev) => {
      const next = [...prev];
      order.items.forEach((item) => {
        const live = byId.get(item._id) || item;
        if (!(live.stock > 0)) { skipped++; return; }
        const idx = next.findIndex((i) => i._id === item._id);
        const qty = Math.min(item.quantity + (idx >= 0 ? next[idx].quantity : 0), live.stock);
        if (idx >= 0) next[idx] = { ...next[idx], ...slim(live), quantity: qty };
        else next.push({ ...slim(live), quantity: Math.min(item.quantity, live.stock) });
      });
      return next;
    });
    setIsCartOpen(true);
    if (skipped) toast(`${skipped} item(s) are out of stock and weren't added`, "error");
  };

  // ----- Product details & ratings -----
  const openProduct = useCallback((product) => {
    setSelectedId(product._id);
    setRatingStats(null);
    apiFetch(`${PRODUCTS_URL}/${product._id}/ratings`).then(setRatingStats).catch(() => {});
  }, []);

  const openRating = (product) => {
    if (!session) {
      toast("Log in to rate products");
      router.push("/login?next=/store");
      return;
    }
    setRatingFor(product);
  };

  const submitRating = async ({ rating, review }) => {
    if (!session || !ratingFor || submittingRating) return;
    setSubmittingRating(true);
    try {
      const updated = await authFetch(`${PRODUCTS_URL}/${ratingFor._id}/rate`, {
        method: "POST",
        body: { userId: session.userId, username: session.username, rating, review },
      });
      const product = updated?.product || updated;
      if (product?._id) setProducts((prev) => prev.map((p) => (p._id === product._id ? product : p)));
      apiFetch(`${PRODUCTS_URL}/${ratingFor._id}/ratings`).then(setRatingStats).catch(() => {});
      setRatingFor(null);
      toast("Thanks for your rating!", "success");
    } catch (err) {
      if (err instanceof SessionExpiredError) {
        setRatingFor(null);
        toast(err.message, "error");
        router.push("/login?expired=1&next=/store");
        return;
      }
      toast(`Couldn't submit rating: ${err.message}`, "error");
    } finally {
      setSubmittingRating(false);
    }
  };

  const onLogout = () => {
    logout();
    toast("Logged out");
  };

  // Escape closes the top-most layer.
  const closeTop = useCallback(() => {
    if (ratingFor) setRatingFor(null);
    else if (selectedId) setSelectedId(null);
    else if (isFilterOpen) setIsFilterOpen(false);
    else if (isCartOpen) setIsCartOpen(false);
  }, [ratingFor, selectedId, isFilterOpen, isCartOpen]);
  useEscape(!!(ratingFor || selectedId || isFilterOpen || isCartOpen), closeTop);

  // Lock page scroll while an overlay is open.
  const overlayOpen = !!(ratingFor || selectedId || isFilterOpen || isCartOpen);
  useEffect(() => {
    document.body.style.overflow = overlayOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [overlayOpen]);

  const filtersActive =
    filters.category !== DEFAULT_FILTERS.category || (filters.shop && filters.shop !== "all") || filters.minRating > 0 || filters.minPrice > 0 || filters.maxPrice < PRICE_MAX;
  const resetAll = () => { setSearchInput(""); setFilters(DEFAULT_FILTERS); };
  const sortLabel = SORT_OPTIONS.find((o) => o.value === filters.sortBy && o.order === filters.sortOrder)?.label;

  return (
    <div className="min-h-screen bg-paper text-ink dark:text-white">
      <StoreHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        itemCount={itemCount}
        wishlistCount={wishlist.length}
        session={session}
        onOpenCart={() => setIsCartOpen(true)}
        onLogout={onLogout}
      />

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex md:hidden mb-6 border-b border-gray-200 dark:border-gray-800">
          {[["products", "Shop"], ["wishlist", `Wishlist${wishlist.length ? ` (${wishlist.length})` : ""}`], ["orders", "Orders"]].map(([id, label]) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`flex-1 py-3 text-sm font-medium ${activeTab === id ? "text-leaf-700 dark:text-leaf-400 border-b-2 border-leaf-700" : "text-gray-500"}`}>
              {label}
            </button>
          ))}
        </div>

        {activeTab === "products" && (
          <>
            <div className="relative isolate overflow-hidden rounded-3xl bg-leaf-900 p-7 sm:p-10 mb-8">
              <Image src="/images/NonToxic.png" alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-35" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-r from-leaf-950/90 via-leaf-950/60 to-transparent" />
              <p className="eyebrow text-turmeric-300">The Krushi Gowrava shop</p>
              <h1 className="mt-3 max-w-xl text-3xl sm:text-5xl font-semibold text-white leading-tight">Naturally farmed, honestly priced.</h1>
              <p className="mt-3 max-w-lg text-white/80">Order online and confirm on WhatsApp. Delivered fresh from our farms to your door.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-grow">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search products…"
                  aria-label="Search products"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-ink/10 rounded-full text-sm focus:outline-none focus:border-leaf-500 focus:ring-4 focus:ring-leaf-100"
                />
              </div>
              <button onClick={() => setIsFilterOpen(true)}
                className={`px-5 py-3 rounded-full text-sm font-medium flex items-center justify-center gap-2 ${filtersActive ? "bg-leaf-700 text-white" : "bg-white ring-1 ring-ink/10 hover:ring-ink/25"}`}>
                <SlidersHorizontal size={16} /> Filters · {sortLabel}
              </button>
            </div>

            {filters.shop && filters.shop !== "all" && (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-leaf-50 px-4 py-3 ring-1 ring-leaf-100">
                <p className="text-sm">Showing products from <span className="font-semibold text-leaf-800">{filters.shop}</span></p>
                <button onClick={() => setFilters((f) => ({ ...f, shop: "all" }))} className="text-sm font-semibold text-leaf-700 hover:underline">Show all shops</button>
              </div>
            )}
            <div className="flex overflow-x-auto pb-2 mb-6 gap-2 hide-scrollbar">
              {allCategories.map((c) => (
                <button key={c} onClick={() => setFilters((f) => ({ ...f, category: c }))}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filters.category === c ? "bg-ink text-white" : "bg-white ring-1 ring-ink/10 text-ink/75 hover:ring-ink/25"}`}>
                  {c === "all" ? "All" : c}
                </button>
              ))}
            </div>

            {loading && products.length === 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {Array.from({ length: 8 }, (_, i) => <ProductSkeleton key={i} />)}
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-500 mb-4">{error}</p>
                <button onClick={() => setReloadKey((k) => k + 1)} className="px-4 py-2 bg-leaf-700 text-white rounded-full text-sm font-medium inline-flex items-center gap-2">
                  <RefreshCw size={16} /> Try again
                </button>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400 mb-4">No products match. Try a different search or filter.</p>
                <button onClick={resetAll} className="px-4 py-2 bg-leaf-700 text-white rounded-full text-sm font-medium">Reset filters</button>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3" aria-live="polite">
                  {visibleProducts.length} product{visibleProducts.length !== 1 && "s"}
                  {loading && " · updating…"}
                </p>
                <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 transition-opacity ${loading ? "opacity-60" : ""}`}>
                  {visibleProducts.map((p) => (
                    <ProductCard key={p._id} product={p} wishlisted={wishlistIds.has(p._id)} onOpen={openProduct} onToggleWishlist={toggleWishlist} onAddToCart={addToCart} />
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {activeTab === "wishlist" && (
          <>
            <h1 className="text-2xl font-bold mb-6">Your wishlist</h1>
            {wishlist.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl">
                <Heart size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <h3 className="text-lg font-medium mb-2">Your wishlist is empty</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Tap the heart on a product to save it here.</p>
                <button onClick={() => setActiveTab("products")} className="bg-leaf-700 text-white py-2 px-6 rounded-full font-medium">Browse products</button>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden">
                {wishlist.map((item) => (
                  <WishlistRow key={item._id} item={item} onAddToCart={addToCart} onOpen={openProduct}
                    onRemove={(id) => setWishlist((prev) => prev.filter((i) => i._id !== id))} />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === "orders" && (
          <>
            <h1 className="text-2xl font-bold mb-6">My orders</h1>
            <OrdersList orders={orders} onReorder={reorder} />
          </>
        )}
      </main>

      <CartDrawer
        open={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        total={total}
        itemCount={itemCount}
        onQty={updateQty}
        onRemove={removeFromCart}
        onClear={() => setCart([])}
        onCheckout={checkout}
        details={details}
        setDetails={setDetails}
        onBrowse={() => setActiveTab("products")}
      />
      <FilterSheet open={isFilterOpen} onClose={() => setIsFilterOpen(false)} filters={filters} onApply={setFilters} categories={allCategories} shops={allShops} />
      <ProductModal
        open={!!selectedProduct}
        product={selectedProduct}
        stats={ratingStats}
        onClose={() => setSelectedId(null)}
        wishlisted={selectedProduct ? wishlistIds.has(selectedProduct._id) : false}
        onToggleWishlist={toggleWishlist}
        onAddToCart={addToCart}
        onRate={openRating}
        myRating={myRating(selectedProduct)}
        onShop={(shop) => { setSelectedId(null); setActiveTab("products"); setFilters((f) => ({ ...f, shop })); window.scrollTo({ top: 0, behavior: "smooth" }); }}
      />
      <RatingModal
        open={!!ratingFor}
        product={ratingFor}
        initial={myRating(ratingFor)}
        submitting={submittingRating}
        onClose={() => setRatingFor(null)}
        onSubmit={submitRating}
      />
      <Toasts toasts={toasts} />
      <ChatBot />
    </div>
  );
}
