import JSZip from 'jszip';

export interface FileData {
  name: string;
  content: string;
  path: string;
}

export interface ImageData {
  path: string;
  dataUrl: string;
}

export interface LoadedContent {
  markdownFiles: FileData[];
  images: Map<string, string>;
}

const MARKDOWN_EXTENSIONS = ['.md', '.markdown'];
const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.bmp'];

function isMarkdownFile(filename: string): boolean {
  const lower = filename.toLowerCase();
  return MARKDOWN_EXTENSIONS.some(ext => lower.endsWith(ext));
}

function isImageFile(filename: string): boolean {
  const lower = filename.toLowerCase();
  return IMAGE_EXTENSIONS.some(ext => lower.endsWith(ext));
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, '/').toLowerCase();
}

async function createImageDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function handleZipFile(file: File): Promise<LoadedContent> {
  const zip = new JSZip();
  const zipContent = await zip.loadAsync(file);

  const markdownFiles: FileData[] = [];
  const images = new Map<string, string>();

  for (const [path, zipEntry] of Object.entries(zipContent.files)) {
    if (zipEntry.dir) continue;

    if (isMarkdownFile(path)) {
      const content = await zipEntry.async('text');
      markdownFiles.push({
        name: path.split('/').pop() || path,
        content,
        path: normalizePath(path),
      });
    } else if (isImageFile(path)) {
      const blob = await zipEntry.async('blob');
      const dataUrl = await createImageDataUrl(blob);
      images.set(normalizePath(path), dataUrl);
    }
  }

  return { markdownFiles, images };
}

export async function handleFolderDrop(items: DataTransferItemList): Promise<LoadedContent> {
  const markdownFiles: FileData[] = [];
  const images = new Map<string, string>();

  async function traverseFileTree(entry: FileSystemEntry, basePath = ''): Promise<void> {
    if (entry.isFile) {
      const fileEntry = entry as FileSystemFileEntry;
      const file = await new Promise<File>((resolve, reject) => {
        fileEntry.file(resolve, reject);
      });

      const fullPath = basePath + entry.name;

      if (isMarkdownFile(entry.name)) {
        const content = await file.text();
        markdownFiles.push({
          name: entry.name,
          content,
          path: normalizePath(fullPath),
        });
      } else if (isImageFile(entry.name)) {
        const dataUrl = await createImageDataUrl(file);
        images.set(normalizePath(fullPath), dataUrl);
      }
    } else if (entry.isDirectory) {
      const dirEntry = entry as FileSystemDirectoryEntry;
      const reader = dirEntry.createReader();

      const entries = await new Promise<FileSystemEntry[]>((resolve, reject) => {
        reader.readEntries(resolve, reject);
      });

      for (const childEntry of entries) {
        await traverseFileTree(childEntry, basePath + entry.name + '/');
      }
    }
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind === 'file') {
      const entry = item.webkitGetAsEntry();
      if (entry) {
        await traverseFileTree(entry);
      }
    }
  }

  return { markdownFiles, images };
}

export async function handleSingleFile(file: File): Promise<LoadedContent> {
  if (!isMarkdownFile(file.name)) {
    throw new Error('File must be a markdown file (.md or .markdown)');
  }

  const content = await file.text();
  const markdownFiles: FileData[] = [{
    name: file.name,
    content,
    path: normalizePath(file.name),
  }];

  return { markdownFiles, images: new Map() };
}

export function resolveImageReferences(
  markdownContent: string,
  markdownPath: string,
  images: Map<string, string>
): string {
  const markdownDir = markdownPath.includes('/')
    ? markdownPath.substring(0, markdownPath.lastIndexOf('/') + 1)
    : '';

  const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;

  return markdownContent.replace(imageRegex, (match, alt, imagePath) => {
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:')) {
      return match;
    }

    const normalizedImagePath = normalizePath(imagePath);

    let resolvedPath = normalizedImagePath;
    if (!imagePath.startsWith('/')) {
      resolvedPath = normalizePath(markdownDir + imagePath);
    }

    const dataUrl = images.get(resolvedPath);

    if (dataUrl) {
      return `![${alt}](${dataUrl})`;
    }

    for (const [path, url] of images.entries()) {
      if (path.endsWith(normalizedImagePath)) {
        return `![${alt}](${url})`;
      }
    }

    return match;
  });
}
