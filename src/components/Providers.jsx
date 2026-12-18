"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";
import { ConfirmProvider } from "./ui/ConfirmDialog";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";

const WishlistCtx = createContext({ ids: [], toggle: () => {}, has: () => false });

function WishlistProvider({ children }) {
  const { data: session } = useSession();
  const [ids, setIds] = useState([]);
  const role = session?.user?.role;

  useEffect(() => {
    if (role !== "customer") return setIds([]);
    api("/wishlist/ids", { auth: true }).then(setIds).catch(() => {});
  }, [role]);

  const toggle = useCallback(
    async (packageId) => {
      if (!session) return toast.error("Log in as a customer to save packages");
      if (role !== "customer") return toast.error("Only customers can use the wishlist");
      const saved = ids.includes(packageId);
      setIds((s) => (saved ? s.filter((i) => i !== packageId) : [...s, packageId]));
      try {
        await api(`/wishlist/${packageId}`, { method: saved ? "DELETE" : "POST", auth: true });
        toast.success(saved ? "Removed from wishlist" : "Saved to your wishlist");
      } catch (e) {
        setIds((s) => (saved ? [...s, packageId] : s.filter((i) => i !== packageId)));
        toast.error(e.message);
      }
    },
    [ids, role, session]
  );

  return <WishlistCtx.Provider value={{ ids, toggle, has: (id) => ids.includes(id) }}>{children}</WishlistCtx.Provider>;
}

export const useWishlist = () => useContext(WishlistCtx);

export default function Providers({ children }) {
  return (
    <ConfirmProvider>
      <WishlistProvider>{children}</WishlistProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: { borderRadius: "14px", background: "#231c18", color: "#f6ede2", fontSize: "14px" },
          success: { iconTheme: { primary: "#e2a038", secondary: "#231c18" } },
        }}
      />
    </ConfirmProvider>
  );
}
