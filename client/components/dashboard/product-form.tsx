"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useForm } from "@/lib/use-form";
import { useApiQuery } from "@/lib/use-api";
import type { Category, Product } from "@/lib/types";
import { Alert, Field } from "@/components/ui";
import { Select, controlClass, primaryButton } from "./controls";
import { FileButton, Thumb, checkImageFiles, useFilePreviews } from "./image-input";

const MAX_IMAGES = 6;
type CategoryList = { categories: Category[] };

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

const Optional = () => <span className="font-normal text-muted">(optional)</span>;

const initialForm = (product?: Product) => ({
  name: product?.name ?? "",
  description: product?.description ?? "",
  price: product ? String(product.price) : "",
  compareAtPrice: product?.compareAtPrice != null ? String(product.compareAtPrice) : "",
  sku: product?.sku ?? "",
  brand: product?.brand ?? "",
  category: product?.category?._id ?? "",
  subCategory: product?.subCategory?._id ?? "",
  sizes: product?.sizes.join(", ") ?? "",
  colors: product?.colors.join(", ") ?? "",
  isActive: product?.isActive ?? true,
});

// Creates a product, or edits `product` when given.
export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isNew = !product;
  const { submitting, error, fieldErrors, run } = useForm();

  const [form, setForm] = useState(() => initialForm(product));
  const set = (key: keyof typeof form) => (value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));
  const input = (key: keyof typeof form) => ({
    value: form[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key)(e.target.value),
    error: fieldErrors[key],
  });

  // Images: the ones already saved (minus those marked for removal) plus new files.
  const [removed, setRemoved] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [imageError, setImageError] = useState("");
  const previews = useFilePreviews(files);
  const kept = (product?.images ?? []).filter((img) => !removed.includes(img.publicId));
  const imageCount = kept.length + files.length;

  const categories = useApiQuery<CategoryList>("/categories?level=top&status=all&sort=name_asc&limit=100");
  const subCategories = useApiQuery<CategoryList>(
    form.category ? `/categories?parent=${form.category}&status=all&sort=name_asc&limit=100` : null
  );

  const addFiles = (chosen: File[]) => {
    const problem = checkImageFiles(chosen);
    if (problem) return setImageError(problem);
    if (imageCount + chosen.length > MAX_IMAGES) return setImageError(`Up to ${MAX_IMAGES} images per product.`);
    setImageError("");
    setFiles((f) => [...f, ...chosen]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageCount) {
      setImageError("Add at least one image.");
      return;
    }
    run(async () => {
      const body = new FormData();
      for (const [key, value] of Object.entries(form)) body.append(key, String(value));
      files.forEach((file) => body.append("images", file));
      if (removed.length) body.append("removeImages", removed.join(","));

      const { data } = await api<{ product: Product }>(isNew ? "/products" : `/products/${product._id}`, { method: isNew ? "POST" : "PATCH", body });

      // Next.js keeps visited pages mounted (hidden) with their state, so empty the
      // "new product" form now; the next visit starts blank. A draft that was never
      // saved is kept on purpose. (The edit page reloads the product on each visit.)
      if (isNew) {
        setForm(initialForm());
        setFiles([]);
        setImageError("");
      }
      // A new product has no stock yet; its edit page is where that is entered.
      router.push(isNew ? `/dashboard/products/${data.product._id}` : "/dashboard/products");
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Alert kind="error">{error}</Alert>

        <Box title="Details">
          <Field label="Name" required {...input("name")} />
          <label className="block">
            <span className="text-sm font-medium">
              Description <Optional />
            </span>
            <textarea rows={6} {...input("description")} className={`mt-1.5 block w-full ${controlClass}`} />
            {fieldErrors.description && <span className="mt-1 block text-xs text-danger">{fieldErrors.description}</span>}
          </label>
        </Box>

        <Box title={`Images (${imageCount}/${MAX_IMAGES})`}>
          <p className="text-xs text-muted">The first image is the main one. JPG, PNG, WebP or AVIF, up to 5 MB each.</p>
          <div className="flex flex-wrap gap-3">
            {kept.map((img) => (
              <div key={img.publicId} className="relative">
                <Thumb src={img.url} alt="" size={96} />
                <button
                  type="button"
                  onClick={() => setRemoved((r) => [...r, img.publicId])}
                  aria-label="Remove image"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-danger text-sm leading-none text-white"
                >
                  ×
                </button>
              </div>
            ))}
            {previews.map((url, i) => (
              <div key={url} className="relative">
                <Thumb src={url} alt="" size={96} local />
                <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[10px] text-white">New</span>
                <button
                  type="button"
                  onClick={() => setFiles((f) => f.filter((_, j) => j !== i))}
                  aria-label="Remove image"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-danger text-sm leading-none text-white"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <FileButton label="Add images" multiple disabled={imageCount >= MAX_IMAGES} onFiles={addFiles} />
          {removed.length > 0 && (
            <button type="button" onClick={() => setRemoved([])} className="ml-3 text-sm text-muted hover:text-foreground">
              Undo removals
            </button>
          )}
          {imageError && <p className="text-xs text-danger">{imageError}</p>}
        </Box>

        <Box title="Variants">
          <Field label="Sizes" placeholder="S, M, L, XL" hint={<Optional />} {...input("sizes")} />
          <Field label="Colors" placeholder="White, Navy, Black" hint={<Optional />} {...input("colors")} />
          <p className="text-xs text-muted">Separate values with commas. Stock is counted for each size and color, and renaming one starts its stock at 0.</p>
        </Box>
      </div>

      <div className="space-y-6">
        <Box title="Status">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => set("isActive")(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            Active <span className="text-muted">(visible in the store)</span>
          </label>
        </Box>

        <Box title="Pricing">
          <Field label="Price" type="number" min={0} step="0.01" required {...input("price")} />
          <Field label="Compare-at price" type="number" min={0} step="0.01" hint={<Optional />} {...input("compareAtPrice")} />
          <p className="text-xs text-muted">Shown crossed out. Must be higher than the price.</p>
        </Box>

        <Box title="Organization">
          <label className="block">
            <span className="text-sm font-medium">Category</span>
            <Select
              value={form.category}
              onChange={(value) => setForm((f) => ({ ...f, category: value, subCategory: "" }))}
              options={[
                { value: "", label: "Choose a category" },
                ...(categories.data?.categories ?? []).map((c) => ({
                  value: c._id,
                  label: c.isActive ? c.name : `${c.name} (inactive)`,
                })),
              ]}
              className="mt-1.5 block w-full"
            />
            {fieldErrors.category && <span className="mt-1 block text-xs text-danger">{fieldErrors.category}</span>}
          </label>
          <label className="block">
            <span className="text-sm font-medium">
              Sub-category <Optional />
            </span>
            <Select
              value={form.subCategory}
              onChange={set("subCategory")}
              disabled={!form.category}
              options={[
                { value: "", label: form.category ? "None" : "Choose a category first" },
                ...(subCategories.data?.categories ?? []).map((c) => ({
                  value: c._id,
                  label: c.isActive ? c.name : `${c.name} (inactive)`,
                })),
              ]}
              className="mt-1.5 block w-full disabled:opacity-60"
            />
          </label>
          <Field label="Brand" hint={<Optional />} {...input("brand")} />
          <Field label="SKU" hint={<Optional />} {...input("sku")} />
        </Box>

        <div className="flex gap-2">
          <Link
            href="/dashboard/products"
            className="w-full rounded-md border border-line px-4 py-2.5 text-center text-sm font-medium hover:bg-surface"
          >
            Cancel
          </Link>
          <button type="submit" disabled={submitting} className={`w-full ${primaryButton} py-2.5`}>
            {submitting ? "Saving…" : isNew ? "Create product" : "Save changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
