import React, { useState } from "react";
import { Menu, Bell, User, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router";

const Navbar: React.FC = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="bg-white shadow-sm h-16 fixed top-0 left-0 right-0 z-10 md:hidden">
      <div className="max-w-full mx-auto px-4 h-full flex items-center justify-between">
        <div className="flex items-center">
            <button
              className="md:hidden mr-4 text-gray-600 hover:text-gray-900"
              onClick={() =>
                document
                  .querySelector(".sidebar")
                  ?.classList.toggle("-translate-x-full")
              }
            >
              <Menu size={24} />
            </button>


          <Link to="/" className="flex items-center">
            <div className="h-8 w-8 rounded-md bg-primary-600 flex items-center justify-center mr-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-white w-5 h-5"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" />
                <line x1="15" y1="9" x2="15.01" y2="9" />
              </svg>
            </div>
            <span className="text-lg font-semibold text-gray-900">
              Pink Admin
            </span>
          </Link>
        </div>

      </div>
    </header>
  );
};

export default Navbar;
