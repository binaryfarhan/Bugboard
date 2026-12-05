import { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { parseBug } from "@/lib/bugs";

const NOTES = "notes";

// Live list of the signed-in user's own notes plus create / update / delete helpers.
export function useNotes() {
  const { user } = useAuth();
  const uid = user?.uid;
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!uid) return undefined;
    setLoading(true);
    // Filtering by userId means a user only ever reads their own documents.
    const notesQuery = query(collection(db, NOTES), where("userId", "==", uid));
    return onSnapshot(
      notesQuery,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data(), bug: parseBug(d.data().content) }));
        // Sort newest first on the client (avoids needing a composite index).
        list.sort((a, b) => (b.createdAt?.toMillis?.() ?? Date.now()) - (a.createdAt?.toMillis?.() ?? Date.now()));
        setNotes(list);
        setError("");
        setLoading(false);
      },
      () => {
        setError("Your bugs could not be loaded. Check your connection and refresh the page.");
        setLoading(false);
      }
    );
  }, [uid]);

  const addNote = useCallback(
    (title, content) =>
      addDoc(collection(db, NOTES), {
        title: title.trim(),
        content: content.trim(),
        userId: uid,
        createdAt: serverTimestamp(),
      }),
    [uid]
  );

  const updateNote = useCallback(
    (id, title, content) => updateDoc(doc(db, NOTES, id), { title: title.trim(), content: content.trim() }),
    []
  );

  const removeNote = useCallback((id) => deleteDoc(doc(db, NOTES, id)), []);

  return { notes, loading, error, addNote, updateNote, removeNote };
}
