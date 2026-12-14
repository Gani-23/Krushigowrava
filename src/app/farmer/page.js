"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus, Pencil, Trash2, Store, LogOut, Package, PackageX, Star, X, Upload, Link2, Minus, MapPin, Loader2, ExternalLink, Search,
} from "lucide-react";
import { PRODUCTS_URL } from "@/lib/config";
import { useSession, logout, authFetch, isFarmer, SessionExpiredError, SHOP_URL, updateSessionShop } from "@/lib/auth";
import { useToasts } from "../store/hooks";
import { Toasts, formatPrice } from "../store/components";

const noopSubscribe = () => () => {};
const EMPTY = { title: "", category: "", price: "", unit: "kg", stock: "", description: "", imgSrc: "" };
const UNITS = ["kg", "500 g", "250 g", "litre", "500 ml", "dozen", "piece", "bunch", "pack"];
// Sample photos that ship with the site (used by the demo data).
const isBundledImage = (src) => /^\/images\/products\/[a-z0-9-]+\.(svg|png|jpe?g|webp)$/.test(src || "");
const MAX_DATA_URL = 850 * 1024;

// Shrink a photo in the browser so it can be stored with the product.
async function fileToDataUrl(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const q of [0.82, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL("image/jpeg", q);
    if (url.length <= MAX_DATA_URL) return url;
  }
  throw new Error("That photo is too large. Please choose a smaller one.");
}

