import { Product as ApiProduct } from "@/lib/type";
import {
	FlexibleProduct,
	getDiscountPrice,
	getPrice,
} from "@/lib/productTypes";
import type { SyntheticEvent } from "react";

export const CLOTHING_SLUG = "clothes";
// Crossed-camera fallback shown when a product image is unavailable.
export const PLACEHOLDER_IMAGE = "/placeholder.svg";
export const PLACEHOLDER_IMAGES: string[] = [PLACEHOLDER_IMAGE];

export const isClothingProduct = (product: FlexibleProduct): boolean => {
	const level1 = (product.categoryLevel1 || "").toLowerCase();
	return level1.includes("cloth") || level1 === "fashion";
};

// Returns every image of the product (de-duplicated, empty entries removed).
// Falls back to the crossed-camera placeholder when the product has no images.
export const getProductImages = (product: FlexibleProduct): string[] => {
	const images = [...new Set((product.images ?? []).filter(Boolean))];
	return images.length ? images : [PLACEHOLDER_IMAGE];
};

// Use on any <img>: onError={handleImageError}
// A missing / broken image is replaced with the crossed-camera placeholder.
export const handleImageError = (e: SyntheticEvent<HTMLImageElement>) => {
	const img = e.currentTarget;
	if (img.src.endsWith(PLACEHOLDER_IMAGE)) return;
	img.src = PLACEHOLDER_IMAGE;
};

export const getNumericPrice = (product: FlexibleProduct): number => {
	const discounted = getDiscountPrice(product);
	return discounted ?? getPrice(product);
};

export const getDiscountPercent = (product: FlexibleProduct): number => {
	const original = getPrice(product);
	const discount = getDiscountPrice(product);
	if (!discount || !original) return 0;
	return Math.round((1 - discount / original) * 100);
};

export const getProductSizes = (product: FlexibleProduct): string[] => {
	if ("sizes" in product && Array.isArray(product.sizes)) {
		return product.sizes.filter(Boolean);
	}
	// `size` can arrive as a string ("S, M, L") or an array depending on the source,
	// so treat it as unknown instead of trusting the declared type.
	const size: unknown = (product as ApiProduct).size;
	if (Array.isArray(size)) {
		return size.filter(
			(s): s is string => typeof s === "string" && s.trim() !== "",
		);
	}
	if (typeof size === "string") {
		return size
			.split(",")
			.map((s) => s.trim())
			.filter(Boolean);
	}
	return [];
};

export const getProductColors = (product: FlexibleProduct): string[] => {
	if ("colors" in product && Array.isArray(product.colors)) {
		return product.colors.filter(Boolean);
	}
	return [];
};

export const getProductRating = (
	product: FlexibleProduct,
): number | undefined => {
	if ("rating" in product && typeof product.rating === "number")
		return product.rating;
	return undefined;
};

const RECENT_KEY = "recently_viewed_products";

export const addRecentlyViewed = (product: FlexibleProduct) => {
	try {
		const existing: FlexibleProduct[] = JSON.parse(
			localStorage.getItem(RECENT_KEY) || "[]",
		);
		const next = [
			product,
			...existing.filter((p) => p.slug !== product.slug),
		].slice(0, 8);
		localStorage.setItem(RECENT_KEY, JSON.stringify(next));
	} catch {
		/* ignore */
	}
};

export const getRecentlyViewed = (excludeSlug?: string): FlexibleProduct[] => {
	try {
		const existing: FlexibleProduct[] = JSON.parse(
			localStorage.getItem(RECENT_KEY) || "[]",
		);
		return existing.filter((p) => p.slug !== excludeSlug);
	} catch {
		return [];
	}
};
