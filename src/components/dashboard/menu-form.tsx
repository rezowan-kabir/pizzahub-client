"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangleIcon,
  ImageIcon,
  Loader2Icon,
  SaveIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import { api, apiUpload, ApiClientError } from "@/lib/api";
import { notify } from "@/lib/toast";
import { formatBdt } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SubscriptionPlan, VendorMenuItem } from "@/types/dashboard";

// ---------------------------------------------------------------------------
// Shared "Add menu item" / "Edit menu item" form.
//
// Validation mirrors the backend rules exactly (menu.controller.js →
// collectMenuFields): name 3–120, category 1–60, location 1–80, price
// 1–100000, description 1–3000. The API re-checks everything — this is UX,
// not the security boundary.
//
// Image upload: the ImgBB endpoint needs an item id, so in ADD mode the
// item is created first and the image is attached in a second request. If
// the upload fails the item is still kept (and the vendor is told), rather
// than failing the whole creation.
// ---------------------------------------------------------------------------

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

interface FormValues {
  name: string;
  category: string;
  description: string;
  price: string;
  location: string;
}

type FieldErrors = Partial<Record<keyof FormValues | "image", string>>;

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  const name = values.name.trim();
  if (name.length < 3 || name.length > 120) {
    errors.name = "Item name must be between 3 and 120 characters.";
  }

  const category = values.category.trim();
  if (category.length < 1 || category.length > 60) {
    errors.category = "Category must be between 1 and 60 characters.";
  }

  const location = values.location.trim();
  if (location.length < 1 || location.length > 80) {
    errors.location = "Location must be between 1 and 80 characters.";
  }

  const price = Number(values.price);
  if (values.price.trim() === "" || !Number.isFinite(price)) {
    errors.price = "Price must be a number.";
  } else if (price < 1 || price > 100000) {
    errors.price = "Price must be between 1 and 100,000.";
  }

  const description = values.description.trim();
  if (description.length < 10 || description.length > 3000) {
    errors.description = "Description must be between 10 and 3000 characters.";
  }

  return errors;
}

function validateImage(file: File | null): string | null {
  if (!file) return null;
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Use a JPEG, PNG, WebP or GIF image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image must be 5 MB or smaller.";
  }
  return null;
}

function firstError(errors: FieldErrors): string | undefined {
  return Object.values(errors).find(Boolean);
}

export interface MenuFormProps {
  mode: "add" | "edit";
  /** Present in edit mode — seeds the fields and existing images. */
  initial?: VendorMenuItem;
  plan: SubscriptionPlan;
  activeCount: number;
  activeLimit: number | null;
  canCreate: boolean;
}

