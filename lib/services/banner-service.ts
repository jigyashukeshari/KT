/* eslint-disable @typescript-eslint/no-explicit-any */
import { Types } from "mongoose";
import { ensureDBConnection } from "@/lib/db/connection";
import Banner, {
  BannerDeviceType,
  BannerStatus,
  IBannerDocument,
} from "@/lib/models/banner.model";
import Media from "@/lib/models/media.model";

interface BannerFilters {
  status?: BannerStatus;
  deviceType?: BannerDeviceType;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

interface CreateBannerParams {
  title: string;
  subtitle?: string;
  deviceType: BannerDeviceType;
  image: string;
  link?: string;
  linkText?: string;
  order?: number;
  status?: BannerStatus;
  startDate?: string | Date;
  endDate?: string | Date;
  createdBy?: string;
}

interface UpdateBannerParams {
  title?: string;
  subtitle?: string;
  deviceType?: BannerDeviceType;
  image?: string;
  link?: string;
  linkText?: string;
  order?: number;
  status?: BannerStatus;
  startDate?: string | Date;
  endDate?: string | Date;
  updatedBy?: string;
}

interface ReorderItem {
  id: string;
  order: number;
}

function normalizeDateInput(
  value: string | Date,
  boundary: "start" | "end",
): Date {
  if (value instanceof Date) {
    return value;
  }

  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);

  if (isDateOnly) {
    return boundary === "start"
      ? new Date(`${value}T00:00:00.000Z`)
      : new Date(`${value}T23:59:59.999Z`);
  }

  return new Date(value);
}

function extractMediaId(value: unknown): string | undefined {
  if (!value) return undefined;

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^[a-f\d]{24}$/i.test(trimmed)) return trimmed;
    return undefined;
  }

  if (typeof value === "object") {
    const mediaObj = value as { _id?: string; id?: string };
    if (mediaObj._id && /^[a-f\d]{24}$/i.test(mediaObj._id)) return mediaObj._id;
    if (mediaObj.id && /^[a-f\d]{24}$/i.test(mediaObj.id)) return mediaObj.id;
  }

  return undefined;
}

