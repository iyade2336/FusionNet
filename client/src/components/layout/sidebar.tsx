import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { ShoppingBag, Package, UserCircle, Bell, Home } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";

export default function Sidebar() {
  const [location] = useLocation();

  const { data: notifications } = useQuery({
    queryKey: ["/api/notifications"],
  });

  const unreadCount = notifications?.filter((n: any) => !n.read).length || 0;

  const navigation = [
    {
      name: "Dashboard",
      href: "/",
      icon: Home,
      current: location === "/",
      testId: "link-dashboard"
    },
    {
      name: "Browse Services",
      href: "/services",
      icon: ShoppingBag,
      current: location === "/services",
      testId: "link-services"
    },
    {
      name: "My Orders",
      href: "/orders",
      icon: Package,
      current: location === "/orders",
      testId: "link-orders"
    },
    {
      name: "Profile",
      href: "/profile",
      icon: UserCircle,
      current: location === "/profile",
      testId: "link-profile"
    },
    {
      name: "Notifications",
      href: "/notifications",
      icon: Bell,
      current: location === "/notifications",
      count: unreadCount,
      testId: "link-notifications"
    },
  ];

  return (
    <aside className="w-64 bg-white shadow-sm min-h-screen border-r border-gray-200">
      <nav className="mt-8 px-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <Link href={item.href}>
                  <div
                    className={cn(
                      "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer",
                      item.current
                        ? "bg-secondary bg-opacity-10 text-secondary"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                    data-testid={item.testId}
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {item.name}
                    {item.count > 0 && (
                      <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full ml-auto">
                        {item.count}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
