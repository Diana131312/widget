import type {
  WidgetGetResponse,
  WidgetProduct,
  WidgetProductGroup,
} from "../../../api";
import type { BookingCategoryId } from "../types";
import { isExtraGuestProduct } from "./isExtraGuestProduct";

export const UNGROUPED_GROUP_ID = "__ungrouped_products__";

export type GroupWithProducts = {
  group: WidgetProductGroup;
  products: WidgetProduct[];
};

export type GroupedCatalog = {
  groups: GroupWithProducts[];
  productsById: Map<string, WidgetProduct>;
};

function idList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((id): id is string => typeof id === "string");
}

type BookingPlace =
  | { kind: "banya"; id: string }
  | { kind: "homes"; id: string }
  | { kind: "program"; id: string };

/**
 * Товар и набор доступны в зале по одним правилам.
 * Баня: непустой roomIds — только перечисленные; оба списка пустые — все бани;
 * roomIds пустой, а дома отмечены — в банях нет.
 * Дом: только если дом есть в dailyRoomIds.
 * Программа: programIds = null — все программы, иначе только перечисленные.
 */
export function fitsBookingPlace(
  item: {
    roomIds?: readonly string[] | null;
    dailyRoomIds?: readonly string[] | null;
    programIds?: readonly string[] | null;
  },
  place: BookingPlace
): boolean {
  const roomIds = idList(item.roomIds);
  const dailyRoomIds = idList(item.dailyRoomIds);
  if (place.kind === "homes") return dailyRoomIds.includes(place.id);
  if (place.kind === "program") {
    if (item.programIds == null) return true;
    return idList(item.programIds).includes(place.id);
  }
  if (roomIds.length > 0) return roomIds.includes(place.id);
  return dailyRoomIds.length === 0;
}

function filterProductsForRoom(
  products: WidgetProduct[],
  categoryId: BookingCategoryId,
  roomId: string
): WidgetProduct[] {
  const place: BookingPlace =
    categoryId === "homes"
      ? { kind: "homes", id: roomId }
      : { kind: "banya", id: roomId };
  return products.filter(
    (product) => product.isPublic && fitsBookingPlace(product, place)
  );
}

/**
 * Каталог доп. товаров. Услуги «доп. гость» из каталога скрываем —
 * доплата считается по pricePeriod / calculate, не через qty товара.
 */
export function groupProductsForRoom(
  config: WidgetGetResponse,
  categoryId: BookingCategoryId,
  roomId: string
): GroupedCatalog {
  const groupMap = new Map<string, WidgetProductGroup>();
  for (const g of config.productGroups ?? []) {
    groupMap.set(g.id, g);
  }

  const filtered = filterProductsForRoom(
    config.products ?? [],
    categoryId,
    roomId
  );

  const productsById = new Map<string, WidgetProduct>();
  const byGroup = new Map<string, WidgetProduct[]>();

  for (const p of filtered) {
    // Не показываем и не даём выбирать старые товары «доп. гость»
    if (isExtraGuestProduct(p.name)) continue;

    productsById.set(p.id, p);

    const gid = p.productGroupId ?? UNGROUPED_GROUP_ID;
    if (!byGroup.has(gid)) byGroup.set(gid, []);
    byGroup.get(gid)!.push(p);
  }

  // Порядок групп как в API (productGroups), без сортировки по алфавиту.
  const groups: GroupWithProducts[] = [];
  const used = new Set<string>();

  for (const g of config.productGroups ?? []) {
    const products = byGroup.get(g.id);
    if (!products || products.length === 0) continue;
    groups.push({ group: g, products });
    used.add(g.id);
  }

  for (const [gid, products] of byGroup) {
    if (used.has(gid) || products.length === 0) continue;
    if (gid === UNGROUPED_GROUP_ID) continue;
    const found = groupMap.get(gid);
    groups.push({
      group: found ?? { id: gid, name: "Категория", image: null },
      products,
    });
  }

  const ungrouped = byGroup.get(UNGROUPED_GROUP_ID);
  if (ungrouped && ungrouped.length > 0) {
    groups.push({
      group: { id: UNGROUPED_GROUP_ID, name: "Другое", image: null },
      products: ungrouped,
    });
  }

  return { groups, productsById };
}
