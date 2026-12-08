interface MobileImageActions {
  savePictures?: (file: File) => Promise<string>;
  share?: (file: File) => Promise<void>;
  saveVault: (file: File) => Promise<string>;
}

export type MobileImageResult =
  | { kind: "pictures" | "vault"; path: string }
  | { kind: "shared" | "canceled" };

export async function saveMobileImage(
  file: File,
  android: boolean,
  actions: MobileImageActions
): Promise<MobileImageResult> {
  if (android && actions.savePictures) {
    try {
      return { kind: "pictures", path: await actions.savePictures(file) };
    } catch {
      // The system can block writes to shared storage under scoped storage.
      // Web Share needs the original click, so use the vault after an async write.
      return { kind: "vault", path: await actions.saveVault(file) };
    }
  }
  if (actions.share) {
    try {
      await actions.share(file);
      return { kind: "shared" };
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return { kind: "canceled" };
    }
  }
  return { kind: "vault", path: await actions.saveVault(file) };
}

export function canShareImage(nav: Navigator, file: File): boolean {
  try {
    return typeof nav.share === "function" && nav.canShare?.({ files: [file] }) === true;
  } catch {
    return false;
  }
}

interface AndroidFileWriter {
  writeFile(options: { path: string; directory: string; data: string; recursive: boolean }): Promise<unknown>;
}

interface NativeImageShare {
  share(options: { files: string[] }): Promise<unknown>;
}

export function nativeImageSharer(owner: Window, toBase64: (data: ArrayBuffer) => string) {
  const { Capacitor: capacitor } = owner as Window & {
    Capacitor?: {
      Plugins?: {
        Share?: NativeImageShare;
        Filesystem?: { writeFile(options: { path: string; directory: string; data: string }): Promise<{ uri: string }> };
      };
      isPluginAvailable?: (name: string) => boolean;
    };
  };
  const filesystem = capacitor?.Plugins?.Filesystem;
  const sheet = capacitor?.Plugins?.Share;
  if (!capacitor?.isPluginAvailable?.("Share") || !capacitor.isPluginAvailable("Filesystem") ||
      typeof filesystem?.writeFile !== "function" || typeof sheet?.share !== "function") return undefined;

  return async (file: File): Promise<void> => {
    const { uri } = await filesystem.writeFile({
      path: file.name,
      directory: "CACHE",
      data: toBase64(await file.arrayBuffer()),
    });
    await sheet.share({ files: [uri] });
  };
}

export function androidPicturesWriter(owner: Window, toBase64: (data: ArrayBuffer) => string) {
  const { Capacitor: capacitor } = owner as Window & {
    Capacitor?: {
      Plugins?: { Filesystem?: AndroidFileWriter };
      isPluginAvailable?: (name: string) => boolean;
    };
  };
  const filesystem = capacitor?.Plugins?.Filesystem;
  if (capacitor?.isPluginAvailable?.("Filesystem") === false || typeof filesystem?.writeFile !== "function") {
    return undefined;
  }
  return async (file: File): Promise<string> => {
    const path = `Pictures/Memoria/${file.name}`;
    await filesystem.writeFile({
      path,
      directory: "EXTERNAL_STORAGE",
      data: toBase64(await file.arrayBuffer()),
      recursive: true,
    });
    return path;
  };
}

export function androidImageOpener(adapter: unknown): ((path: string) => Promise<void>) | undefined {
  if (typeof adapter !== "object" || !adapter || !("open" in adapter) || typeof adapter.open !== "function") {
    return undefined;
  }
  const native = adapter as { open(path: string): unknown };
  return async (path: string) => { await native.open(path); };
}
