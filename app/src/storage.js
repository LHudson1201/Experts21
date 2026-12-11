// Everything the user enters stays on their phone in localStorage. Nothing is sent to a server
// except the ad images/text being read and the items picked for recipes.
import { useEffect, useState } from "react";

const PREFIX = "d2d:";

export function usePersistent(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? (typeof initial === "function" ? initial() : initial) : JSON.parse(raw);
    } catch {
      return typeof initial === "function" ? initial() : initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage full or blocked (private mode): the app still works for this visit.
    }
  }, [key, value]);
  return [value, setValue];
}

let counter = 0;
export const newId = (prefix) => `${prefix}${Date.now().toString(36)}${(counter++).toString(36)}`;
