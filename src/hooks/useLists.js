import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "../constants/storageKeys.js";
import { loadFromStorage, saveToStorage } from "../utils/storage.js";
import { createList, normalizeLists } from "../utils/listUtils.js";

export function useLists() {
  const [lists, setLists] = useState(() => {
    const savedLists = loadFromStorage(STORAGE_KEYS.LISTS, null);
    return normalizeLists(savedLists);
  });

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.LISTS, lists);
  }, [lists]);

  function addList(name) {
    const newList = createList(name);
    if (!newList) return;

    setLists((prevLists) => [...prevLists, newList]);
  }

  function deleteList(id) {
    setLists((prevLists) => prevLists.filter((list) => list.id !== id));
  }

  return {
    lists,
    addList,
    deleteList
  };
}
