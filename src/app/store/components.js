"use client";

import { memo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, ShoppingCart, Heart, Plus, Minus, Menu, ShoppingBag, ChevronRight, Star, StarHalf,
  LogOut, Trash2, Package, CheckCircle2, AlertCircle, Info, Store,
} from "lucide-react";

export const shopOf = (p) => p?.shopName || p?.sellerName || "";
import { PRICE_MAX } from "@/lib/config";

export const formatPrice = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

// "kg", "500 g", "dozen"… shown after the price as "/ kg".
export const unitOf = (p) => (p?.unit || "").trim();
export const PerUnit = ({ unit, className = "text-sm font-normal text-gray-500 dark:text-gray-400" }) =>
  unit ? <span className={className}> / {unit}</span> : null;

const FALLBACK_IMG = "/images/krushi.png";

// If a photo link breaks, show the illustration for its category instead.
const CATEGORY_IMG = { honey: "honey", vegetables: "greens", fruits: "mango", dairy: "milk", oils: "oil", spices: "spice", grains: "grain", "grains & more": "grain" };
const fallbackFor = (category) => {
  const key = CATEGORY_IMG[(category || "").trim().toLowerCase()];
  return key ? `/images/products/${key}.svg` : FALLBACK_IMG;
};

function ProductImage({ src, alt, category, ...props }) {
  const [failed, setFailed] = useState(false);
  return <Image src={!src || failed ? fallbackFor(category) : src} alt={alt || "Product"} onError={() => setFailed(true)} {...props} />;
}

// ---------- Stars ----------

export const RatingStars = memo(function RatingStars({ rating = 0, size = 16, interactive = false, onChange }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <div className="flex items-center gap-0.5" aria-label={interactive ? undefined : `${rating.toFixed?.(1) ?? rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) =>
        interactive ? (
          <button
            key={i}
            type="button"
            onClick={() => onChange?.(i)}
            aria-label={`${i} star${i > 1 ? "s" : ""}`}
            className="text-yellow-400 hover:scale-110 transition-transform"
          >
            <Star size={size} className={i <= rating ? "fill-yellow-400" : "text-gray-300"} />
          </button>
        ) : i <= full ? (
          <Star key={i} size={size} className="fill-yellow-400 text-yellow-400" />
        ) : i === full + 1 && half ? (
          <StarHalf key={i} size={size} className="fill-yellow-400 text-yellow-400" />
        ) : (
          <Star key={i} size={size} className="text-gray-300 dark:text-gray-600" />
        )
      )}
    </div>
  );
});

// ---------- Overlay helpers ----------

function Backdrop({ onClick, z = "z-40" }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm ${z}`}
      onClick={onClick}
    />
  );
}

function IconButton({ onClick, label, children, className = "" }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className={`p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 ${className}`}>
      {children}
    </button>
  );
}

// ---------- Toasts ----------

