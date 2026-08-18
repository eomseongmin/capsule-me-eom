"use client";

import { collection, getCountFromServer } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";

export function useCapsuleCount() {
  const [count, setCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getCountFromServer(collection(db, "capsules"))
      .then((snapshot) => {
        if (!active) return;
        setCount(snapshot.data().count);
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { count, loading };
}