export default function FarmerDashboard() {
  const router = useRouter();
  const session = useSession();
  const [toasts, toast] = useToasts();
  const [products, setProducts] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | product
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState(null);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const handleError = useCallback(
    (err) => {
      if (err instanceof SessionExpiredError) {
        router.replace("/farmer/login?expired=1&next=/farmer");
        return;
      }
      toast(err.message, "error");
    },
    [router, toast]
  );

  const load = useCallback(() => {
    authFetch(`${PRODUCTS_URL}/mine`)
      .then((data) => setProducts(data?.products || []))
      .catch((err) => {
        if (err instanceof SessionExpiredError) return handleError(err);
        setLoadError(err.message);
        setProducts([]);
      });
  }, [handleError]);

  useEffect(() => {
    if (!hydrated) return;
    if (!session) {
      router.replace("/farmer/login?next=/farmer");
      return;
    }
    if (!isFarmer(session)) return;
    load();
    // The saved session can be out of date (for example, the shop was approved
    // after the farmer logged in), so read the shop and its status fresh.
    authFetch(SHOP_URL)
      .then((data) => { if (data?.shop) updateSessionShop(data.shop); })
      .catch(() => {});
    // Load once per signed-in user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, session?.userId]);

  const stats = useMemo(() => {
    const list = products || [];
    const rated = list.filter((p) => p.totalRatings > 0);
    return {
      total: list.length,
      inStock: list.filter((p) => p.stock > 0).length,
      out: list.filter((p) => p.stock <= 0).length,
      rating: rated.length ? rated.reduce((n, p) => n + p.avgRating, 0) / rated.length : 0,
    };
  }, [products]);

  const categories = useMemo(() => [...new Set((products || []).map((p) => p.category).filter(Boolean))], [products]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (products || []).filter((p) => !q || p.title.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q));
  }, [products, query]);

  const saveProduct = async (data) => {
    const isNew = editing === "new";
    const saved = await authFetch(isNew ? PRODUCTS_URL : `${PRODUCTS_URL}/${editing._id}`, { method: isNew ? "POST" : "PUT", body: data });
    setProducts((prev) => (isNew ? [saved, ...prev] : prev.map((p) => (p._id === saved._id ? saved : p))));
    setEditing(null);
    toast(isNew ? "Product added to your shop" : "Product updated", "success");
  };

  const adjustStock = async (product, delta) => {
    const stock = Math.max(0, product.stock + delta);
    if (stock === product.stock) return;
    setBusyId(product._id);
    setProducts((prev) => prev.map((p) => (p._id === product._id ? { ...p, stock } : p)));
    try {
      const saved = await authFetch(`${PRODUCTS_URL}/${product._id}`, { method: "PUT", body: { stock } });
      setProducts((prev) => prev.map((p) => (p._id === saved._id ? saved : p)));
    } catch (err) {
      setProducts((prev) => prev.map((p) => (p._id === product._id ? product : p)));
      handleError(err);
    } finally {
      setBusyId(null);
    }
  };

  const deleteProduct = async (product) => {
    setBusyId(product._id);
    try {
      await authFetch(`${PRODUCTS_URL}/${product._id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setConfirmDelete(null);
      toast("Product deleted");
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
  };

  const onLogout = () => {
    logout();
    router.push("/farmer/login");
  };

  if (!hydrated || !session) {
    return <div className="flex min-h-screen items-center justify-center bg-paper"><Loader2 className="animate-spin text-leaf-700" /></div>;
  }

  if (!isFarmer(session)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper p-6">
        <div className="card max-w-md p-8 text-center">
          <Store className="mx-auto text-leaf-700" size={40} />
          <h1 className="mt-4 text-3xl font-semibold">This is a customer account</h1>
          <p className="mt-3 text-ink/65">To sell on Krushi Gowrava you need a farmer account with a shop.</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={() => { logout(); router.push("/farmer/signup"); }} className="btn btn-primary">Open a farmer shop</button>
            <Link href="/store" className="btn btn-outline">Back to the store</Link>
          </div>
        </div>
      </main>
    );
  }

  const shop = session.shop;
  // Shops from before approval existed have no status and are live.
  const shopLive = !shop?.status || shop.status === "approved";

  return (
    <div className="min-h-screen bg-paper pb-24">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-leaf-900 text-white">
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <Image src="/images/krushi.png" alt="" width={80} height={80} className="h-10 w-10 shrink-0 rounded-full bg-white p-0.5" />
            <span className="truncate font-display text-lg font-semibold">
              <span className="hidden sm:inline">Krushi Gowrava · </span>Farmer
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/store" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm text-white/80 hover:bg-white/10 sm:flex">
              <ExternalLink size={16} /> View store
            </Link>
            <button onClick={onLogout} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-white/80 hover:bg-white/10" aria-label="Log out">
              <LogOut size={16} /> <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container-x py-8">
        {/* Shop card */}
        <section className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700"><Store size={28} /></span>
            <div>
              <p className="eyebrow">Your shop</p>
              <h1 className="mt-1 text-3xl font-semibold">{shop?.name || "Set up your shop"}</h1>
              {shop?.address && <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/60"><MapPin size={14} /> {shop.address}</p>}
              <p className="mt-1 text-sm text-ink/50">Signed in as {session.name || session.username}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setShopOpen(true)} className="btn btn-outline"><Pencil size={16} /> Edit shop</button>
            <button onClick={() => setEditing("new")} className="btn btn-primary" disabled={!shop?.name}><Plus size={16} /> Add product</button>
          </div>
        </section>
        {!shop?.name && (
          <p className="mt-3 rounded-xl bg-turmeric-100 px-4 py-3 text-sm text-ink">Add your shop name and address before listing products.</p>
        )}
        {shop?.name && shop?.status === "pending" && (
          <p role="status" className="mt-3 rounded-xl bg-turmeric-100 px-4 py-3 text-sm text-ink">
            <strong>Your shop is waiting for approval.</strong> You can add products now. Customers will see them in the store once Krushi Gowrava approves your shop.
          </p>
        )}
        {shop?.name && shop?.status === "rejected" && (
          <p role="status" className="mt-3 rounded-xl bg-clay-500/10 px-4 py-3 text-sm text-ink">
            <strong>Your shop isn&apos;t live in the store.</strong> Your products are hidden from customers. Please contact Krushi Gowrava if you think this is a mistake.
          </p>
        )}

        {/* Stats */}
        <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { icon: Package, label: "Products", value: stats.total },
            { icon: Package, label: "In stock", value: stats.inStock },
            { icon: PackageX, label: "Out of stock", value: stats.out, warn: stats.out > 0 },
            { icon: Star, label: "Avg. rating", value: stats.rating ? stats.rating.toFixed(1) : "–" },
          ].map(({ icon: Icon, label, value, warn }) => (
            <div key={label} className="card p-5">
              <Icon size={20} className={warn ? "text-clay-500" : "text-leaf-600"} />
              <p className="mt-3 font-display text-3xl font-semibold">{products === null ? "…" : value}</p>
              <p className="text-sm text-ink/55">{label}</p>
            </div>
          ))}
        </section>

        {/* Products */}
        <section className="mt-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-3xl font-semibold">Your products</h2>
            <div className="relative sm:w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your products" aria-label="Search your products" className="input rounded-full py-2.5 pl-10" />
            </div>
          </div>

          {products === null ? (
            <div className="mt-6 space-y-3">{[0, 1, 2].map((i) => <div key={i} className="card h-24 animate-pulse" />)}</div>
          ) : loadError ? (
            <div className="card mt-6 p-8 text-center">
              <p className="text-clay-600">{loadError}</p>
              <button onClick={() => { setLoadError(""); setProducts(null); load(); }} className="btn btn-primary mt-4">Try again</button>
            </div>
          ) : products.length === 0 ? (
            <div className="card mt-6 flex flex-col items-center p-10 text-center">
              <Package size={44} className="text-leaf-600" />
              <h3 className="mt-4 text-2xl font-semibold">No products yet</h3>
              <p className="mt-2 max-w-sm text-ink/60">Add your first product. {shopLive ? "It appears in the store straight away under your shop name." : "It will appear in the store under your shop name once your shop is approved."}</p>
              <button onClick={() => setEditing("new")} className="btn btn-primary mt-6" disabled={!shop?.name}><Plus size={16} /> Add your first product</button>
            </div>
          ) : (
            <ul className="mt-6 space-y-3">
              {visible.map((p) => (
                <li key={p._id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-sand">
                      {p.imgSrc && <Image src={p.imgSrc} alt="" fill sizes="80px" className="object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-semibold">{p.title}</h3>
                      <p className="text-sm text-ink/55">{p.category} · {formatPrice(p.price)}{p.unit ? ` / ${p.unit}` : ""}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-ink/50">
                        <Star size={12} className="fill-turmeric-400 text-turmeric-400" />
                        {p.totalRatings ? `${p.avgRating.toFixed(1)} (${p.totalRatings})` : "No ratings yet"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="flex items-center rounded-full ring-1 ring-ink/10" aria-label={`Stock for ${p.title}`}>
                      <button onClick={() => adjustStock(p, -1)} disabled={busyId === p._id || p.stock <= 0} className="rounded-full p-2.5 hover:bg-ink/5 disabled:opacity-40" aria-label="Decrease stock"><Minus size={16} /></button>
                      <span className={`min-w-16 text-center text-sm font-semibold ${p.stock <= 0 ? "text-clay-600" : ""}`}>{p.stock <= 0 ? "Sold out" : `${p.stock} left`}</span>
                      <button onClick={() => adjustStock(p, 1)} disabled={busyId === p._id} className="rounded-full p-2.5 hover:bg-ink/5 disabled:opacity-40" aria-label="Increase stock"><Plus size={16} /></button>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => setEditing(p)} className="rounded-full p-2.5 text-ink/70 hover:bg-ink/5" aria-label={`Edit ${p.title}`}><Pencil size={18} /></button>
                      <button onClick={() => setConfirmDelete(p)} className="rounded-full p-2.5 text-clay-600 hover:bg-clay-500/10" aria-label={`Delete ${p.title}`}><Trash2 size={18} /></button>
                    </div>
                  </div>
                </li>
              ))}
              {visible.length === 0 && <p className="py-8 text-center text-ink/55">No products match “{query}”.</p>}
            </ul>
          )}
        </section>
      </main>

      {/* Floating add button on mobile */}
      {shop?.name && (
        <button onClick={() => setEditing("new")} className="btn btn-primary fixed bottom-6 right-5 z-20 h-14 rounded-full px-6 shadow-xl sm:hidden">
          <Plus size={20} /> Add product
        </button>
      )}

      <ProductFormModal
        open={!!editing}
        live={shopLive}
        product={editing === "new" ? null : editing}
        categories={categories}
        onClose={() => setEditing(null)}
        onSave={saveProduct}
        onError={handleError}
      />
      <ShopModal open={shopOpen} shop={shop} onClose={() => setShopOpen(false)} onError={handleError} onSaved={(s) => { updateSessionShop(s); setShopOpen(false); load(); toast("Shop details saved", "success"); }} />

      <AnimatePresence>
        {confirmDelete && (
          <Modal onClose={() => setConfirmDelete(null)} label="Delete product">
            <h2 className="text-2xl font-semibold">Delete “{confirmDelete.title}”?</h2>
            <p className="mt-2 text-ink/65">It will be removed from the store, along with its ratings. This can&apos;t be undone.</p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="btn btn-outline flex-1">Cancel</button>
              <button onClick={() => deleteProduct(confirmDelete)} disabled={busyId === confirmDelete._id} className="btn flex-1 bg-clay-500 text-white hover:bg-clay-600">
                {busyId === confirmDelete._id ? "Deleting…" : "Delete"}
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      <Toasts toasts={toasts} />
    </div>
  );
}

function Modal({ children, onClose, label, wide = false }) {
  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", h); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={label}
        className={`relative max-h-[94vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 sm:rounded-3xl sm:p-8 ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}
      >
        <button onClick={onClose} className="absolute right-4 top-4 rounded-full p-2 hover:bg-ink/5" aria-label="Close"><X size={20} /></button>
        {children}
      </motion.div>
    </motion.div>
  );
}

function ProductFormModal({ open, live = true, product, categories, onClose, onSave, onError }) {
  const [form, setForm] = useState(EMPTY);
  const [imageMode, setImageMode] = useState("upload");
  const [saving, setSaving] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [prevKey, setPrevKey] = useState(null);
  const key = open ? product?._id || "new" : null;
  if (key !== prevKey) {
    setPrevKey(key);
    if (open) {
      setForm(product ? { title: product.title, category: product.category, price: String(product.price), unit: product.unit || "piece", stock: String(product.stock), description: product.description, imgSrc: product.imgSrc } : EMPTY);
      setImageMode(product?.imgSrc?.startsWith("https://") ? "url" : "upload");
      setError("");
    }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    setProcessing(true);
    setError("");
    try {
      const url = await fileToDataUrl(file);
      setForm((f) => ({ ...f, imgSrc: url }));
    } catch (err) {
      setError(err.message || "Couldn't read that image.");
    } finally {
      setProcessing(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const price = Number(form.price);
    const stock = Number(form.stock);
    if (form.title.trim().length < 2) return setError("Please enter a product name.");
    if (!form.category.trim()) return setError("Please enter a category.");
    if (!Number.isFinite(price) || price < 0 || form.price === "") return setError("Please enter a valid price.");
    if (!Number.isInteger(stock) || stock < 0 || form.stock === "") return setError("Stock must be a whole number (0 or more).");
    if (form.description.trim().length < 5) return setError("Please add a short description.");
    if (!form.imgSrc) return setError("Please add a product photo.");
    if (!form.imgSrc.startsWith("data:image/") && !isBundledImage(form.imgSrc) && !/^https:\/\/\S+$/.test(form.imgSrc)) return setError("The image link must start with https://");
    setSaving(true);
    setError("");
    try {
      await onSave({ title: form.title.trim(), category: form.category.trim(), price, unit: (form.unit || "").trim() || "piece", stock, description: form.description.trim(), imgSrc: form.imgSrc });
    } catch (err) {
      setError(err.message);
      onError?.(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <Modal onClose={onClose} label={product ? "Edit product" : "Add product"} wide>
          <form onSubmit={submit} noValidate>
            <h2 className="text-3xl font-semibold">{product ? "Edit product" : "Add a product"}</h2>
            <p className="mt-1 text-sm text-ink/55">{!live ? "Customers will see it once your shop is approved." : product ? "Changes show in the store right away." : "It will be listed under your shop name."}</p>
            {error && <p role="alert" className="mt-5 rounded-xl bg-clay-500/10 px-4 py-3 text-sm text-clay-600">{error}</p>}

            <div className="mt-6 grid gap-5 sm:grid-cols-[12rem_1fr]">
              {/* Photo */}
              <div>
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand ring-1 ring-ink/10">
                  {form.imgSrc && (form.imgSrc.startsWith("data:") || isBundledImage(form.imgSrc) || /^https:\/\/\S+$/.test(form.imgSrc)) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.imgSrc} alt="Product preview" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center p-4 text-center text-sm text-ink/45">
                      {processing ? <Loader2 className="animate-spin" /> : <><Upload size={24} /><span className="mt-2">No photo yet</span></>}
                    </div>
                  )}
                </div>
                <div className="mt-3 flex rounded-full bg-sand p-1 text-xs font-medium">
                  {[["upload", Upload, "Upload"], ["url", Link2, "Link"]].map(([m, Icon, label]) => (
                    <button key={m} type="button" onClick={() => setImageMode(m)} className={`flex flex-1 items-center justify-center gap-1 rounded-full py-1.5 ${imageMode === m ? "bg-white shadow-sm" : "text-ink/60"}`}>
                      <Icon size={13} /> {label}
                    </button>
                  ))}
                </div>
                {imageMode === "upload" ? (
                  <label className="btn btn-outline mt-3 w-full cursor-pointer py-2.5">
                    <Upload size={16} /> {form.imgSrc ? "Change photo" : "Choose photo"}
                    <input type="file" accept="image/*" capture="environment" onChange={onFile} className="sr-only" />
                  </label>
                ) : (
                  <input type="url" value={form.imgSrc.startsWith("data:") ? "" : form.imgSrc} onChange={set("imgSrc")} placeholder="https://…" aria-label="Image link" className="input mt-3 py-2.5 text-sm" />
                )}
              </div>

              {/* Details */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="pf-title" className="mb-1.5 block text-sm font-medium">Product name</label>
                  <input id="pf-title" value={form.title} onChange={set("title")} maxLength={120} className="input" placeholder="e.g. Cold-pressed groundnut oil, 1 L" />
                </div>
                <div>
                  <label htmlFor="pf-cat" className="mb-1.5 block text-sm font-medium">Category</label>
                  <input id="pf-cat" list="pf-cats" value={form.category} onChange={set("category")} maxLength={60} className="input" placeholder="e.g. Oils, Honey, Vegetables" />
                  <datalist id="pf-cats">{[...new Set([...categories, "Oils", "Honey", "Vegetables", "Fruits", "Grains & more", "Dairy", "Spices", "Sweeteners"])].map((c) => <option key={c} value={c} />)}</datalist>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="pf-price" className="mb-1.5 block text-sm font-medium">Price (₹)</label>
                    <input id="pf-price" type="number" inputMode="decimal" min="0" step="0.01" value={form.price} onChange={set("price")} className="input" />
                  </div>
                  <div>
                    <label htmlFor="pf-unit" className="mb-1.5 block text-sm font-medium">Per</label>
                    <input id="pf-unit" list="pf-units" value={form.unit} onChange={set("unit")} maxLength={20} className="input" placeholder="kg" />
                    <datalist id="pf-units">{UNITS.map((u) => <option key={u} value={u} />)}</datalist>
                  </div>
                  <div>
                    <label htmlFor="pf-stock" className="mb-1.5 block text-sm font-medium">Stock</label>
                    <input id="pf-stock" type="number" inputMode="numeric" min="0" step="1" value={form.stock} onChange={set("stock")} className="input" />
                  </div>
                </div>
                <div>
                  <label htmlFor="pf-desc" className="mb-1.5 block text-sm font-medium">Description</label>
                  <textarea id="pf-desc" rows={4} value={form.description} onChange={set("description")} maxLength={3000} className="input" placeholder="How it's grown or made, size, how to use it…" />
                </div>
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button type="button" onClick={onClose} className="btn btn-outline flex-1">Cancel</button>
              <button type="submit" disabled={saving || processing} className="btn btn-primary flex-1">
                {saving ? "Saving…" : product ? "Save changes" : "Add product"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </AnimatePresence>
  );
}

function ShopModal({ open, shop, onClose, onSaved, onError }) {
  const [form, setForm] = useState({ name: "", address: "", phone: "", description: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [prevOpen, setPrevOpen] = useState(false);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setForm({ name: shop?.name || "", address: shop?.address || "", phone: shop?.phone || "", description: shop?.description || "" });
      setError("");
    }
  }
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError("Please enter your shop name.");
    if (form.address.trim().length < 5) return setError("Please enter your shop address.");
    setSaving(true);
    try {
      const data = await authFetch(SHOP_URL, { method: "PUT", body: { name: form.name.trim(), address: form.address.trim(), phone: form.phone.trim(), description: form.description.trim() } });
      onSaved(data.shop);
    } catch (err) {
      setError(err.message);
      onError?.(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <Modal onClose={onClose} label="Edit shop">
          <form onSubmit={submit} noValidate>
            <h2 className="text-3xl font-semibold">Your shop</h2>
            <p className="mt-1 text-sm text-ink/55">Customers see this name and address on your products.</p>
            {error && <p role="alert" className="mt-5 rounded-xl bg-clay-500/10 px-4 py-3 text-sm text-clay-600">{error}</p>}
            <div className="mt-6 space-y-4">
              {[["name", "Shop name", "text"], ["address", "Farm / shop address", "text"], ["phone", "Phone (optional)", "tel"]].map(([k, label, type]) => (
                <div key={k}>
                  <label htmlFor={`shop-${k}`} className="mb-1.5 block text-sm font-medium">{label}</label>
                  <input id={`shop-${k}`} type={type} value={form[k]} onChange={set(k)} className="input" />
                </div>
              ))}
              <div>
                <label htmlFor="shop-desc" className="mb-1.5 block text-sm font-medium">About your farm (optional)</label>
                <textarea id="shop-desc" rows={3} maxLength={600} value={form.description} onChange={set("description")} className="input" />
              </div>
            </div>
            <div className="mt-8 flex gap-3">
              <button type="button" onClick={onClose} className="btn btn-outline flex-1">Cancel</button>
              <button type="submit" disabled={saving} className="btn btn-primary flex-1">{saving ? "Saving…" : "Save shop"}</button>
            </div>
          </form>
        </Modal>
      )}
    </AnimatePresence>
  );
}
