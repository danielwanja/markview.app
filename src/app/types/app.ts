export interface MarkdownFile {
  name: string;
  content: string;
  path: string;
}

export interface LoadedContent {
  markdownFiles: MarkdownFile[];
  images: Map<string, string>;
}

