import { db } from "./index";
import { lenses, categories } from "./schema";

async function main() {
  console.log('Start categories seeding!');

  await db.insert(categories).values({
    name: 'test',
    description: 'abcdefg',
    isGlasses: true,
  })

  console.log('Complete categories seeding!');
  console.log('Start lenses seeding!');

  await db.insert(lenses).values([
    // based of lenses
    {
      name: 'Bluecromic',
      price: 100000,
    },
    {
      name: 'Bluecromic Night Drive',
      price: 100000,
    },
    {
      name: 'Blueray',
      price: 100000,
    },
    {
      name: 'Crmc',
      price: 100000,
    },
    {
      name: 'Photocromic',
      price: 100000,
    },
    {
      name: 'Cryptok Blueray',
      price: 100000,
    },
    // custom lenses
    {
      name: 'Custom Bluecromic',
      price: 100000,
    },
    {
      name: 'Custom Crmc',
      price: 100000,
    },
    {
      name: 'Custom Progresif',
      price: 100000,
    },
    {
      name: 'Custom Progresif Crmc',
      price: 100000,
    },
    {
      name: 'Custom Progresif Bluecromic',
      price: 100000,
    },
    {
      name: 'Custom Progresif Blueray',
      price: 100000,
    },
    {
      name: 'Custom Progresif Photocromic',
      price: 100000,
    },
    // index lenses
    {
      name: 'Index Bluecromic',
      price: 100000,
    },
    {
      name: 'Index Blueray',
      price: 100000,
    },
    {
      name: 'Index Crmc',
      price: 100000,
    },
    {
      name: 'Index Photocromic',
      price: 100000,
    },
    {
      name: 'Index Progresif Crmc',
      price: 100000,
    },
    // progresif lenses
    {
      name: 'Progresif Blueray',
      price: 100000,
    },
    {
      name: 'Progresif Bluecromic',
      price: 100000,
    },
    {
      name: 'Progresif Crmc',
      price: 100000,
    },
    // colors
    {
      name: 'Warna',
      price: 0,
    },
    {
      name: 'Hitam Gradasi',
      price: 100000,
    },
  ]);

  console.log('Complete lenses seeding!');
  console.log('Seed complete!');
}

await main();