export function MenuForm({
  mode,
  initial,
  plan,
  activeCount,
  activeLimit,
  canCreate,
}: MenuFormProps) {
  const router = useRouter();
  const [values, setValues] = React.useState<FormValues>({
    name: initial?.name ?? "",
    category: initial?.category ?? "",
    description: initial?.description ?? "",
    price: initial ? String(initial.price) : "",
    location: initial?.location ?? "",
  });
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const atCap = mode === "add" && plan === "free" && !canCreate;

  React.useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function update(key: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function onPickFile(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0] ?? null;
    const problem = validateImage(picked);
    if (problem) {
      setErrors((current) => ({ ...current, image: problem }));
      notify.error({ title: "Image not accepted", description: problem });
      event.target.value = "";
      return;
    }
    setErrors((current) => ({ ...current, image: undefined }));
    setFile(picked);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return picked ? URL.createObjectURL(picked) : null;
    });
  }

  function clearFile() {
    setFile(null);
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
  }

  async function uploadImage(itemId: string) {
    if (!file) return true;
    const formData = new FormData();
    formData.append("image", file);
    try {
      await apiUpload(`/api/v1/menu/${itemId}/images`, formData);
      return true;
    } catch (error) {
      notify.warning({
        title: "Item saved, image not uploaded",
        description:
          error instanceof ApiClientError
            ? error.message
            : "The image host could not be reached. You can add it later.",
      });
      return false;
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = { ...validate(values), ...validateImageErrors() };
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      notify.error({
        title: "Check the form",
        description: firstError(found) ?? "Some fields need attention.",
      });
      return;
    }

    setSubmitting(true);
    const payload = {
      name: values.name.trim(),
      category: values.category.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      location: values.location.trim(),
    };

    try {
      if (mode === "add") {
        const created = await api.post<{ item: VendorMenuItem }>(
          "/api/v1/menu",
          payload
        );
        await uploadImage(created.item.id);
        notify.success({
          title: "Menu item created",
          description: `${payload.name} is pending admin approval.`,
        });
        router.push("/dashboard/vendor/menu");
        router.refresh();
        return;
      }

      await api.patch<{ item: VendorMenuItem }>(
        `/api/v1/menu/${initial?.id}`,
        payload
      );
      await uploadImage(initial?.id ?? "");
      notify.success({
        title: "Menu item updated",
        description: `${payload.name} was saved.`,
      });
      router.refresh();
    } catch (error) {
      if (error instanceof ApiClientError && error.errors) {
        setErrors(error.errors as FieldErrors);
      }
      notify.error({
        title: mode === "add" ? "Couldn't create item" : "Couldn't save item",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function validateImageErrors(): FieldErrors {
    if (!file) return {};
    const problem = validateImage(file);
    return problem ? { image: problem } : {};
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {atCap ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm">
          <AlertTriangleIcon className="size-4 shrink-0 text-amber-600" />
          <span className="text-muted-foreground">
            The Free plan allows {activeLimit} active items and you already have{" "}
            {activeCount}. Turn one off first, or upgrade for unlimited items.
          </span>
          <Button
            variant="outline"
            size="sm"
            className="ml-auto"
            render={<Link href="/dashboard/vendor/subscription" />}
          >
            Upgrade
          </Button>
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <Field
          id="item-name"
          label="Item name"
          required
          error={errors.name}
          hint={`${values.name.trim().length}/120`}
        >
          <Input
            id="item-name"
            name="name"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Margherita Classica"
            maxLength={120}
            aria-invalid={Boolean(errors.name)}
            autoComplete="off"
          />
        </Field>

        <Field
          id="item-category"
          label="Category"
          required
          error={errors.category}
          hint={`${values.category.trim().length}/60`}
        >
          <Input
            id="item-category"
            name="category"
            value={values.category}
            onChange={(event) => update("category", event.target.value)}
            placeholder="Classic"
            maxLength={60}
            aria-invalid={Boolean(errors.category)}
            autoComplete="off"
          />
        </Field>

        <Field
          id="item-price"
          label="Price (BDT)"
          required
          error={errors.price}
          hint="1 – 100,000"
        >
          <Input
            id="item-price"
            name="price"
            type="number"
            min={1}
            max={100000}
            step="1"
            inputMode="decimal"
            value={values.price}
            onChange={(event) => update("price", event.target.value)}
            placeholder="480"
            aria-invalid={Boolean(errors.price)}
          />
        </Field>

        <Field
          id="item-location"
          label="Location"
          required
          error={errors.location}
          hint={`${values.location.trim().length}/80`}
        >
          <Input
            id="item-location"
            name="location"
            value={values.location}
            onChange={(event) => update("location", event.target.value)}
            placeholder="Dhanmondi"
            maxLength={80}
            aria-invalid={Boolean(errors.location)}
            autoComplete="off"
          />
        </Field>
      </div>

      <Field
        id="item-description"
        label="Description"
        required
        error={errors.description}
        hint={`${values.description.trim().length}/3000`}
      >
        <Textarea
          id="item-description"
          name="description"
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          placeholder="Slow-fermented dough, San Marzano tomatoes, fior di latte, basil."
          rows={5}
          maxLength={3000}
          aria-invalid={Boolean(errors.description)}
        />
      </Field>

      <div className="space-y-2">
        <Label htmlFor="item-image">
          Image upload
          <span className="ml-1.5 font-normal text-muted-foreground">
            (JPEG, PNG, WebP or GIF · max 5 MB)
          </span>
        </Label>

        <div className="flex flex-wrap items-start gap-4">
          <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- local object URL, no remote host involved
              <img
                src={preview}
                alt="Selected image preview"
                className="size-full object-cover"
              />
            ) : initial?.image ? (
              // eslint-disable-next-line @next/next/no-img-element -- existing host may not be in remotePatterns
              <img
                src={initial.image}
                alt={`${initial.name} current image`}
                className="size-full object-cover"
              />
            ) : (
              <ImageIcon className="size-5 text-muted-foreground" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <Input
              id="item-image"
              name="image"
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              onChange={onPickFile}
              className="max-w-sm"
              aria-invalid={Boolean(errors.image)}
            />
            <p className="text-xs text-muted-foreground">
              {mode === "add"
                ? "Uploaded after the item is created — it still starts as pending."
                : "Adds a photo to this item's gallery."}
              {file ? ` Selected: ${file.name}` : ""}
            </p>
            {errors.image ? (
              <p className="text-xs text-destructive">{errors.image}</p>
            ) : null}
            {file ? (
              <Button type="button" variant="ghost" size="sm" onClick={clearFile}>
                <XIcon />
                Remove selection
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {initial && initial.images.length > 0 ? (
        <div className="space-y-2">
          <Label>Current images</Label>
          <div className="flex flex-wrap gap-2">
            {initial.images.map((src) => (
              <span
                key={src}
                className="relative block size-16 overflow-hidden rounded-md border"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="size-full object-cover" />
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 border-t pt-5">
        <Button type="submit" disabled={submitting || atCap}>
          {submitting ? (
            <>
              <Loader2Icon className="animate-spin" />
              {mode === "add" ? "Creating…" : "Saving…"}
            </>
          ) : (
            <>
              {mode === "add" ? <UploadIcon /> : <SaveIcon />}
              {mode === "add" ? "Create item" : "Save changes"}
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          disabled={submitting}
          render={<Link href="/dashboard/vendor/menu" />}
        >
          Cancel
        </Button>

        {mode === "add" && values.price && Number(values.price) > 0 ? (
          <span className="text-sm text-muted-foreground">
            Price preview: {formatBdt(Number(values.price))}
          </span>
        ) : null}
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id}>
          {label}
          {required ? (
            <span aria-hidden className="ml-1 text-destructive">
              *
            </span>
          ) : null}
        </Label>
        {hint ? (
          <span className="text-xs text-muted-foreground tabular-nums">
            {hint}
          </span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
