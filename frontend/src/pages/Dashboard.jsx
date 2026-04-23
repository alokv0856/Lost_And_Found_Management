import { useEffect, useState } from "react";
import axios from "axios";

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    itemName: "",
    description: "",
    type: "Lost",
    location: "",
    contactInfo: ""
  });
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("token");

  const fetchItems = async () => {
    const res = await axios.get("http://localhost:5000/api/items");
    setItems(res.data);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const addItem = async () => {
    await axios.post("http://localhost:5000/api/items", form, {
      headers: { Authorization: token }
    });
    fetchItems();
  };

  const deleteItem = async (id) => {
    await axios.delete(`http://localhost:5000/api/items/${id}`, {
      headers: { Authorization: token }
    });
    fetchItems();
  };

  const searchItem = async () => {
    const res = await axios.get(
      `http://localhost:5000/api/items/search?name=${search}`
    );
    setItems(res.data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <div>
      <h2>Dashboard</h2>

      {/* ADD ITEM */}
      <input placeholder="Item Name" onChange={e => setForm({...form, itemName: e.target.value})} />
      <input placeholder="Description" onChange={e => setForm({...form, description: e.target.value})} />
      <input placeholder="Location" onChange={e => setForm({...form, location: e.target.value})} />
      <input placeholder="Contact" onChange={e => setForm({...form, contactInfo: e.target.value})} />

      <select onChange={e => setForm({...form, type: e.target.value})}>
        <option value="Lost">Lost</option>
        <option value="Found">Found</option>
      </select>

      <button onClick={addItem}>Add Item</button>

      {/* SEARCH */}
      <input placeholder="Search item" onChange={e => setSearch(e.target.value)} />
      <button onClick={searchItem}>Search</button>

      {/* ITEMS */}
      <h3>Items</h3>
      {items.map(item => (
        <div key={item._id}>
          <b>{item.itemName}</b> - {item.type} - {item.location}
          <button onClick={() => deleteItem(item._id)}>Delete</button>
        </div>
      ))}

      <button onClick={logout}>Logout</button>
    </div>
  );
}