import type { ProductAttribute, ProductVariant } from "@/components/glasses/types";

export function generateVariants(
  attributes: ProductAttribute[],
  previousVariants: ProductVariant[],
): ProductVariant[] {
  const validAttributes = attributes.filter(
    (attribute) =>
      attribute.name.trim() &&
      attribute.values.length > 0,
  );

  if (validAttributes.length === 0) {
    return [];
  }

  const combinations: string[][] = [[]];

  for (const attribute of validAttributes) {
    const next: string[][] = [];

    for (const combination of combinations) {
      for (const value of attribute.values) {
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

  return combinations.map(
    (attributeValueIds) => {
      const existing = previousVariants.find(
        (variant) =>
          sameIds(
            variant.attributeValueIds,
            attributeValueIds,
          ),
      );

      return (
        existing ?? {
          id: crypto.randomUUID(),
          attributeValueIds,
          price: "",
          stock: "",
        }
      );
    },
  );
}

function sameIds(
  first: string[],
  second: string[],
) {
  if (first.length !== second.length) {
    return false;
  }

  return first.every(
    (id, index) => id === second[index],
  );
}