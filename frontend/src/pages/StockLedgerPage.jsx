import { useEffect, useState } from 'react';
import { stockLedgerService } from '../services';

const StockLedgerPage = () => {
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const loadLedger = async () => {
    try {
      const params = filter ? { movementType: filter } : {};
      const { data } = await stockLedgerService.getAll(params);
      setLedger(data.data);
    } catch (err) {
      console.error('Failed to load ledger', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLedger(); }, [filter]);

  const movementColors = {
    PURCHASE_IN: 'text-green-600 bg-green-50',
    SALE_OUT: 'text-red-600 bg-red-50',
    RESERVE: 'text-orange-600 bg-orange-50',
    UNRESERVE: 'text-blue-600 bg-blue-50',
    MANUFACTURING_CONSUME: 'text-purple-600 bg-purple-50',
    MANUFACTURING_PRODUCE: 'text-indigo-600 bg-indigo-50',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Stock Ledger</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 border rounded text-sm"
        >
          <option value="">All Movements</option>
          <option value="PURCHASE_IN">Purchase In</option>
          <option value="SALE_OUT">Sale Out</option>
          <option value="RESERVE">Reserve</option>
          <option value="UNRESERVE">Unreserve</option>
          <option value="MANUFACTURING_CONSUME">Mfg Consume</option>
          <option value="MANUFACTURING_PRODUCE">Mfg Produce</option>
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Product</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Movement</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Quantity</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Reference</th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((entry) => (
                <tr key={entry.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(entry.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium">{entry.productName}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${movementColors[entry.movementType] || ''}`}>
                      {entry.movementType}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">{entry.quantity}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{entry.referenceId || '-'}</td>
                </tr>
              ))}
              {ledger.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-gray-400">No ledger entries</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StockLedgerPage;
