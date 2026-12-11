export interface RemoveOptions {
  format?: "png" | "jpg" | "webp"
  bg_color?: string
  size?: "preview" | "medium" | "hd" | "full"
  crop?: boolean | string
  padding?: number | string
  channels?: "rgba" | "rgb" | "alpha"
  width?: number
  height?: number
  fit?: "contain" | "cover" | "scale-down"
  roi?: string
  idempotencyKey?: string
}

export interface ClientConfig {
  apiKey?: string
  baseUrl?: string
  fetchImpl?: typeof fetch
}

export declare const DEFAULT_BASE_URL: string

export declare class RemoveBackgroundClient {
  constructor(config?: ClientConfig)
  removeFromUrl(imageUrl: string, options?: RemoveOptions): Promise<Buffer>
  removeFile(filePath: string, options?: RemoveOptions): Promise<Buffer>
  createBatch(urls: string[], options?: RemoveOptions): Promise<{ id: string; status: string; status_url: string }>
  getBilling(): Promise<{ credits: number; purchases: unknown[] }>
}
