"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useForm } from "@/lib/use-form";
import type { Category } from "@/lib/types";
import { Alert, Button, Field } from "@/components/ui";
import { Modal, Select, controlClass } from "./controls";
import { FileButton, ImagePlaceholder, Thumb, checkImageFiles, useFilePreviews } from "./image-input";

export default function CategoryForm({
  level,
  category,
  parents,
  defaultParent,
  onClose,
  onSaved,
}: {
  level: "top" | "sub";
  category: Category | null;
  parents: Category[];
  defaultParent: string;
  onClose: () => void;
  onSaved: (category: Category, created: boolean) => void;
}) {
  const isNew = !category;
  const noun = level === "top" ? "category" : "sub-category";
  const { submitting, error, fieldErrors, run } = useForm();

  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [parent, setParent] = useState(category?.parent?._id ?? (defaultParent || parents[0]?._id || ""));
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [file, setFile] = useState<File[]>([]);
  const [removeImage, setRemoveImage] = useState(false);
  const [fileError, setFileError] = useState("");
  const [preview] = useFilePreviews(file);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const form = new FormData();
      form.append("name", name);
      form.append("description", description);
      form.append("isActive", String(isActive));
      if (level === "sub") form.append("parent", parent);
      if (file[0]) form.append("image", file[0]);
      else if (removeImage) form.append("removeImage", "true");

      const { data } = await api<{ category: Category }>(isNew ? "/categories" : `/categories/${category._id}`, {
        method: isNew ? "POST" : "PATCH",
        body: form,
      });
      onSaved(data.category, isNew);
    });
  };

  const currentImage = !removeImage && category?.image ? category.image.url : null;

  return (
    <Modal title={isNew ? `New ${noun}` : `Edit ${noun}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Alert kind="error">{error}</Alert>

        {level === "sub" && (
          <label className="block">
            <span className="text-sm font-medium">Category</span>
            <Select
              value={parent}
              onChange={setParent}
              options={parents.map((p) => ({ value: p._id, label: p.name }))}
              className="mt-1.5 block w-full"
            />
            {fieldErrors.parent && <span className="mt-1 block text-xs text-danger">{fieldErrors.parent}</span>}
          </label>
        )}

        <Field label="Name" required value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} />

        <label className="block">
          <span className="text-sm font-medium">
            Description <span className="font-normal text-muted">(optional)</span>
          </span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`mt-1.5 block w-full ${controlClass}`}
          />
          {fieldErrors.description && <span className="mt-1 block text-xs text-danger">{fieldErrors.description}</span>}
        </label>

        <div>
          <span className="text-sm font-medium">
            Image <span className="font-normal text-muted">(optional)</span>
          </span>
          <div className="mt-1.5 flex items-center gap-3">
            {preview ? <Thumb src={preview} alt="New image" size={64} local /> : currentImage ? <Thumb src={currentImage} alt="Current image" size={64} /> : <ImagePlaceholder size={64} />}
            <FileButton
              label={preview || currentImage ? "Change" : "Choose image"}
              onFiles={(files) => {
                const problem = checkImageFiles(files.slice(0, 1));
                setFileError(problem);
                if (!problem) setFile(files.slice(0, 1));
              }}
            />
            {(preview || currentImage) && (
              <button
                type="button"
                onClick={() => {
                  if (preview) setFile([]);
                  else setRemoveImage(true);
                }}
                className="text-sm text-danger hover:underline"
              >
                Remove
              </button>
            )}
          </div>
          {fileError && <span className="mt-1 block text-xs text-danger">{fileError}</span>}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 accent-brand" />
          Active <span className="text-muted">(visible in the store)</span>
        </label>

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="w-full rounded-md border border-line px-4 py-2.5 text-sm font-medium hover:bg-background">
            Cancel
          </button>
          <Button type="submit" loading={submitting}>
            {isNew ? `Create ${noun}` : "Save changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
