import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { BarChart3, Package, Settings, Users, Home } from "lucide-react";
import { Link } from "wouter";

export default function AdminSidebar() {
  const [location] = useLocation();

  const navigation = [
    {
      name: "Dashboard",
      href: "/",
      icon: Home,
      current: location === "/",
      testId: "link-admin-dashboard-home"
    },
    {
      name: "Analytics",
      href: "/admin",
      icon: BarChart3,
      current: location === "/admin",
      testId: "link-admin-analytics"
    },
    {
      name: "Orders Management",
      href: "/admin/orders",
      icon: Package,
      current: location === "/admin/orders",
      testId: "link-admin-orders"
    },
    {
      name: "Services Management",
      href: "/admin/services",
      icon: Settings,
      current: location === "/admin/services",
      testId: "link-admin-services"
    },
    {
      name: "Users Management",
      href: "/admin/users",
      icon: Users,
      current: location === "/admin/users",
      testId: "link-admin-users"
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
                  <a
                    className={cn(
                      "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                      item.current
                        ? "bg-primary bg-opacity-10 text-primary"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                    data-testid={item.testId}
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {item.name}
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
