import { Card } from "@/ui-components/card";
import { Text } from "@/ui-components/text";
import { Heading } from "@/ui-components/heading";

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div className="text-center py-8">
        <Heading level={1} className="text-3xl font-bold text-gray-900 mb-4">
          Admin Dashboard
        </Heading>
        <Text className="text-lg text-gray-600">
          Manage users, content, and system settings
        </Text>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                />
              </svg>
            </div>
            <div>
              <Heading level={3} className="font-semibold text-gray-900">
                User Management
              </Heading>
              <Text className="text-sm text-gray-600">
                Manage user accounts and permissions
              </Text>
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <div>
              <Heading level={3} className="font-semibold text-gray-900">
                Content Management
              </Heading>
              <Text className="text-sm text-gray-600">
                Manage spiritual content and resources
              </Text>
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <Heading level={3} className="font-semibold text-gray-900">
                Reports & Analytics
              </Heading>
              <Text className="text-sm text-gray-600">
                View usage statistics and insights
              </Text>
            </div>
          </div>
        </Card>
      </div>

      <div className="text-center">
        <Text className="text-gray-500">
          Admin functionality is currently under development.
        </Text>
      </div>
    </div>
  );
}
