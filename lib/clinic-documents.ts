import { Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { ClinicAttachment, createId } from "./care-types";

const safeName = (value: string) => value.replace(/[^a-zA-Z0-9._-]/g, "_");

export async function chooseClinicDocument(childId: string, kind: ClinicAttachment["kind"]): Promise<ClinicAttachment | null> {
  const selection = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.7 });
  if (selection.canceled || !selection.assets[0]) return null;
  const asset = selection.assets[0]; const id = createId(); const originalName = safeName(asset.fileName || `${kind}-${id}.jpg`); let localUri = asset.uri;
  if (Platform.OS !== "web" && FileSystem.documentDirectory) { const targetDirectory = `${FileSystem.documentDirectory}clinic-documents/`; await FileSystem.makeDirectoryAsync(targetDirectory, { intermediates: true }); const target = `${targetDirectory}${id}-${originalName}`; await FileSystem.copyAsync({ from: asset.uri, to: target }); localUri = target; }
  return { id, childId, kind, fileName: originalName, mimeType: asset.mimeType || "image/jpeg", localUri, createdAt: new Date().toISOString() };
}

export async function takeClinicDocumentPhoto(childId: string, kind: ClinicAttachment["kind"]): Promise<ClinicAttachment | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync(); if (permission.status !== "granted") throw new Error("camera-permission-needed");
  const capture = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.7 }); if (capture.canceled || !capture.assets[0]) return null;
  const asset = capture.assets[0]; const id = createId(); const originalName = safeName(asset.fileName || `${kind}-${id}.jpg`); let localUri = asset.uri;
  if (Platform.OS !== "web" && FileSystem.documentDirectory) { const targetDirectory = `${FileSystem.documentDirectory}clinic-documents/`; await FileSystem.makeDirectoryAsync(targetDirectory, { intermediates: true }); const target = `${targetDirectory}${id}-${originalName}`; await FileSystem.copyAsync({ from: asset.uri, to: target }); localUri = target; }
  return { id, childId, kind, fileName: originalName, mimeType: asset.mimeType || "image/jpeg", localUri, createdAt: new Date().toISOString() };
}
