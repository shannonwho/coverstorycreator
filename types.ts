
export interface ImageFile {
  name: string;
  type: string;
  base64: string;
}

export interface ImagePart {
  mimeType: string;
  data: string;
}

export interface GeneratedContent {
  imageUrl: string;
  text: string | null;
}
