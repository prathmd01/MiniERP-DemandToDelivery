import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/products', label: 'Products' },
  { to: '/inventory', label: 'Inventory' },
  { to: '/stock-ledger', label: 'Stock Ledger' },
];

const Sidebar = () => {
  return (
    <aside className="w-56 bg-slate-800 text-white min-h-screen p-4">
      <div className="mb-8">
        <h1 className="text-lg font-bold">Odoo ERP</h1>
        <p className="text-xs text-slate-400">Inventory System</p>
      </div>
      <nav className="space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `block px-3 py-2 rounded text-sm ${
                isActive ? 'bg-slate-600 font-medium' : 'hover:bg-slate-700'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
