import { db } from "./index";
import { sql } from "drizzle-orm";

await db.run(sql`DROP TABLE IF EXISTS account`);
await db.run(sql`DROP TABLE IF EXISTS session`);
await db.run(sql`DROP TABLE IF EXISTS verification_token`);
await db.run(sql`DROP TABLE IF EXISTS user`);
await db.run(sql`DROP TABLE IF EXISTS lens`);
await db.run(sql`DROP TABLE IF EXISTS categories`);
await db.run(sql`DROP TABLE IF EXISTS promos`);
await db.run(sql`DROP TABLE IF EXISTS products`);
await db.run(sql`DROP TABLE IF EXISTS productAdvantages`);
await db.run(sql`DROP TABLE IF EXISTS productImages`);
await db.run(sql`DROP TABLE IF EXISTS productVariants`);
await db.run(sql`DROP TABLE IF EXISTS attributes`);
await db.run(sql`DROP TABLE IF EXISTS attributeValues`);
await db.run(sql`DROP TABLE IF EXISTS variantAttributes`);
await db.run(sql`DROP TABLE IF EXISTS productDrafts`);