async function resolveImageUrl(image: string): Promise<string> {
  if (/^https?:\/\//i.test(image)) return image;

  const mediaId = extractMediaId(image);
  if (!mediaId) return image;

  const media = await Media.findById(mediaId).select("secureUrl");
  return media?.secureUrl || image;
}

async function mapBanner(banner: IBannerDocument) {
  const imageUrl = await resolveImageUrl(banner.image);

  return {
    id: banner._id.toString(),
    title: banner.title,
    subtitle: banner.subtitle,
    deviceType: banner.deviceType,
    image: banner.image,
    imageUrl,
    link: banner.link,
    linkText: banner.linkText,
    order: banner.order,
    status: banner.status,
    startDate: banner.startDate ? banner.startDate.toISOString() : undefined,
    endDate: banner.endDate ? banner.endDate.toISOString() : undefined,
    clickCount: banner.clickCount,
    impressionCount: banner.impressionCount,
    createdBy: banner.createdBy,
    updatedBy: banner.updatedBy,
    createdAt: banner.createdAt.toISOString(),
    updatedAt: banner.updatedAt.toISOString(),
  };
}

async function addMediaUsage(mediaId: string, bannerId: string) {
  await Media.updateOne(
    { _id: mediaId },
    {
      $inc: { usageCount: 1 },
      $addToSet: {
        usedIn: {
          type: "banner",
          id: bannerId,
          field: "image",
        },
      },
    },
  );
}

async function removeMediaUsage(mediaId: string, bannerId: string) {
  await Media.updateOne(
    { _id: mediaId },
    {
      $inc: { usageCount: -1 },
      $pull: {
        usedIn: {
          type: "banner",
          id: bannerId,
          field: "image",
        },
      },
    },
  );
  await Media.updateOne({ _id: mediaId, usageCount: { $lt: 0 } }, { $set: { usageCount: 0 } });
}

export async function createBanner(params: CreateBannerParams) {
  try {
    await ensureDBConnection();

    const parsedStartDate = params.startDate
      ? normalizeDateInput(params.startDate, "start")
      : undefined;
    const parsedEndDate = params.endDate
      ? normalizeDateInput(params.endDate, "end")
      : undefined;

    const mediaId = extractMediaId(params.image);
    if (!mediaId) {
      return { success: false, error: "Invalid image media reference" };
    }

    const media = await Media.findById(mediaId);
    if (!media) {
      return { success: false, error: "Image media not found" };
    }

    if (media.fileType !== "image") {
      return { success: false, error: "Banner image must be an image media type" };
    }

    if (parsedStartDate && parsedEndDate) {
      if (parsedEndDate < parsedStartDate) {
        return { success: false, error: "End date cannot be before start date" };
      }
    }

    const banner = new Banner({
      ...params,
      image: mediaId,
      order: params.order ?? 0,
      status: params.status ?? "active",
      clickCount: 0,
      impressionCount: 0,
      startDate: parsedStartDate,
      endDate: parsedEndDate,
    });

    await banner.save();
    await addMediaUsage(mediaId, banner._id.toString());

    return {
      success: true,
      data: await mapBanner(banner),
    };
  } catch (error: any) {
    console.error("Error creating banner:", error);
    return { success: false, error: error.message || "Failed to create banner" };
  }
}

export async function updateBanner(id: string, params: UpdateBannerParams) {
  try {
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return { success: false, error: "Invalid banner ID" };
    }

    const banner = await Banner.findById(id);
    if (!banner) {
      return { success: false, error: "Banner not found" };
    }

    const oldImage = banner.image;

    if (params.image) {
      const mediaId = extractMediaId(params.image);
      if (!mediaId) {
        return { success: false, error: "Invalid image media reference" };
      }

      const media = await Media.findById(mediaId);
      if (!media) {
        return { success: false, error: "Image media not found" };
      }

      if (media.fileType !== "image") {
        return { success: false, error: "Banner image must be an image media type" };
      }

      params.image = mediaId;
    }

    const parsedStartDate =
      params.startDate !== undefined
        ? params.startDate
          ? normalizeDateInput(params.startDate, "start")
          : undefined
        : undefined;
    const parsedEndDate =
      params.endDate !== undefined
        ? params.endDate
          ? normalizeDateInput(params.endDate, "end")
          : undefined
        : undefined;

    const nextStartDate =
      params.startDate !== undefined
        ? parsedStartDate
        : banner.startDate;
    const nextEndDate =
      params.endDate !== undefined
        ? parsedEndDate
        : banner.endDate;

    if (nextStartDate && nextEndDate && nextEndDate < nextStartDate) {
      return { success: false, error: "End date cannot be before start date" };
    }

    Object.assign(banner, {
      ...params,
      startDate:
        params.startDate !== undefined
          ? parsedStartDate
          : banner.startDate,
      endDate:
        params.endDate !== undefined
          ? parsedEndDate
          : banner.endDate,
    });

    await banner.save();

    if (params.image && params.image !== oldImage) {
      await removeMediaUsage(oldImage, banner._id.toString());
      await addMediaUsage(params.image, banner._id.toString());
    }

    return {
      success: true,
      data: await mapBanner(banner),
    };
  } catch (error: any) {
    console.error("Error updating banner:", error);
    return { success: false, error: error.message || "Failed to update banner" };
  }
}

export async function deleteBanner(id: string) {
  try {
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return { success: false, error: "Invalid banner ID" };
    }

    const banner = await Banner.findById(id);
    if (!banner) {
      return { success: false, error: "Banner not found" };
    }

    await removeMediaUsage(banner.image, banner._id.toString());
    await Banner.findByIdAndDelete(id);

    return { success: true };
  } catch (error: any) {
    console.error("Error deleting banner:", error);
    return { success: false, error: error.message || "Failed to delete banner" };
  }
}

export async function getBannerById(id: string) {
  try {
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return { success: false, error: "Invalid banner ID" };
    }

    const banner = await Banner.findById(id);
    if (!banner) {
      return { success: false, error: "Banner not found" };
    }

    return {
      success: true,
      data: await mapBanner(banner),
    };
  } catch (error: any) {
    console.error("Error getting banner:", error);
    return { success: false, error: error.message || "Failed to get banner" };
  }
}

