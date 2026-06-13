import { useEffect, useState } from 'react';
import { inventoryService, productService } from '../services';

const InventoryPage = () => {
  const [inventories, setInventories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [reserveQty, setReserveQty] = useState({});
  const [form, setForm] = useState({ productId: '', onHandQty: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      const [invRes, prodRes] = await Promise.all([
        inventoryService.getAll(),
        productService.getAll(),
      ]);
      setInventories(invRes.data.data);
      setProducts(prodRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await inventoryService.create({
        productId: Number(form.productId),
        onHandQty: Number(form.onHandQty),
      });
      setForm({ productId: '', onHandQty: '' });
      setShowForm(false);
      setSuccess('Inventory created successfully');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create inventory');
    }
  };

  const handleReserve = async (id) => {
    const qty = Number(reserveQty[id]);
    if (!qty || qty <= 0) {
      setError('Enter a valid quantity to reserve');
      return;
    }
    setError('');
    setSuccess('');
    try {
      const { data } = await inventoryService.reserve(id, qty);
      setSuccess(`Reserved ${qty} units. Free to use: ${data.data.freeToUseQty}`);
      setReserveQty({ ...reserveQty, [id]: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reserve stock');
    }
  };

  const handleRelease = async (id) => {
    const qty = Number(reserveQty[id]);
    if (!qty || qty <= 0) {
      setError('Enter a valid quantity to release');
      return;
    }
    setError('');
    setSuccess('');
    try {
      const { data } = await inventoryService.release(id, qty);
      setSuccess(`Released ${qty} units. Free to use: ${data.data.freeToUseQty}`);
      setReserveQty({ ...reserveQty, [id]: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to release stock');
    }
  };

  const productsWithoutInventory = products.filter(
    (p) => !inventories.some((inv) => inv.productId === p.id)
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Inventory</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Create Inventory'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded border border-red-200">{error}</div>
      )}
      {success && (
        <div className="mb-4 p-3 bg-green-50 text-green-600 text-sm rounded border border-green-200">{success}</div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-4 rounded-lg border border-gray-200 mb-6 flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm text-gray-600 mb-1">Product</label>
            <select
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              className="w-full px-3 py-2 border rounded"
              required
            >
              <option value="">Select product</option>
              {productsWithoutInventory.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="w-40">
            <label className="block text-sm text-gray-600 mb-1">On-Hand Qty</label>
            <input
              type="number"
              value={form.onHandQty}
              onChange={(e) => setForm({ ...form, onHandQty: e.target.value })}
              className="w-full px-3 py-2 border rounded"
              required
              min="0"
            />
          </div>
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Create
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
                <th className="text-left px-4 py-3 font-medium text-gray-600">Product</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">On Hand</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Reserved</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Free to Use</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventories.map((inv) => (
                <tr key={inv.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{inv.productName}</td>
                  <td className="px-4 py-3">{inv.onHandQty}</td>
                  <td className="px-4 py-3 text-orange-600 font-medium">{inv.reservedQty}</td>
                  <td className="px-4 py-3 text-green-600 font-medium">{inv.freeToUseQty}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        placeholder="Qty"
                        value={reserveQty[inv.id] || ''}
                        onChange={(e) => setReserveQty({ ...reserveQty, [inv.id]: e.target.value })}
                        className="w-20 px-2 py-1 border rounded text-xs"
                        min="1"
                      />
                      <button
                        onClick={() => handleReserve(inv.id)}
                        className="px-2 py-1 bg-orange-500 text-white text-xs rounded hover:bg-orange-600"
                      >
                        Reserve
                      </button>
                      <button
                        onClick={() => handleRelease(inv.id)}
                        className="px-2 py-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600"
                      >
                        Release
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {inventories.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-gray-400">No inventory records</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
