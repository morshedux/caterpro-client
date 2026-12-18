"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";

const ConfirmCtx = createContext(null);

/**
 * const confirm = useConfirm();
 * const ok = await confirm({ title, text, confirmText, tone: "error", input: { label } });
 * returns false, true, or the typed input string when `input` is set.
 */
export function ConfirmProvider({ children }) {
  const [opts, setOpts] = useState(null);
  const [value, setValue] = useState("");
  const resolver = useRef(null);

  const confirm = useCallback((o) => {
    setValue("");
    setOpts(o);
    return new Promise((res) => (resolver.current = res));
  }, []);

  const close = (result) => {
    resolver.current?.(result);
    setOpts(null);
  };

  const tone = opts?.tone || "error";
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      {opts && (
        <div className="modal modal-open modal-bottom sm:modal-middle" role="dialog" aria-modal="true">
          <div className="modal-box max-w-md">
            <div className="flex gap-4">
              <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${
                  tone === "error" ? "bg-error/10 text-error" : "bg-primary/10 text-primary"
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold">{opts.title || "Are you sure?"}</h3>
                {opts.text && <p className="mt-1 text-sm text-base-content/70">{opts.text}</p>}
                {opts.input && (
                  <label className="mt-4 block">
                    <span className="mb-1 block text-sm font-medium">{opts.input.label}</span>
                    <textarea
                      className="textarea w-full"
                      rows={3}
                      placeholder={opts.input.placeholder || ""}
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                    />
                  </label>
                )}
              </div>
            </div>
            <div className="modal-action">
              <button className="btn btn-ghost" onClick={() => close(false)}>
                {opts.cancelText || "Cancel"}
              </button>
              <button
                className={`btn ${tone === "error" ? "btn-error" : "btn-primary"}`}
                disabled={opts.input?.required && value.trim().length < 3}
                onClick={() => close(opts.input ? value.trim() || true : true)}
              >
                {opts.confirmText || "Confirm"}
              </button>
            </div>
          </div>
          <button className="modal-backdrop" aria-label="Close" onClick={() => close(false)} />
        </div>
      )}
    </ConfirmCtx.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmCtx);
