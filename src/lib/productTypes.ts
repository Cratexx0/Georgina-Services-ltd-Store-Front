import { Product as ApiProduct } from "@/lib/type";

export type FlexibleProduct = ApiProduct;

// Type guard to check if it's an API product
export const isApiProduct = (
	product: FlexibleProduct,
): product is ApiProduct => {
	return "categoryLevel1" in product;
};

// Type guard to check if it's a local product
export const getProductId = (product: FlexibleProduct): string | number => {
	return product.id;
};

// Helper to get product slug
export const getProductSlug = (product: FlexibleProduct): string => {
	return product.slug;
};

// Helper to get price as number
export const getPrice = (product: FlexibleProduct): number => {
	if (typeof product.price === "string") {
		return Number.parseFloat(product.price) || 0;
	}
	return product.price;
};

export interface ProductPricing {
	originalPrice: number;
	currentPrice: number;
	discountPercentage: number;
	saving: number;
	hasDiscount: boolean;
}

// The API stores discount as a percentage (for example 20 = 20% off).
export const getProductPricing = (
	product: FlexibleProduct,
): ProductPricing => {
	const originalPrice = getPrice(product);
	const rawDiscount =
		typeof product.discount === "string"
			? Number.parseFloat(product.discount) || 0
			: Number(product.discount) || 0;
	const hasDiscount =
		originalPrice > 0 && rawDiscount > 0 && rawDiscount < 100;
	const discountPercentage = hasDiscount ? rawDiscount : 0;
	const currentPrice = hasDiscount
		? originalPrice - (discountPercentage / 100) * originalPrice
		: originalPrice;
	const saving = hasDiscount ? originalPrice - currentPrice : 0;

	return {
		originalPrice,
		currentPrice,
		discountPercentage,
		saving,
		hasDiscount,
	};
};

export const getDiscountPrice = (
	product: FlexibleProduct,
): number | undefined => {
	const pricing = getProductPricing(product);
	return pricing.hasDiscount ? pricing.currentPrice : undefined;
};

// Helper to check if product is in wishlist (needs product id)
export const getProductIdForWishlist = (product: FlexibleProduct): number => {
	if (typeof product.id === "number") {
		return product.id;
	}
	// Convert string id to a number for wishlist compatibility
	return parseInt(product.id, 10) || 0;
};
