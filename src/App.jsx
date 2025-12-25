import React, { useEffect, useState } from "react";
import { db } from "./db";
import "./App.css";

export default function App() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    categoryId: "",
    image: ""
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    const allBooks = await db.books.toArray();
    const allCategories = await db.BookCategory.toArray();

    const joined = allBooks.map((b) => ({
  ...b,
  categoryName: allCategories.find((c) => c.id === b.categoryId)?.name || "N/A",
  price: b.price
}));


    joined.sort((a, b) => b.id - a.id);
    setBooks(joined);
    setCategories(allCategories);
    setLoading(false);
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, image: reader.result }));
    reader.readAsDataURL(file);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const { name, price, categoryId, image } = form;

    if (!name.trim() || !price || !categoryId) return alert("Fill all fields");

   const bookData = {
  name: name.trim(),
  price: price,      
  categoryId: parseInt(categoryId),
  image: image || ""
};


    if (editId === null) {
      await db.books.add(bookData);
      alert("Book added.");
    } else {
      await db.books.update(editId, bookData);
      alert("Book updated.");
    }

    setForm({ name: "", price: "", categoryId: "", image: "" });
    setEditId(null);
    loadAll();
  }

  async function editBook(id) {
    const b = await db.books.get(id);
    if (!b) return;
    setForm({
      name: b.name || "",
      price: b.price?.toString() || "",
      categoryId: b.categoryId?.toString() || "",
      image: b.image || ""
    });
    setEditId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteBook(id) {
    if (!window.confirm("Delete this book?")) return;
    await db.books.delete(id);
    loadAll();
  }

  function cancelEdit() {
    setEditId(null);
    setForm({ name: "", price: "", categoryId: "", image: "" });
  }

  return (
    <div className="container">
      <h1>Books Manager</h1>

      <form className="card form" onSubmit={handleSubmit}>
        <h2>{editId === null ? "Add New Book" : `Edit Book (ID: ${editId})`}</h2>

        <label>Book Name</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />

        <label>Price</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          required
        />

        <label>Category</label>
        <select
          value={form.categoryId}
          onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          required
        >
          <option value="">-- Select Category --</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <label>Cover Image</label>
        <input type="file" accept="image/*" onChange={handleImageChange} />

        {form.image && (
          <div className="preview">
            <img src={form.image} alt="preview" />
          </div>
        )}

        <div className="actions">
          <button type="submit">{editId === null ? "Add Book" : "Save Changes"}</button>
          {editId !== null && (
            <button type="button" className="btn-cancel" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card list">
        <h2>Saved Books</h2>
        {loading ? (
          <p>Loading...</p>
        ) : books.length === 0 ? (
          <p>No books saved yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Cover</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th style={{ minWidth: 140 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>
                    {b.image ? (
                      <img src={b.image} alt={b.name} className="thumb" />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>{b.name}</td>
                  <td>{b.categoryName}</td>
                 <td>{b.price}</td>

                  <td>
                    <button onClick={() => editBook(b.id)}>Update</button>
                    <button className="btn-delete" onClick={() => deleteBook(b.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
