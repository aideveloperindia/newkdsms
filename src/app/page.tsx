'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { DEMO_ROLES, getDemoNegativesForRole } from '@/lib/demoData';
import NestedNegativePerformers from '@/components/dashboard/NestedNegativePerformers';

export default function Home() {
  const router = useRouter();
  const managementNegatives = getDemoNegativesForRole('management', 'Management User');

  const selectRole = (role: (typeof DEMO_ROLES)[number]) => {
    localStorage.setItem(
      'user',
      JSON.stringify({
        name: role.name,
        role: role.role,
        zone: role.zone,
      })
    );
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <nav className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <Image src="/logo.png" alt="KDSMS Logo" width={50} height={50} className="mr-2" />
            <span className="text-xl font-bold text-blue-600">KDSMS</span>
          </div>
          <span className="text-sm font-medium text-green-700 bg-green-50 px-3 py-1 rounded-full">
            Demo Mode — No login required
          </span>
        </div>
      </nav>

      <main className="flex-grow container mx-auto px-4 py-10 space-y-10">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Karimnagar Dairy Sales Management System
          </h1>
          <p className="text-lg text-gray-600">
            Select a role below to view the dashboard and negative performers.
            No OTP or password needed.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Role</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DEMO_ROLES.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => selectRole(role)}
                className="text-left bg-white rounded-lg shadow-md p-5 border border-gray-100 hover:border-blue-400 hover:shadow-lg transition-all"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-600 mb-1">
                  {role.role.replace('_', ' ')}
                </p>
                <p className="text-lg font-bold text-gray-900">{role.name}</p>
                {role.zone && (
                  <p className="text-sm text-gray-500 mt-1">Zone: {role.zone}</p>
                )}
                <p className="text-sm text-gray-600 mt-3">{role.description}</p>
                <p className="text-sm font-medium text-blue-600 mt-4">Open dashboard →</p>
              </button>
            ))}
          </div>
        </div>

        <NestedNegativePerformers
          negativeZonalManagers={managementNegatives.negativeZonalManagers}
          startLevel="zonal_managers"
        />
        <p className="text-sm text-gray-500 mt-3 text-center">
          Click ZM → Executive → Agent to drill down. Example: ZM 3 → Executive 16 → Agent 6
        </p>
      </main>

      <footer className="bg-gray-800 text-white py-6">
        <div className="container mx-auto px-4 text-center text-gray-300 text-sm">
          <p>&copy; {new Date().getFullYear()} KDSMS. Demo mode.</p>
        </div>
      </footer>
    </div>
  );
}
