export type ImageAsset = { url: string; publicId: string };

export type Pagination = { page: number; limit: number; total: number; pages: number };

export type CategoryRef = { _id: string; name: string; slug: string; isActive: boolean };

export type Category = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: ImageAsset | null;
  parent: CategoryRef | null;
  isActive: boolean;
  subCategoryCount: number;
  productCount: number;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  sku?: string | null;
  brand: string;
  category: CategoryRef;
  subCategory: CategoryRef | null;
  sizes: string[];
  colors: string[];
  images: ImageAsset[];
  isActive: boolean;
  soldCount: number;
  createdAt: string;
  updatedAt: string;
};
