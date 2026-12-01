export type BannerDeviceType = "desktop" | "tablet" | "mobile";
export type BannerStatus = "active" | "inactive";

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  deviceType: BannerDeviceType;
  image: string;
  imageUrl?: string;
  link?: string;
  linkText?: string;
  order: number;
  status: BannerStatus;
  startDate?: string;
  endDate?: string;
  clickCount: number;
  impressionCount: number;
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BannerReorderItem {
  id: string;
  order: number;
}
