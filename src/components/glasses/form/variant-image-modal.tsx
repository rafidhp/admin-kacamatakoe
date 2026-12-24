"use client";

import { Check, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface VariantImage {
  id: string;
  image: string;
  sortOrder: number;
}

interface VariantImageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: VariantImage[];
  selectedImageId: string | null;
  onSelect: (imageId: string | null) => void;
}

export default function VariantImageModal({
  open,
  onOpenChange,
  images,
  selectedImageId,
  onSelect,
}: VariantImageModalProps) {
  const handleSelect = (imageId: string) => {
    onSelect(imageId);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-black bg-white text-black font-[poppins]">
        <DialogHeader>
          <DialogTitle className="text-black">
            Pilih Foto Varian
          </DialogTitle>

          <DialogDescription className="text-black/60">
            Pilih salah satu foto yang sudah kamu upload
            sebelumnya untuk digunakan pada varian ini.
          </DialogDescription>
        </DialogHeader>

        {images.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-black/5">
              <ImageIcon className="size-6 text-black/50" />
            </div>

            <div>
              <p className="text-sm font-medium">
                Belum ada foto
              </p>

              <p className="mt-1 text-xs text-black/50">
                Upload foto terlebih dahulu pada bagian
                Glasses Image.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images.map((image) => {
              const isSelected =
                image.id === selectedImageId;

              return (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => handleSelect(image.id)}
                  className={[
                    "group relative aspect-square overflow-hidden rounded-lg border",
                    "cursor-pointer bg-black/5 transition",
                    "hover:border-black",
                    isSelected
                      ? "border-2 border-black"
                      : "border-black/10",
                  ].join(" ")}
                >
                  {/* eslint-disable-next-line */}
                  <img
                    src={image.image}
                    alt={`Foto ${image.sortOrder}`}
                    className="size-full object-cover transition duration-200 group-hover:scale-105"
                  />
                  {isSelected && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <div className="flex size-8 items-center justify-center rounded-full bg-white">
                        <Check className="size-4 text-black" />
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {selectedImageId && (
          <div className="flex justify-end border-t border-black/10 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onSelect(null);
                onOpenChange(false);
              }}
              className="cursor-pointer border-black/20 text-black hover:bg-black hover:text-white"
            >
              Hapus Referensi Foto
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}