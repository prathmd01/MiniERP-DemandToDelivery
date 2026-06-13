import { useEffect, useState } from 'react';
import { productService } from '../services';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    salesPrice: '',
    costPrice: '',
    procurementStrategy: 'MTS',
    procurementType: 'BUY',
  });
  const [error, setError] = useState('');

  const loadProducts = async () => {
    try {
      const { data } = await productService.getAll();
      setProducts(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProducts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await productService.create({
        ...form,
        salesPrice: Number(form.salesPrice),
        costPrice: Number(form.costPrice),
      });
      setForm({ name: '', salesPrice: '', costPrice: '', procurementStrategy: 'MTS', procurementType: 'BUY' });
      setShowForm(false);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create product');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await productService.delete(id);
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Add Product'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded border border-red-200">{error}</div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg border border-gray-200 mb-6 grid grid-cols-2 gap-4">
          <input
            placeholder="Product Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border rounded"
            required
          />
          <input
            placeholder="Sales Price"
            type="number"
            step="0.01"
            value={form.salesPrice}
            onChange={(e) => setForm({ ...form, salesPrice: e.target.value })}
            className="px-3 py-2 border rounded"
            required
          />
          <input
            placeholder="Cost Price"
            type="number"
            step="0.01"
            value={form.costPrice}
            onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
            className="px-3 py-2 border rounded"
            required
          />
          <select
            value={form.procurementStrategy}
            onChange={(e) => setForm({ ...form, procurementStrategy: e.target.value })}
            className="px-3 py-2 border rounded"
          >
            <option value="MTS">MTS</option>
            <option value="MTO">MTO</option>
          </select>
          <button type="submit" className="col-span-2 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Create Product
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">ID</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Sales Price</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Cost Price</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Strategy</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">{p.id}</td>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3">₹{p.salesPrice.toFixed(2)}</td>
                  <td className="px-4 py-3">₹{p.costPrice.toFixed(2)}</td>
                  <td className="px-4 py-3">{p.procurementStrategy}</td>
                  <td className="px-4 py-3">{p.procurementType}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-red-600 hover:underline text-xs"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-gray-400">No products found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