export function Toasts({ toasts }) {
  const icon = { success: CheckCircle2, error: AlertCircle, info: Info };
  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[70] flex flex-col gap-2 w-[90vw] max-w-sm" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = icon[t.kind] || Info;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm shadow-lg text-white ${
                t.kind === "error" ? "bg-red-600" : t.kind === "success" ? "bg-leaf-700" : "bg-gray-900"
              }`}
            >
              <Icon size={18} className="shrink-0" />
              {t.text}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// ---------- Header ----------

const TABS = [
  { id: "products", label: "Shop" },
  { id: "wishlist", label: "Wishlist" },
  { id: "orders", label: "My orders" },
];

export function StoreHeader({ activeTab, setActiveTab, itemCount, wishlistCount, session, onOpenCart, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-paper/85 backdrop-blur-md shadow-[0_1px_0_rgba(29,42,31,0.08)]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <IconButton onClick={() => setMobileOpen((o) => !o)} label="Menu" className="md:hidden">
              <Menu size={20} />
            </IconButton>
            <Link href="/" className="flex items-center gap-2">
              <Image src="/images/krushi.png" alt="" width={80} height={80} className="h-10 w-10 rounded-full bg-white p-0.5 shadow-sm" />
              <span className="hidden sm:inline font-display font-semibold text-xl text-ink whitespace-nowrap">Krushi Gowrava</span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`text-sm font-medium ${
                  activeTab === t.id ? "text-leaf-700 dark:text-leaf-400" : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {t.label}
                {t.id === "wishlist" && wishlistCount > 0 && <span className="ml-1 text-xs">({wishlistCount})</span>}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={onOpenCart} className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800" aria-label={`Open cart, ${itemCount} items`}>
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-leaf-600 text-white text-xs font-medium rounded-full h-5 min-w-5 flex items-center justify-center px-1">
                  {itemCount}
                </span>
              )}
            </button>

            {session ? (
              <div className="relative">
                <button onClick={() => setUserOpen((o) => !o)} className="flex items-center gap-2 p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800" aria-expanded={userOpen}>
                  <span className="h-8 w-8 bg-leaf-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                    {session.username.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:block text-sm text-gray-700 dark:text-gray-300">{session.username}</span>
                </button>
                <AnimatePresence>
                  {userOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute right-0 top-12 w-52 bg-white dark:bg-gray-800 rounded-xl shadow-lg ring-1 ring-black/5 py-2 z-50"
                    >
                      <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{session.username}</p>
                        {session.email && <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{session.email}</p>}
                      </div>
                      {(session.role === "farmer" || session.role === "admin") && (
                        <Link href="/farmer" className="w-full text-left px-4 py-2 text-sm text-leaf-700 font-medium hover:bg-gray-100 flex items-center">
                          <Store size={16} className="mr-2" /> My shop dashboard
                        </Link>
                      )}
                      <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center">
                        <LogOut size={16} className="mr-2" /> Log out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/login?next=/store" className="whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full bg-leaf-700 text-white hover:bg-leaf-800">
                Log in
              </Link>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-gray-200 dark:border-gray-800 overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {TABS.map((t) => (
                <button key={t.id} onClick={() => { setActiveTab(t.id); setMobileOpen(false); }} className="block w-full text-left py-2 text-gray-700 dark:text-gray-300">
                  {t.label}
                </button>
              ))}
              <Link href="/" className="block py-2 text-gray-700 dark:text-gray-300">Back to home</Link>
              {!session && <Link href="/farmer/login" className="block py-2 font-medium text-leaf-700">Farmer login</Link>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ---------- Product card ----------

export const ProductCard = memo(function ProductCard({ product, wishlisted, onOpen, onToggleWishlist, onAddToCart }) {
  const inStock = product.stock > 0;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative card overflow-hidden group hover:-translate-y-1 hover:shadow-xl transition-all duration-300 cursor-pointer"
      onClick={() => onOpen(product)}
    >
      <div className="aspect-square relative overflow-hidden bg-sand">
        <ProductImage
          src={product.imgSrc}
          category={product.category}
          alt={product.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        <button
          onClick={(e) => { e.stopPropagation(); onToggleWishlist(product); }}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-sm transition-all hover:scale-110 ${
            wishlisted ? "bg-rose-500 text-white" : "bg-white/80 text-gray-800 dark:bg-gray-700/80 dark:text-gray-200"
          }`}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
        >
          <Heart size={18} className={wishlisted ? "fill-white" : ""} />
        </button>
        {product.category && (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-white/90 text-ink text-xs font-medium rounded-full backdrop-blur-sm">{product.category}</span>
        )}
        {!inStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">Out of stock</span>
          </div>
        )}
        {inStock && product.stock <= 5 && (
          <span className="absolute bottom-3 left-3 z-10 px-2.5 py-1 bg-turmeric-400 text-ink font-semibold text-xs rounded-full">Only {product.stock} left</span>
        )}
      </div>

      <div className="p-4 flex flex-col">
        <h3 className="font-display text-base sm:text-lg font-semibold leading-snug text-ink line-clamp-2 sm:line-clamp-1">{product.title}</h3>
        {shopOf(product) && (
          <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-leaf-700 truncate">
            <Store size={12} className="shrink-0" /> <span className="truncate">{shopOf(product)}</span>
          </p>
        )}
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 min-h-10">{product.description}</p>
        <div className="flex items-center mt-2">
          <RatingStars rating={product.avgRating || 0} size={14} />
          <span className="ml-1 text-xs text-gray-500 dark:text-gray-400">
            {product.avgRating ? product.avgRating.toFixed(1) : "New"}
            {product.totalRatings > 0 && ` (${product.totalRatings})`}
          </span>
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-lg font-semibold leading-tight text-gray-900 dark:text-white">{formatPrice(product.price)}{unitOf(product) && <span className="block text-xs font-normal text-gray-500 dark:text-gray-400 sm:inline sm:text-sm"><span className="hidden sm:inline"> / </span><span className="sm:hidden">per </span>{unitOf(product)}</span>}</span>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
            disabled={!inStock}
            className="rounded-full py-2 px-3 sm:px-4 flex items-center gap-1.5 text-sm font-semibold bg-leaf-700 text-white hover:bg-leaf-800 disabled:bg-gray-300 disabled:text-gray-600 dark:disabled:bg-gray-700 dark:disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Plus size={16} /> Add
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
});

export function ProductSkeleton() {
  return (
    <div className="card overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200 dark:bg-gray-700" />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
      </div>
    </div>
  );
}

// ---------- Cart ----------

function CartLine({ item, onQty, onRemove }) {
  const max = Number.isFinite(item.stock) ? item.stock : Infinity;
  return (
    <div className="flex items-start gap-3 py-4 border-b border-gray-200 dark:border-gray-700">
      <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-gray-100 dark:bg-gray-800 relative">
        <ProductImage src={item.imgSrc} category={item.category} alt={item.title} fill sizes="80px" className="object-cover" />
      </div>
      <div className="flex-grow min-w-0">
        <h4 className="font-medium text-gray-900 dark:text-white truncate">{item.title}</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">{formatPrice(item.price)} {unitOf(item) ? `per ${unitOf(item)}` : "each"}</p>
        <div className="flex justify-between items-center mt-2">
          <div className="flex items-center">
            <button onClick={() => onQty(item._id, item.quantity - 1)} className="p-1 rounded-full bg-gray-100 dark:bg-gray-800" aria-label="Decrease quantity">
              <Minus size={14} />
            </button>
            <span className="mx-2 w-6 text-center">{item.quantity}</span>
            <button
              onClick={() => onQty(item._id, item.quantity + 1)}
              disabled={item.quantity >= max}
              className="p-1 rounded-full bg-gray-100 dark:bg-gray-800 disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <Plus size={14} />
            </button>
          </div>
          <span className="font-semibold text-gray-900 dark:text-white">{formatPrice(item.price * item.quantity)}</span>
        </div>
        {item.stock === 0 && <p className="text-xs text-red-500 mt-1">This item is now out of stock</p>}
      </div>
      <IconButton onClick={() => onRemove(item._id)} label={`Remove ${item.title}`} className="text-gray-400">
        <X size={18} />
      </IconButton>
    </div>
  );
}

const PHONE_RE = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/;

export function CartDrawer({ open, onClose, cart, total, itemCount, onQty, onRemove, onClear, onCheckout, details, setDetails, onBrowse }) {
  const [step, setStep] = useState("cart");
  const [errors, setErrors] = useState({});
  const unavailable = cart.some((i) => i.stock === 0);

  const close = () => { setStep("cart"); onClose(); };

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!details.name?.trim()) errs.name = "Please enter your name";
    if (!PHONE_RE.test((details.phone || "").replace(/\s/g, ""))) errs.phone = "Enter a valid 10-digit mobile number";
    if (!details.address?.trim() || details.address.trim().length < 10) errs.address = "Please enter your full delivery address";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onCheckout();
    setStep("cart");
  };

  const input = "w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-leaf-600";

  return (
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClick={close} />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full sm:w-[26rem] bg-white dark:bg-gray-900 shadow-xl z-50 flex flex-col"
            role="dialog"
            aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-lg font-medium flex items-center gap-2">
                {step === "details" ? "Delivery details" : <><ShoppingBag size={18} /> Your cart</>}
              </h2>
              <div className="flex items-center gap-1">
                {step === "cart" && cart.length > 0 && (
                  <button onClick={onClear} className="text-xs text-gray-500 hover:text-red-600 flex items-center gap-1 px-2 py-1">
                    <Trash2 size={14} /> Clear
                  </button>
                )}
                <IconButton onClick={close} label="Close cart"><X size={20} /></IconButton>
              </div>
            </div>

            {step === "cart" ? (
              <>
                <div className="flex-grow overflow-y-auto px-4">
                  {cart.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-6">
                      <ShoppingCart size={48} className="text-gray-300 dark:text-gray-600 mb-4" />
                      <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
                      <p className="text-gray-500 dark:text-gray-400 mb-6">Add items to your cart to check out.</p>
                      <button onClick={() => { close(); onBrowse(); }} className="bg-leaf-700 text-white py-2 px-6 rounded-full font-medium">
                        Continue shopping
                      </button>
                    </div>
                  ) : (
                    cart.map((item) => <CartLine key={item._id} item={item} onQty={onQty} onRemove={onRemove} />)
                  )}
                </div>
                {cart.length > 0 && (
                  <div className="border-t border-gray-200 dark:border-gray-800 p-4">
                    <div className="flex justify-between mb-4">
                      <span className="text-gray-500 dark:text-gray-400">Subtotal ({itemCount} items)</span>
                      <span className="font-semibold">{formatPrice(total)}</span>
                    </div>
                    {unavailable && <p className="text-xs text-red-500 mb-2">Remove out-of-stock items to check out.</p>}
                    <button
                      onClick={() => setStep("details")}
                      disabled={unavailable}
                      className="w-full bg-leaf-700 hover:bg-leaf-800 disabled:bg-gray-400 text-white rounded-full py-3 flex items-center justify-center gap-2 font-medium"
                    >
                      Checkout via WhatsApp <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <form onSubmit={submit} className="flex-grow flex flex-col overflow-y-auto" noValidate>
                <div className="p-4 space-y-4 flex-grow">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    We'll open WhatsApp with your order and these details filled in, so you can send it to us.
                  </p>
                  {[
                    { k: "name", label: "Full name", auto: "name" },
                    { k: "phone", label: "Mobile number", auto: "tel", type: "tel" },
                  ].map((f) => (
                    <div key={f.k}>
                      <label className="block text-sm font-medium mb-1" htmlFor={`co-${f.k}`}>{f.label}</label>
                      <input id={`co-${f.k}`} type={f.type || "text"} autoComplete={f.auto} className={input} value={details[f.k] || ""} onChange={(e) => setDetails({ ...details, [f.k]: e.target.value })} />
                      {errors[f.k] && <p className="text-xs text-red-500 mt-1">{errors[f.k]}</p>}
                    </div>
                  ))}
                  <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="co-address">Delivery address</label>
                    <textarea id="co-address" rows={3} autoComplete="street-address" className={input} value={details.address || ""} onChange={(e) => setDetails({ ...details, address: e.target.value })} />
                    {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="co-notes">Notes (optional)</label>
                    <textarea id="co-notes" rows={2} className={input} value={details.notes || ""} onChange={(e) => setDetails({ ...details, notes: e.target.value })} placeholder="Preferred delivery time, landmark…" />
                  </div>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-800 p-4 flex gap-3">
                  <button type="button" onClick={() => setStep("cart")} className="flex-1 py-3 border border-gray-300 dark:border-gray-700 rounded-full">Back</button>
                  <button type="submit" className="flex-1 py-3 bg-leaf-700 hover:bg-leaf-800 text-white rounded-full font-medium">
                    Send order · {formatPrice(total)}
                  </button>
                </div>
              </form>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// ---------- Wishlist & orders ----------

export function WishlistRow({ item, onAddToCart, onRemove, onOpen }) {
  const inStock = item.stock > 0;
  return (
    <div className="flex items-center gap-4 p-4 border-b border-gray-200 dark:border-gray-700 last:border-0">
      <button onClick={() => onOpen(item)} className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-gray-100 dark:bg-gray-800 relative">
        <ProductImage src={item.imgSrc} category={item.category} alt={item.title} fill sizes="64px" className="object-cover" />
      </button>
      <div className="flex-grow min-w-0">
        <h4 className="font-medium truncate">{item.title}</h4>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <RatingStars rating={item.avgRating || 0} size={12} />
          <span className="text-sm text-gray-500 dark:text-gray-400">{formatPrice(item.price)}{unitOf(item) && ` / ${unitOf(item)}`}</span>
          {!inStock && <span className="text-xs text-red-500">Out of stock</span>}
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={() => onAddToCart(item)} disabled={!inStock} className="p-2 rounded-full bg-leaf-700 text-white disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed" aria-label="Add to cart">
          <ShoppingCart size={16} />
        </button>
        <button onClick={() => onRemove(item._id)} className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500" aria-label="Remove from wishlist">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

export function OrdersList({ orders, onReorder }) {
  if (orders.length === 0) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl">
        <Package size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
        <h3 className="text-lg font-medium mb-2">No orders yet</h3>
        <p className="text-gray-500 dark:text-gray-400">Orders you send from this device appear here.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <div key={o.id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 ring-1 ring-black/5">
          <div className="flex justify-between items-start gap-4">
            <div>
              <p className="font-medium">Order #{o.id.slice(-6).toUpperCase()}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(o.createdAt).toLocaleString("en-IN")}</p>
            </div>
            <span className="font-semibold">{formatPrice(o.total)}</span>
          </div>
          <ul className="mt-3 text-sm text-gray-600 dark:text-gray-300 space-y-1">
            {o.items.map((i) => (
              <li key={i._id} className="flex justify-between">
                <span>{i.title} × {i.quantity}{unitOf(i) && ` (${unitOf(i)})`}</span>
                <span>{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <button onClick={() => onReorder(o)} className="mt-3 text-sm font-medium text-leaf-700 dark:text-leaf-400 hover:underline">
            Order again
          </button>
        </div>
      ))}
    </div>
  );
}

// ---------- Filters ----------

export const SORT_OPTIONS = [
  { label: "Latest", value: "createdAt", order: "desc" },
  { label: "Price: low to high", value: "price", order: "asc" },
  { label: "Price: high to low", value: "price", order: "desc" },
  { label: "Top rated", value: "avgRating", order: "desc" },
];

export const DEFAULT_FILTERS = { category: "all", shop: "all", minRating: 0, sortBy: "createdAt", sortOrder: "desc", minPrice: 0, maxPrice: PRICE_MAX };

export function FilterSheet({ open, onClose, filters, onApply, categories, shops = [] }) {
  // Edit a draft and apply it in one go, instead of refetching on every keystroke.
  const [draft, setDraft] = useState(filters);
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setDraft(filters);
  }

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const priceError = draft.minPrice > draft.maxPrice ? "Minimum price can't be more than maximum." : "";
  const chip = (active) => `px-3 py-1.5 rounded-full text-sm ${active ? "bg-leaf-700 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"}`;

  return (
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClick={onClose} />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed bottom-0 inset-x-0 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[32rem] bg-white dark:bg-gray-900 rounded-t-2xl z-50 p-6 max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-label="Filters and sort"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium">Filters & sort</h3>
              <IconButton onClick={onClose} label="Close filters"><X size={20} /></IconButton>
            </div>
            <div className="space-y-6">
              <section>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Category</h4>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <button key={c} onClick={() => set({ category: c })} className={chip(draft.category === c)}>
                      {c === "all" ? "All" : c}
                    </button>
                  ))}
                </div>
              </section>
              {shops.length > 0 && (
                <section>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Shop</h4>
                  <div className="flex flex-wrap gap-2">
                    {["all", ...shops].map((s) => (
                      <button key={s} onClick={() => set({ shop: s })} className={chip((draft.shop || "all") === s)}>
                        {s === "all" ? "All shops" : s}
                      </button>
                    ))}
                  </div>
                </section>
              )}
              <section>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Price range (₹)</h4>
                <div className="flex items-center gap-4">
                  <input type="number" min="0" inputMode="numeric" aria-label="Minimum price" value={draft.minPrice}
                    onChange={(e) => set({ minPrice: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800" />
                  <span className="text-gray-500">to</span>
                  <input type="number" min="0" inputMode="numeric" aria-label="Maximum price" value={draft.maxPrice}
                    onChange={(e) => set({ maxPrice: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800" />
                </div>
                {priceError && <p className="text-xs text-red-500 mt-1">{priceError}</p>}
              </section>
              <section>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Sort by</h4>
                <div className="grid grid-cols-2 gap-3">
                  {SORT_OPTIONS.map((o) => (
                    <button key={o.value + o.order} onClick={() => set({ sortBy: o.value, sortOrder: o.order })}
                      className={`py-2 px-3 rounded-lg text-sm ${draft.sortBy === o.value && draft.sortOrder === o.order ? "bg-leaf-700 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"}`}>
                      {o.label}
                    </button>
                  ))}
                </div>
              </section>
              <section>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Minimum rating</h4>
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2, 3, 4].map((r) => (
                    <button key={r} onClick={() => set({ minRating: r })} className={chip(draft.minRating === r)}>
                      {r === 0 ? "Any" : `${r}★ & up`}
                    </button>
                  ))}
                </div>
              </section>
            </div>
            <div className="mt-8 flex gap-3">
              <button onClick={() => setDraft(DEFAULT_FILTERS)} className="flex-1 py-3 border border-gray-300 dark:border-gray-700 rounded-full">Reset</button>
              <button onClick={() => { onApply(draft); onClose(); }} disabled={!!priceError}
                className="flex-1 py-3 bg-leaf-700 text-white rounded-full font-medium disabled:bg-gray-400">
                Apply
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ---------- Product details ----------

export function ProductModal({ product, stats, open, onClose, wishlisted, onToggleWishlist, onAddToCart, onRate, myRating, onShop }) {
  const [showAll, setShowAll] = useState(false);
  const reviews = (product?.ratings || []).filter((r) => r.review?.trim()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const visible = showAll ? reviews : reviews.slice(0, 3);
  const inStock = product?.stock > 0;

  return (
    <AnimatePresence onExitComplete={() => setShowAll(false)}>
      {open && product && (
        <>
          <Backdrop onClick={onClose} />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed bottom-0 inset-x-0 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[44rem] bg-white dark:bg-gray-900 rounded-t-2xl z-50 max-h-[92vh] overflow-y-auto"
            role="dialog"
            aria-label={product.title}
          >
            <div className="md:flex">
              <div className="relative aspect-square md:w-1/2 shrink-0">
                <ProductImage src={product.imgSrc} category={product.category} alt={product.title} fill className="object-cover md:rounded-tl-2xl" sizes="(max-width: 768px) 100vw, 352px" />
                {product.category && <span className="absolute top-4 left-4 px-3 py-1 bg-black/70 text-white text-sm rounded-full">{product.category}</span>}
                <IconButton onClick={onClose} label="Close" className="absolute top-4 right-4 bg-white/80 dark:bg-gray-800/80 md:hidden"><X size={20} /></IconButton>
              </div>
              <div className="p-6 md:w-1/2 relative">
                <IconButton onClick={onClose} label="Close" className="absolute top-3 right-3 hidden md:block"><X size={20} /></IconButton>
                <h2 className="text-xl font-semibold pr-8">{product.title}</h2>
                <p className="text-2xl font-bold mt-1">{formatPrice(product.price)}<PerUnit unit={unitOf(product)} className="text-base font-normal text-gray-500 dark:text-gray-400" /></p>
                <div className="flex items-center mt-2 gap-2 flex-wrap">
                  <RatingStars rating={product.avgRating || 0} />
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {product.avgRating ? product.avgRating.toFixed(1) : "No ratings yet"}
                    {product.totalRatings > 0 && ` · ${product.totalRatings} rating${product.totalRatings > 1 ? "s" : ""}`}
                  </span>
                </div>
                <button onClick={() => onRate(product)} className="mt-2 text-sm font-medium text-leaf-700 dark:text-leaf-400 hover:underline">
                  {myRating ? `Edit your rating (${myRating.rating}★)` : "Rate this product"}
                </button>
                <p className={`text-sm mt-3 ${inStock ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
                  {inStock ? `In stock · ${product.stock} available` : "Out of stock"}
                </p>
                <p className="text-gray-700 dark:text-gray-300 mt-3 whitespace-pre-line">{product.description}</p>

                {(shopOf(product) || product.sellerAddress) && (
                  <div className="mt-4 flex items-start gap-3 rounded-2xl bg-leaf-50 p-4 text-sm">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-leaf-700"><Store size={20} /></span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-leaf-700">Sold by</p>
                      <p className="font-display text-base font-semibold text-ink">{shopOf(product)}</p>
                      {product.shopName && product.sellerName && product.sellerName !== product.shopName && <p className="text-ink/60">{product.sellerName}</p>}
                      {product.sellerAddress && <p className="text-ink/55">{product.sellerAddress}</p>}
                      {onShop && shopOf(product) && (
                        <button onClick={() => onShop(shopOf(product))} className="mt-1 font-semibold text-leaf-700 hover:underline">
                          See all from this shop →
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <button onClick={() => onToggleWishlist(product)}
                    className={`flex-1 py-3 rounded-full flex items-center justify-center gap-2 ${wishlisted ? "bg-rose-500 text-white" : "border border-gray-300 dark:border-gray-700"}`}>
                    <Heart size={18} className={wishlisted ? "fill-white" : ""} /> {wishlisted ? "Saved" : "Save"}
                  </button>
                  <button onClick={() => onAddToCart(product, true)} disabled={!inStock}
                    className="flex-[2] py-3 bg-leaf-700 hover:bg-leaf-800 text-white rounded-full font-medium disabled:bg-gray-300 disabled:text-gray-600 dark:disabled:bg-gray-700 disabled:cursor-not-allowed">
                    {inStock ? "Add to cart" : "Out of stock"}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-6 pb-8">
              {stats?.totalRatings > 0 && (
                <section className="mt-2 mb-6">
                  <h3 className="font-medium mb-3">Rating breakdown</h3>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = stats.ratingCounts?.[star] || 0;
                      return (
                        <div key={star} className="flex items-center text-sm">
                          <span className="w-8 text-gray-600 dark:text-gray-400">{star}★</span>
                          <div className="flex-grow mx-2 bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                            <div className="bg-yellow-400 h-full rounded-full" style={{ width: `${(count / stats.totalRatings) * 100}%` }} />
                          </div>
                          <span className="w-6 text-right text-gray-600 dark:text-gray-400">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
              {reviews.length > 0 && (
                <section>
                  <h3 className="font-medium mb-3">Reviews ({reviews.length})</h3>
                  <div className="space-y-4">
                    {visible.map((r, i) => (
                      <div key={r._id || `${r.userId}-${i}`} className="border-b border-gray-200 dark:border-gray-700 pb-4">
                        <div className="flex items-center gap-2 mb-1">
                          <RatingStars rating={r.rating} size={14} />
                          {r.createdAt && <span className="text-xs text-gray-500">{new Date(r.createdAt).toLocaleDateString("en-IN")}</span>}
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{r.review}</p>
                      </div>
                    ))}
                  </div>
                  {reviews.length > 3 && (
                    <button onClick={() => setShowAll((s) => !s)} className="mt-3 text-sm font-medium text-leaf-700 dark:text-leaf-400">
                      {showAll ? "Show fewer" : `Show all ${reviews.length} reviews`}
                    </button>
                  )}
                </section>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ---------- Rating ----------

export function RatingModal({ open, product, initial, submitting, onClose, onSubmit }) {
  const [rating, setRating] = useState(initial?.rating || 5);
  const [review, setReview] = useState(initial?.review || "");
  const [prevKey, setPrevKey] = useState(null);
  const key = open ? `${product?._id}:${initial?.rating}:${initial?.review}` : null;
  if (key !== prevKey) {
    setPrevKey(key);
    if (open) {
      setRating(initial?.rating || 5);
      setReview(initial?.review || "");
    }
  }

  return (
    <AnimatePresence>
      {open && product && (
        <>
          <Backdrop onClick={onClose} z="z-[60]" />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
          >
            <form
              onSubmit={(e) => { e.preventDefault(); onSubmit({ rating, review: review.trim() }); }}
              className="pointer-events-auto w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-xl"
              role="dialog"
              aria-label="Rate this product"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">{initial ? "Update your rating" : "Rate this product"}</h3>
                <IconButton onClick={onClose} label="Close"><X size={20} /></IconButton>
              </div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 relative bg-gray-100">
                  <ProductImage src={product.imgSrc} category={product.category} alt={product.title} fill sizes="56px" className="object-cover" />
                </div>
                <h4 className="font-medium">{product.title}</h4>
              </div>
              <div className="flex justify-center mb-5">
                <RatingStars rating={rating} size={34} interactive onChange={setRating} />
              </div>
              <label htmlFor="review" className="block text-sm font-medium mb-2">Your review (optional)</label>
              <textarea
                id="review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                maxLength={1000}
                rows={4}
                placeholder="Share your experience with this product…"
                className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-leaf-600"
              />
              <p className="text-xs text-gray-400 text-right">{review.length}/1000</p>
              <div className="flex gap-3 mt-4">
                <button type="button" onClick={onClose} className="flex-1 py-3 border border-gray-300 dark:border-gray-700 rounded-full">Cancel</button>
                <button type="submit" disabled={submitting} className="flex-1 py-3 bg-leaf-700 text-white rounded-full font-medium disabled:bg-gray-400">
                  {submitting ? "Submitting…" : "Submit"}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
