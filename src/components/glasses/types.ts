export interface ProductAttribute {
  id: string;
  name: string;
  values: {
    id: string;
    value: string;
  }[];
}

export interface ProductVariant {
  id: string;
  attributeValueIds: string[];
  productImageId: string | null;
  price: string;
  stock: string;
}

export interface FormType {
  id: string;
  categoryId: string | null;
  promoId: string | null;
  name: string;
  description: string | null;
  productType: 'glasses' | 'other';
  glassesCode: string | null;

  advantages: string[];

  images: {
    id: string;
    image: string;
    sortOrder: number;
  }[];

  attributes: ProductAttribute[];
  variants: ProductVariant[];
}