"use client";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, X } from "lucide-react";
import PackageCard from "./PackageCard";
import Pagination from "./ui/Pagination";
import { CardSkeleton, EmptyState, ErrorState } from "./ui/States";
import { api } from "@/lib/api";

const SORTS = [
  { v: "newest", l: "Newest first" },
  { v: "price_asc", l: "Price: Low to High" },
  { v: "price_desc", l: "Price: High to Low" },
  { v: "rating", l: "Top rated" },
];

/**
 * All filtering, sorting and pagination run on the server (query params).
 * State lives in the URL so results are shareable and survive refresh.
 */
export default function PackageBrowser({ detailBase = "/packages" }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [cats, setCats] = useState([]);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [drawer, setDrawer] = useState(false);

  const q = {
    search: sp.get("search") || "",
    category: sp.get("category") || "",
    minPrice: sp.get("minPrice") || "",
    maxPrice: sp.get("maxPrice") || "",
    sort: sp.get("sort") || "newest",
    page: Number(sp.get("page")) || 1,
  };
  const [searchText, setSearchText] = useState(q.search);
  const [price, setPrice] = useState({ min: q.minPrice, max: q.maxPrice });

  const setParams = useCallback(
    (patch, resetPage = true) => {
      const next = new URLSearchParams(sp.toString());
      Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      if (resetPage) next.delete("page");
      router.push(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, router, sp]
  );

  useEffect(() => {
    api("/categories").then(setCats).catch(() => {});
  }, []);

  // debounce search input -> URL
  useEffect(() => {
    if (searchText === q.search) return;
    const t = setTimeout(() => setParams({ search: searchText.trim() }), 400);
    return () => clearTimeout(t);
  }, [searchText]); // eslint-disable-line react-hooks/exhaustive-deps

  const key = sp.toString();
  useEffect(() => {
    const ctrl = new AbortController();
    setData(null);
    setError("");
    api("/packages", { query: { ...q, limit: 9 }, signal: ctrl.signal })
      .then(setData)
      .catch((e) => e.name !== "AbortError" && setError(e.message));
    return () => ctrl.abort();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const applyPrice = (e) => {
    e?.preventDefault();
    if (price.min && price.max && Number(price.min) > Number(price.max)) return;
    setParams({ minPrice: price.min, maxPrice: price.max });
    setDrawer(false);
  };

  const clearAll = () => {
    setSearchText("");
    setPrice({ min: "", max: "" });
    router.push(pathname, { scroll: false });
  };
  const hasFilters = q.search || q.category || q.minPrice || q.maxPrice || q.sort !== "newest";

  const filters = (
    <div className="space-y-7">
      <div>
        <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-base-content/60">Category</h4>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => setParams({ category: "" })}
              className={`w-full rounded-field px-3 py-2 text-left text-sm transition ${!q.category ? "bg-primary/10 font-semibold text-primary" : "hover:bg-base-200"}`}
            >
              All categories
            </button>
          </li>
          {cats.map((c) => (
            <li key={c._id}>
              <button
                onClick={() => {
                  setParams({ category: c.slug });
                  setDrawer(false);
                }}
                className={`flex w-full items-center justify-between rounded-field px-3 py-2 text-left text-sm transition ${
                  q.category === c.slug ? "bg-primary/10 font-semibold text-primary" : "hover:bg-base-200"
                }`}
              >
                {c.name}
                <span className="text-xs text-base-content/50">{c.packageCount}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <form onSubmit={applyPrice}>
        <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-base-content/60">Price per person (BDT)</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            className="input input-sm w-full"
            value={price.min}
            onChange={(e) => setPrice((p) => ({ ...p, min: e.target.value }))}
            aria-label="Minimum price"
          />
          <span className="text-base-content/40">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            className="input input-sm w-full"
            value={price.max}
            onChange={(e) => setPrice((p) => ({ ...p, max: e.target.value }))}
            aria-label="Maximum price"
          />
        </div>
        {price.min && price.max && Number(price.min) > Number(price.max) && (
          <p className="mt-1 text-xs text-error">Min price can&apos;t exceed max price</p>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            ["", "600"],
            ["600", "1000"],
            ["1000", "1500"],
            ["1500", ""],
          ].map(([a, b]) => (
            <button
              type="button"
              key={a + b}
              onClick={() => {
                setPrice({ min: a, max: b });
                setParams({ minPrice: a, maxPrice: b });
              }}
              className="badge badge-outline cursor-pointer py-3 hover:border-primary hover:text-primary"
            >
              {a ? `Tk ${a}` : "Up to"} {b ? `${a ? "–" : ""} Tk ${b}` : "+"}
            </button>
          ))}
        </div>
        <button className="btn btn-primary btn-sm mt-4 w-full">Apply price</button>
      </form>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block">
        <div className="card-surface sticky top-24 p-5">{filters}</div>
      </aside>

      <div>
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="input flex-1">
            <Search className="h-4 w-4 opacity-50" />
            <input
              type="search"
              placeholder="Search packages by name…"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              aria-label="Search packages"
            />
          </label>
          <div className="flex gap-2">
            <select className="select flex-1 sm:w-52" value={q.sort} onChange={(e) => setParams({ sort: e.target.value })} aria-label="Sort packages">
              {SORTS.map((s) => (
                <option key={s.v} value={s.v}>
                  {s.l}
                </option>
              ))}
            </select>
            <button className="btn btn-outline lg:hidden" onClick={() => setDrawer(true)}>
              <Filter className="h-4 w-4" /> Filters
            </button>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-base-content/70">
            {data ? (
              <>
                <span className="font-semibold text-base-content">{data.total}</span> package{data.total === 1 ? "" : "s"} available
              </>
            ) : (
              "Finding packages…"
            )}
          </p>
          {hasFilters && (
            <button onClick={clearAll} className="btn btn-ghost btn-sm text-primary">
              <X className="h-4 w-4" /> Clear filters
            </button>
          )}
        </div>

        {error ? (
          <ErrorState message={error} onRetry={() => router.refresh()} />
        ) : !data ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <CardSkeleton count={6} />
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState
            title="No packages match your filters"
            text="Try a different search term, widen the price range or pick another category."
            action={
              <button onClick={clearAll} className="btn btn-primary btn-sm">
                Clear all filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {data.items.map((p, i) => (
                <PackageCard key={p._id} pkg={p} index={i} href={`${detailBase}/${p._id}`} />
              ))}
            </div>
            <Pagination page={data.page} totalPages={data.totalPages} onChange={(p) => setParams({ page: String(p) }, false)} />
          </>
        )}
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-neutral/50" onClick={() => setDrawer(false)} aria-label="Close filters" />
          <div className="absolute inset-y-0 right-0 w-80 max-w-[85vw] overflow-y-auto bg-base-100 p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold">Filters</h3>
              <button className="btn btn-ghost btn-sm btn-square" onClick={() => setDrawer(false)} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filters}
          </div>
        </div>
      )}
    </div>
  );
}
