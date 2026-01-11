import React from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { StatisticsView } from '../components/admin';

const AdminDashboard = () => {
  const navItems = [
    {
      id: 'statistics',
      label: 'Statisztika',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z" />
        </svg>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Statisztika"
      activeView="statistics"
      onViewChange={() => {}}
      navItems={navItems}
    >
      <StatisticsView />
    </DashboardLayout>
  );
};

export default AdminDashboard;
