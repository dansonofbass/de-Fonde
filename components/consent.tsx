"use client";
import { useSyncExternalStore, useState } from "react";
const subscribe = (callback: () => void) => {
  window.addEventListener("consent-changed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("consent-changed", callback);
    window.removeEventListener("storage", callback);
  };
};
const snapshot = () => {
  try {
    return localStorage.getItem("referral-consent");
  } catch {
    return "no";
  }
};
export function Consent() {
  const value = useSyncExternalStore(subscribe, snapshot, () => null);
  const [editing, setEditing] = useState(false);
  function save(v: string) {
    try {
      localStorage.setItem("referral-consent", v);
    } catch {}
    document.cookie = `referral-consent=${v}; Path=/; SameSite=Lax; Max-Age=31536000${location.protocol === "https:" ? "; Secure" : ""}`;
    window.dispatchEvent(new Event("consent-changed"));
    setEditing(false);
  }
  return (
    <div className="consent-controls">
      {value === null || editing ? (
        <>
          <span>Allow optional, anonymous referral measurement?</span>
          <button onClick={() => save("yes")}>Allow</button>
          <button onClick={() => save("no")}>Decline</button>
        </>
      ) : (
        <button onClick={() => setEditing(true)}>Privacy choices</button>
      )}
    </div>
  );
}
