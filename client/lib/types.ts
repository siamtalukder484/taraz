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
  inStock: boolean;
  // available: how many one order can have, 0 when out of stock
  variants: { size: string; color: string; available: number }[];
  createdAt: string;
  updatedAt: string;
};

export type CartItem = {
  _id: string;
  // null when the product was deleted from the store
  product: (Pick<Product, "_id" | "name" | "slug" | "price" | "compareAtPrice"> & { image: ImageAsset | null }) | null;
  size: string;
  color: string;
  quantity: number;
  // false when it can't be bought now; such items are not in the totals
  available: boolean;
  // still sold, but none left
  outOfStock: boolean;
  // can be below quantity when others bought it first
  maxQuantity: number;
  lineTotal: number;
};

export type Cart = { items: CartItem[]; itemCount: number; subtotal: number };

// Exact numbers, for the dashboard. Shoppers get Product["variants"] instead.
export type StockVariant = { size: string; color: string; stock: number };
export type StockItem = {
  product: Pick<Product, "_id" | "name" | "slug" | "sku" | "isActive"> & { image: ImageAsset | null };
  total: number;
  variants: StockVariant[];
};

export type Shipping = { districts: { name: string; charge: number }[]; insideDhaka: number; outsideDhaka: number };

export type Address = {
  _id: string;
  name: string;
  phone: string;
  fullAddress: string;
  district: string;
  isDefault: boolean;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned"
  | "refunded";

export type OrderItem = {
  product: string;
  name: string;
  slug: string;
  sku?: string;
  image?: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
  lineTotal: number;
};

type OrderPayment = { method: "cod"; status: "unpaid" | "paid" | "refunded"; paidAt?: string };

type BaseOrder = {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  address: Omit<Address, "_id" | "isDefault">;
  note: string;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  status: OrderStatus;
  payment: OrderPayment;
  createdAt: string;
};

export type Order = BaseOrder & { history: { status: OrderStatus; at: string }[]; canCancel: boolean };

type Customer = { _id: string; name: string; email: string } | null;

export type AdminOrder = BaseOrder & {
  customer: Customer;
  history: { status: OrderStatus; at: string; by?: { _id: string; name: string } | null }[];
  nextStatuses: OrderStatus[];
};

export type AdminOrderRow = Pick<
  BaseOrder,
  "_id" | "orderNumber" | "address" | "total" | "status" | "payment" | "createdAt"
> & { customer: Customer; itemCount: number };
