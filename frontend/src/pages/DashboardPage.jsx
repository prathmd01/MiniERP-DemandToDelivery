import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productService, inventoryService } from '../services';

const DashboardPage = () => {
  const [stats, setStats] = useState({ products: 0, inventory: 0, totalOnHand: 0 });

  useEffect(() => {
    const load = async () => {
      try {
        const [productsRes, inventoryRes] = await Promise.all([
          productService.getAll(),
          inventoryService.getAll(),
        ]);
        const inventories = inventoryRes.data.data;
        setStats({
          products: productsRes.data.data.length,
          inventory: inventories.length,
          totalOnHand: inventories.reduce((sum, inv) => sum + inv.onHandQty, 0),
        });
      } catch (err) {
        console.error('Failed to load dashboard stats', err);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{stats.products}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-500">Inventory Records</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{stats.inventory}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-500">Total On-Hand Qty</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{stats.totalOnHand}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="flex gap-3">
          <Link to="/products" className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
            Manage Products
          </Link>
          <Link to="/inventory" className="px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700">
            Manage Inventory
          </Link>
          <Link to="/stock-ledger" className="px-4 py-2 bg-purple-600 text-white text-sm rounded hover:bg-purple-700">
            View Stock Ledger
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