export async function getAllBanners(filters: BannerFilters = {}) {
  try {
    await ensureDBConnection();

    const query: any = {};

    if (filters.status) query.status = filters.status;
    if (filters.deviceType) query.deviceType = filters.deviceType;

    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: "i" } },
        { subtitle: { $regex: filters.search, $options: "i" } },
        { linkText: { $regex: filters.search, $options: "i" } },
      ];
    }

    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(100, Math.max(1, filters.limit || 20));
    const skip = (page - 1) * limit;

    const sortBy = filters.sortBy || "order";
    const sortOrder = filters.sortOrder === "asc" ? 1 : -1;

    const [banners, total] = await Promise.all([
      Banner.find(query)
        .sort({ [sortBy]: sortOrder, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Banner.countDocuments(query),
    ]);

    const mapped = await Promise.all(banners.map((banner) => mapBanner(banner)));

    return {
      success: true,
      data: mapped,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error: any) {
    console.error("Error getting banners:", error);
    return { success: false, error: error.message || "Failed to get banners" };
  }
}

export async function getActiveBanners(deviceType?: BannerDeviceType) {
  try {
    await ensureDBConnection();

    const now = new Date();
    const todayStartUtc = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );

    const query: any = {
      status: "active",
      $and: [
        {
          $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }],
        },
        {
          $or: [
            { endDate: { $exists: false } },
            { endDate: null },
            { endDate: { $gte: now } },
            { endDate: { $gte: todayStartUtc } },
          ],
        },
      ],
    };

    if (deviceType) {
      query.deviceType = deviceType;
    }

    const banners = await Banner.find(query).sort({ order: 1, createdAt: -1 });
    const mapped = await Promise.all(banners.map((banner) => mapBanner(banner)));

    return { success: true, data: mapped };
  } catch (error: any) {
    console.error("Error getting active banners:", error);
    return { success: false, error: error.message || "Failed to get active banners" };
  }
}

export async function reorderBanners(items: ReorderItem[]) {
  try {
    await ensureDBConnection();

    if (!Array.isArray(items) || items.length === 0) {
      return { success: false, error: "Reorder items are required" };
    }

    const ops = items
      .filter((item) => Types.ObjectId.isValid(item.id))
      .map((item) => ({
        updateOne: {
          filter: { _id: item.id },
          update: { $set: { order: item.order } },
        },
      }));

    if (ops.length === 0) {
      return { success: false, error: "No valid banner IDs provided" };
    }

    await Banner.bulkWrite(ops);

    return { success: true };
  } catch (error: any) {
    console.error("Error reordering banners:", error);
    return { success: false, error: error.message || "Failed to reorder banners" };
  }
}

export async function updateBannerStatus(id: string, status: BannerStatus) {
  try {
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return { success: false, error: "Invalid banner ID" };
    }

    const banner = await Banner.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );

    if (!banner) {
      return { success: false, error: "Banner not found" };
    }

    return {
      success: true,
      data: await mapBanner(banner),
    };
  } catch (error: any) {
    console.error("Error updating banner status:", error);
    return { success: false, error: error.message || "Failed to update banner status" };
  }
}

export async function trackBannerClick(id: string) {
  return trackBannerEvent(id, "click");
}

export async function trackBannerImpression(id: string) {
  return trackBannerEvent(id, "impression");
}

export async function trackBannerEvent(
  id: string,
  eventType: "click" | "impression",
) {
  try {
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return { success: false, error: "Invalid banner ID" };
    }

    const update =
      eventType === "click"
        ? { $inc: { clickCount: 1 } }
        : { $inc: { impressionCount: 1 } };

    const banner = await Banner.findByIdAndUpdate(id, update, { new: true });

    if (!banner) {
      return { success: false, error: "Banner not found" };
    }

    return {
      success: true,
      data: {
        id: banner._id.toString(),
        clickCount: banner.clickCount,
        impressionCount: banner.impressionCount,
      },
    };
  } catch (error: any) {
    console.error("Error tracking banner event:", error);
    return { success: false, error: error.message || "Failed to track banner event" };
  }
}
