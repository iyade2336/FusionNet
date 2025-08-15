import { Card, CardContent } from "@/components/ui/card";
import { Package, DollarSign, Users, CheckCircle } from "lucide-react";

interface StatsCardsProps {
  stats: {
    totalOrders: number;
    totalRevenue: string;
    activeUsers: number;
    successRate: number;
  };
}

export default function StatsCards({ stats }: StatsCardsProps) {
  const statsData = [
    {
      title: "Total Orders",
      value: stats.totalOrders.toLocaleString(),
      change: "+12% from last month",
      icon: Package,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      testId: "stat-total-orders"
    },
    {
      title: "Revenue",
      value: `$${parseFloat(stats.totalRevenue).toLocaleString()}`,
      change: "+8% from last month",
      icon: DollarSign,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      testId: "stat-revenue"
    },
    {
      title: "Active Users",
      value: stats.activeUsers.toLocaleString(),
      change: "+15% from last month",
      icon: Users,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      testId: "stat-active-users"
    },
    {
      title: "Success Rate",
      value: `${stats.successRate}%`,
      change: "+2% from last month",
      icon: CheckCircle,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
      testId: "stat-success-rate"
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statsData.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} data-testid={stat.testId}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900" data-testid={`text-${stat.testId}-value`}>
                    {stat.value}
                  </p>
                  <p className="text-sm text-green-600">{stat.change}</p>
                </div>
                <div className={`w-12 h-12 ${stat.iconBg} rounded-lg flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
