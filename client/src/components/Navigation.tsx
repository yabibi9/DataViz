import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Target, Menu, X } from "lucide-react";
import NotificationBadge from "./NotificationBadge";

export default function Navigation() {
  const [location] = useLocation();
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const navigationItems = [
    { path: "/", label: "Dashboard", id: "dashboard" },
    { path: "/marketplace", label: "Marketplace", id: "marketplace" },
    { path: "/analytics", label: "Risk Analytics", id: "analytics" },
    { path: "/portfolio", label: "Portfolio", id: "portfolio" },
  ];

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                <Target size={20} className="text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">AfroRisk Solutions</h1>
            </div>
            <div className="hidden md:ml-10 md:flex md:space-x-8">
              {navigationItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.path}
                  className={`px-1 pb-4 pt-1 text-sm font-medium border-b-2 transition-colors ${
                    isActive(item.path)
                      ? "text-blue-600 border-blue-600"
                      : "text-gray-500 hover:text-gray-700 border-transparent"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <NotificationBadge />
            <div className="hidden md:flex items-center space-x-3">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-700">John Investor</div>
                <div className="text-xs text-gray-500">Premium Member</div>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">JI</span>
              </div>
            </div>
            
            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="text-gray-500 hover:text-gray-700 p-2"
              >
                {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {showMobileMenu && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="space-y-1">
              {navigationItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.path}
                  onClick={() => setShowMobileMenu(false)}
                  className={`block px-3 py-2 text-base font-medium rounded-md transition-colors ${
                    isActive(item.path)
                      ? "text-blue-600 bg-blue-50"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
