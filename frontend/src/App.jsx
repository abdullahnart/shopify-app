
import React, { useState } from 'react';

function App() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    quantity: '',
    image: null
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', form.title);
    data.append('description', form.description);
    data.append('price', form.price);

  data.append('quantity', form.quantity);
  if (form.image) data.append('image', form.image);

  const res = await fetch('http://localhost:4002/api/products', {
      method: 'POST',
      body: data
    });
    const result = await res.json();
    setMessage(result.message || 'Product submitted!');
  };

  return (
    <div style={{ maxWidth: 500, margin: '2rem auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
      <h2>Add Product</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Title</label><br />
          <input name="title" value={form.title} onChange={handleChange} required />
        </div>
        <div>
          <label>Description</label><br />
          <textarea name="description" value={form.description} onChange={handleChange} required />
        </div>
        <div>
          <label>Price</label><br />
          <input name="price" type="number" value={form.price} onChange={handleChange} required />
        </div>
        <div>
          <label>Image</label><br />
          <input name="image" type="file" accept="image/*" onChange={handleChange} />
        </div>
        <button type="submit" style={{ marginTop: 16 }}>Add Product</button>
      </form>
      {message && <p style={{ color: 'green' }}>{message}</p>}
    </div>
  );
}

export default App;
