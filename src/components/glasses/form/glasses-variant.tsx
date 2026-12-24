"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { formatRupiah, parseRupiah } from "@/lib/currency";
import VariantImageModal from "./variant-image-modal";
import type { FormType, ProductAttribute, ProductVariant } from "../types";

interface GlassesVariantProps {
  data: FormType;
  setData: React.Dispatch<React.SetStateAction<FormType>>;
}

const createId = () => crypto.randomUUID();

const createAttribute = (): ProductAttribute => ({
  id: createId(),
  name: "",
  values: [
    {
      id: createId(),
      value: "",
    },
  ],
});

export default function GlassesVariant({
  data,
  setData,
}: GlassesVariantProps) {
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  /*
   * Apakah semua atribut sudah valid?
   *
   * Jika hanya ada 1 atribut:
   * - name boleh kosong
   * - value boleh kosong
   *
   * Tetapi variant baru muncul ketika keduanya sudah terisi.
   *
   * Jika atribut > 1:
   * - semua name wajib
   * - semua value wajib
   */

  const openVariantImageModal = (variantId: string) => {
    setSelectedVariantId(variantId);
    setImageModalOpen(true);
  };

  const selectedVariant = data.variants.find(
    (variant) => variant.id === selectedVariantId,
  );

  const isAttributesValid = useMemo(() => {
    if (data.attributes.length === 0) {
      return false;
    }

    return data.attributes.every(
      (attribute) =>
        attribute.name.trim() !== "" &&
        attribute.values.some(
          (value) => value.value.trim() !== "",
        ),
    );
  }, [data.attributes]);

  /*
   * Membuat kombinasi variant.
   *
   * Contoh:
   *
   * Warna:
   * - Merah
   * - Biru
   *
   * Ukuran:
   * - S
   * - M
   *
   * menghasilkan:
   *
   * Merah + S
   * Merah + M
   * Biru + S
   * Biru + M
   */
  const generateVariants = (
    attributes: ProductAttribute[],
    previousVariants: ProductVariant[],
  ): ProductVariant[] => {
    const validAttributes = attributes
      .map((attribute) => ({
        ...attribute,
        name: attribute.name.trim(),
        values: attribute.values.filter(
          (item) => item.value.trim() !== "",
        ),
      }))
      .filter(
        (attribute) =>
          attribute.name !== "" &&
          attribute.values.length > 0,
      );

    if (validAttributes.length === 0) {
      return [];
    }

    const combinations: string[][] = [[]];

    for (const attribute of validAttributes) {
      const uniqueValues = Array.from(
        new Map(
          attribute.values.map((item) => [
            item.value.trim().toLowerCase(),
            item,
          ]),
        ).values(),
      );

      const next: string[][] = [];

      for (const combination of combinations) {
        for (const value of uniqueValues) {
          next.push([
            ...combination,
            value.id,
          ]);
        }
      }

      combinations.splice(
        0,
        combinations.length,
        ...next,
      );
    }

    return combinations.map((attributeValueIds) => {
      const existing = previousVariants.find(
        (variant) =>
          variant.attributeValueIds.length ===
            attributeValueIds.length &&
          variant.attributeValueIds.every(
            (id, index) =>
              id === attributeValueIds[index],
          ),
      );

      return {
        id: existing?.id ?? createId(),
        attributeValueIds,
        productImageId: existing?.productImageId ?? null,
        price: existing?.price ?? "",
        stock: existing?.stock ?? "",
      };
    });
  };

  /*
   * Update nama atribut.
   */
  const handleAttributeNameChange = (
    attributeId: string,
    value: string,
  ) => {
    setData((previous) => {
      const attributes = previous.attributes.map(
        (attribute) =>
          attribute.id === attributeId
            ? {
                ...attribute,
                name: value,
              }
            : attribute,
      );

      return {
        ...previous,
        attributes,
        variants: generateVariants(
          attributes,
          previous.variants,
        ),
      };
    });
  };

  /*
   * Update value atribut.
   *
   * Jika value terakhir diisi:
   *
   * ["Merah"]
   *
   * menjadi:
   *
   * ["Merah", ""]
   *
   * sehingga input baru muncul otomatis.
   */
  const handleAttributeValueChange = (
    attributeId: string,
    valueIndex: number,
    value: string,
  ) => {
    setData((previous) => {
      const attributes = previous.attributes.map(
        (attribute) => {
          if (attribute.id !== attributeId) {
            return attribute;
          }

          const values = [...attribute.values];
          const currentValue = values[valueIndex];

          if (!currentValue) {
            return attribute;
          }

          values[valueIndex] = {
            id: currentValue.id,
            value,
          };

          // Jika field terakhir diisi,
          // buat field kosong baru.
          if (
            valueIndex === values.length - 1 &&
            value.trim() !== ""
          ) {
            values.push({
              id: createId(),
              value: "",
            });
          }

          // Jika field dikosongkan,
          // hapus field tersebut.
          if (
            value.trim() === "" &&
            values.length > 1
          ) {
            values.splice(valueIndex, 1);
          }

          return {
            ...attribute,
            values,
          };
        },
      );

      return {
        ...previous,
        attributes,
        variants: generateVariants(
          attributes,
          previous.variants,
        ),
      };
    });
  };

  /*
   * Tambah atribut baru.
   */
  const handleAddAttribute = () => {
    setData((previous) => ({
      ...previous,
      attributes: [
        ...previous.attributes,
        createAttribute(),
      ],
      variants: [],
    }));
  };

  /*
   * Hapus atribut.
   *
   * Minimal satu atribut tetap ada.
   */
  const handleRemoveAttribute = (
    attributeId: string,
  ) => {
    if (data.attributes.length === 1) {
      return;
    }

    setData((previous) => {
      const attributes = previous.attributes.filter(
        (attribute) => attribute.id !== attributeId,
      );

      return {
        ...previous,
        attributes,
        variants: generateVariants(
          attributes,
          previous.variants,
        ),
      };
    });
  };

  /*
   * Update harga variant.
   */
  const handleVariantPriceChange = (
    variantId: string,
    value: string,
  ) => {
    const price = parseRupiah(value);

    if (price > 10_000_000_000) {
      return;
    }

    setData((previous) => ({
      ...previous,
      variants: previous.variants.map(
        (variant) =>
          variant.id === variantId
            ? {
                ...variant,
                price: String(price),
              }
            : variant,
      ),
    }));
  };

  /*
   * Update stock variant.
   */
  const handleVariantStockChange = (
    variantId: string,
    value: string,
  ) => {
    const numericValue = value.replace(/\D/g, "");

    setData((previous) => ({
      ...previous,
      variants: previous.variants.map(
        (variant) =>
          variant.id === variantId
            ? {
                ...variant,
                stock: numericValue,
              }
            : variant,
      ),
    }));
  };

  const handleVariantImageChange = (
    variantId: string,
    productImageId: string | null,
  ) => {
    setData((previous) => ({
      ...previous,
      variants: previous.variants.map((variant) =>
        variant.id === variantId
          ? {
              ...variant,
              productImageId,
            }
          : variant,
      ),
    }));
  };

  const getAttributeValue = (
    attributeValueId: string,
  ): {
    attributeName: string;
    value: string;
  } | null => {
    for (const attribute of data.attributes) {
      const value = attribute.values.find(
        (item) => item.id === attributeValueId,
      );

      if (value) {
        return {
          attributeName: attribute.name,
          value: value.value,
        };
      }
    }

    return null;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-medium">Varian Kacamata</h2>

        <p className="text-muted-foreground text-sm">
          Tambahkan atribut produk seperti warna atau ukuran. Setiap kombinasi
          atribut akan menjadi varian produk.
        </p>
      </div>

      {/* Attributes */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b pb-2">
          <div className="flex flex-col gap-1">
            <Label>Atribut Produk</Label>

            <p className="text-muted-foreground text-xs">
              Contoh: Warna, Ukuran, Material.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddAttribute}
            className="
              flex items-center gap-1.5
              bg-transparent hover:bg-black
              text-black hover:text-white
              rounded-md transition
              border border-black/30
              cursor-pointer
            "
          >
            <Plus className="size-4" />
            Tambah Atribut
          </Button>
        </div>

        <div className="flex flex-col gap-5">
          {data.attributes.map((attribute, attributeIndex) => (
            <div key={attribute.id} className="rounded-lg border p-4">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium">
                  Atribut {attributeIndex + 1}
                </p>

                {data.attributes.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveAttribute(attribute.id)}
                    className="cursor-pointer text-red-500 hover:bg-red-500/10 hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>

              <div className="flex flex-col gap-4">
                {/* Attribute name */}
                <div className="flex flex-col gap-2">
                  <Label htmlFor={`attribute-${attribute.id}`}>
                    Nama Atribut
                    {data.attributes.length > 1 && (
                      <span className="text-red-500">*</span>
                    )}
                  </Label>

                  <Input
                    id={`attribute-${attribute.id}`}
                    value={attribute.name}
                    onChange={(event) =>
                      handleAttributeNameChange(
                        attribute.id,
                        event.target.value,
                      )
                    }
                    placeholder="Contoh: Warna"
                  />
                </div>

                {/* Attribute values */}
                <div className="flex flex-col gap-2">
                  <Label>
                    Isi Atribut
                    {data.attributes.length > 1 && (
                      <span className="text-red-500">*</span>
                    )}
                  </Label>

                  <div className="flex flex-col gap-2">
                    {attribute.values.map((value, valueIndex) => (
                      <Input
                        key={value.id}
                        value={value.value}
                        onChange={(event) =>
                          handleAttributeValueChange(
                            attribute.id,
                            valueIndex,
                            event.target.value,
                          )
                        }
                        placeholder={`Contoh: ${
                          valueIndex === 0 ? "Merah" : "Biru"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-muted-foreground text-xs">
                    Isi atribut akan bertambah otomatis ketika field terakhir
                    diisi.
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Variants */}
      {isAttributesValid && data.variants.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="border-b pb-2">
            <Label>Varian Produk</Label>

            <p className="text-muted-foreground mt-1 text-xs">
              Harga dan stok dapat diatur untuk setiap kombinasi varian.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {data.variants.map((variant, index) => (
              <div key={variant.id} className="rounded-lg border p-4">
                <div className="mb-4">
                  <p className="text-sm font-semibold">
                    {data.name || "Produk"}
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    Varian {index + 1}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {variant.attributeValueIds.map(
                      (attributeValueId) => {
                        const item =
                          getAttributeValue(attributeValueId);

                        if (!item) {
                          return null;
                        }

                        return (
                          <div
                            key={attributeValueId}
                            className="flex items-center gap-2 rounded-md bg-muted px-3 py-2"
                          >
                            <span className="text-xs text-muted-foreground">
                              {item.attributeName}
                            </span>

                            <span className="text-sm font-medium">
                              {item.value}
                            </span>
                          </div>
                        );
                      },
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <p className="mb-1 text-xs font-medium">
                    Foto Varian
                  </p>
                  <div className="flex items-center gap-3 mb-2">
                    {variant.productImageId ? (
                      <>
                        {(() => {
                          const image = data.images.find(
                            (image) =>
                              image.id === variant.productImageId,
                          );

                          if (!image) {
                            return (
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                  openVariantImageModal(variant.id)
                                }
                                className="cursor-pointer border-black/20 text-black hover:bg-black hover:text-white px-4"
                              >
                                Pilih Foto
                              </Button>
                            );
                          }

                          return (
                            <button
                              type="button"
                              onClick={() => openVariantImageModal(variant.id)}
                              className="group relative size-20 cursor-pointer overflow-hidden rounded-lg border border-black/20"
                            >
                              {/* eslint-disable-next-line */}
                              <img
                                src={image.image}
                                alt="Foto variant"
                                className="size-full object-cover transition group-hover:scale-105"
                              />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/30">
                                <span className="text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                                  Ganti
                                </span>
                              </div>
                            </button>
                          );
                        })()}
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => openVariantImageModal(variant.id)}
                        className="cursor-pointer border-black/20 text-black hover:bg-black hover:text-white px-4"
                      >
                        Pilih Foto
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Price */}
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={`price-${variant.id}`}>
                      Harga
                      <span className="text-red-500">*</span>
                    </Label>

                    <div className="relative">
                      <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm">
                        Rp
                      </span>

                      <Input
                        id={`price-${variant.id}`}
                        type="text"
                        inputMode="numeric"
                        value={formatRupiah(variant.price)}
                        onChange={(event) =>
                          handleVariantPriceChange(
                            variant.id,
                            event.target.value,
                          )
                        }
                        placeholder="Contoh: 150000"
                        className="border-black/20 pl-10 focus-visible:ring-black/5"
                      />
                    </div>
                  </div>

                  {/* Stock */}
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={`stock-${variant.id}`}>
                      Stok
                      <span className="text-red-500">*</span>
                    </Label>

                    <Input
                      id={`stock-${variant.id}`}
                      type="text"
                      inputMode="numeric"
                      value={variant.stock}
                      onChange={(event) =>
                        handleVariantStockChange(variant.id, event.target.value)
                      }
                      placeholder="Contoh: 10"
                      className="border-black/20 focus-visible:ring-black/5"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* dialogs */}
      <VariantImageModal
        open={imageModalOpen}
        onOpenChange={setImageModalOpen}
        images={data.images}
        selectedImageId={
          selectedVariant?.productImageId ?? null
        }
        onSelect={(imageId) => {
          if (!selectedVariantId) {
            return;
          }

          handleVariantImageChange(
            selectedVariantId,
            imageId,
          );
        }}
      />
    </div>
  );
}
