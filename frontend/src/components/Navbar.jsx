
import { Bell, LogOut, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="sticky top-0 z-20 flex items-center justify-between bg-white px-6 py-4 shadow-sm">

      <div>
        <h2 className="text-xl font-bold text-gray-800">
          Furniture Management
        </h2>

        <p className="text-sm text-gray-500">
          Manage your furniture inventory
        </p>
      </div>

      <div className="flex items-center gap-5">

        {/* <div className="flex items-center bg-gray-100 px-3 py-2 rounded-lg">
          <Search size={18} className="text-gray-500" />

          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none ml-2 w-32"
          />
        </div> */}

        <Bell className="text-gray-600" />

        <div className="flex items-center gap-2">
          <div className="bg-blue-100 p-2 rounded-full">
            <User className="text-blue-600" size={20} />
          </div>

          <div>
            <p className="font-semibold text-sm">{user?.name}</p>
            <p className="text-xs text-gray-500">@{user?.username}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
        >
          <LogOut size={18} />
          Log out
        </button>

      </div>

    </div>
  );
}

export default Navbar;
