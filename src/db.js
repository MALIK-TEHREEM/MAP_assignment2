import Dexie from "dexie";

export const db = new Dexie("BookDB");

db.version(1).stores({
  books: "++id, name, price, categoryId, image",
  BookCategory: "++id, name"
});

async function seedCategories() {
  const count = await db.BookCategory.count();
  if (count === 0) {
    await db.BookCategory.bulkAdd([
      { name: "Fiction" },
      { name: "Non-Fiction" },
      { name: "Science" },
      { name: "Technology" },
      { name: "Art" }
    ]);
  }
}

seedCategories();

export default db;
