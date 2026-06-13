import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <div>
        <h2 className="text-lg font-semibold text-gray-800">ERP Control Panel</h2>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-sm text-right">
          <p className="font-medium text-gray-800">{user?.name}</p>
          <p className="text-gray-500 text-xs">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="px-3 py-1.5 text-sm bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
