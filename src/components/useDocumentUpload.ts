// useDocumentUpload.ts
// Saari "logic" yahan hai — file pick karna, save karna, list maintain karna, delete/open.
// UI ko sirf yeh hook use karna hai, isi liye reusable hai.

import { useState, useEffect, useCallback } from 'react';
import { pick, types, isErrorWithCode, errorCodes, DocumentPickerResponse } from '@react-native-documents/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import { Alert } from 'react-native';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface SavedDocument {
  id: string;          // unique id (timestamp based)
  name: string;         // original file name (jaise "Resume.pdf")
  uri: string;           // local saved file ka path
  size: number;          // bytes mai size
  savedAt: number;        // jab save hua us ka timestamp
}

const STORAGE_KEY = '@saved_documents';
const DOCS_FOLDER = `${RNFS.DocumentDirectoryPath}/uploaded_docs`;

// ─── Hook ───────────────────────────────────────────────────────────────────

export const useDocumentUpload = () => {
  // List jo screen par tiles ki tarah dikhegi
  const [documents, setDocuments] = useState<SavedDocument[]>([]);
  // File pick hone ke baad, save hone se pehle "preview" yahan hota hai
  const [pickedFile, setPickedFile] = useState<DocumentPickerResponse | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // App khulte hi pehle se saved documents load karo
  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) setDocuments(JSON.parse(json));
    } catch (err) {
      console.log('Error loading documents:', err);
    }
  };

  const persistDocuments = async (list: SavedDocument[]) => {
    setDocuments(list);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  // ── Step 1: File pick karna (sirf documents — pdf, doc, docx, txt) ──
  const pickDocument = useCallback(async () => {
    try {
      // Naye package mein result hamesha ARRAY return karta hai, isliye [0]
      const [result] = await pick({
        type: [types.pdf, types.doc, types.docx, types.plainText],
      });

      // Simple validation: max size 20MB
      const MAX_SIZE = 20 * 1024 * 1024;
      if (result.size && result.size > MAX_SIZE) {
        Alert.alert('File too large', 'Please select a file under 20MB.');
        return;
      }

      setPickedFile(result);
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        // User ne picker cancel kar diya, koi error nahi dikhana
        return;
      }
      Alert.alert('Error', 'Could not pick the file. Please try again.');
    }
  }, []);

  // ── Step 2: Picked file ko app ke andar (local storage) save karna ──
  const saveDocument = useCallback(async () => {
    if (!pickedFile) return;

    setIsSaving(true);
    try {
      // Folder bana lo agar exist nahi karta
      const exists = await RNFS.exists(DOCS_FOLDER);
      if (!exists) await RNFS.mkdir(DOCS_FOLDER);

      const fileName = pickedFile.name || `document_${Date.now()}`;
      const destPath = `${DOCS_FOLDER}/${Date.now()}_${fileName}`;

      // Picked file ko temp uri se permanent app folder mai copy karo
      await RNFS.copyFile(pickedFile.uri, destPath);

      const newDoc: SavedDocument = {
        id: String(Date.now()),
        name: fileName,
        uri: destPath,
        size: pickedFile.size || 0,
        savedAt: Date.now(),
      };

      const updatedList = [newDoc, ...documents];
      await persistDocuments(updatedList);

      // Save hone ke baad preview clear kar do
      setPickedFile(null);
    } catch (err) {
      console.log('Save error:', err);
      Alert.alert('Error', 'Could not save the file. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [pickedFile, documents]);

  // ── Step 3: List se file open karna ──
  const openDocument = useCallback(async (doc: SavedDocument) => {
    try {
      await FileViewer.open(doc.uri, { showOpenWithDialog: true });
    } catch (err) {
      Alert.alert('Error', 'No app found to open this file, or file is missing.');
    }
  }, []);

  // Optional: list se remove karna (helpful hota hai)
  const deleteDocument = useCallback(
    async (id: string) => {
      const target = documents.find(d => d.id === id);
      const updatedList = documents.filter(d => d.id !== id);
      await persistDocuments(updatedList);
      if (target) {
        RNFS.unlink(target.uri).catch(() => {});
      }
    },
    [documents],
  );

  const cancelPicked = useCallback(() => setPickedFile(null), []);

  return {
    documents,
    pickedFile,
    isSaving,
    pickDocument,
    saveDocument,
    openDocument,
    deleteDocument,
    cancelPicked,
  };
};