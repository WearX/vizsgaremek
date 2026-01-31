import React, { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { StatisticsView, OrdersView, StaffView } from '../components/admin';
import FloorPlanDesigner from '../components/admin/FloorPlanDesigner';


const RESTAURANT_LOCATION = 'Budapest, XIII. kerület';

const AdminDashboard = () => {
  const [activeView, setActiveView] = useState('statistics');

  // Navigation items with icons
  const navItems = [
    {
      id: 'statistics',
      label: 'Statisztika',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      id: 'orders',
      label: 'Rendelések',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      id: 'staff',
      label: 'Személyzet',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      id: 'floorplan',
      label: 'Alaprajz',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A2 2 0 013 15.447V4.553a2 2 0 011.553-1.944L9 4m0 16l6 3m-6-3V4m6 19l5.447-2.724A2 2 0 0021 18.447V7.553a2 2 0 00-1.553-1.944L15 4m0 19V4m0 0L9 1" />
        </svg>
      ),
    },
  ];

  // Get page title based on active view
  const getPageTitle = () => {
    switch (activeView) {
      case 'statistics':
        return 'Statisztika';
      case 'orders':
        return 'Rendelések';
      case 'staff':
        return 'Személyzet kezelése';
      case 'floorplan':
        return 'Étterem Alaprajz Tervező';
      default:
        return 'Statisztika';
    }
  };

  const getLocation = () => RESTAURANT_LOCATION;

  // Render active view
  const renderView = () => {
    switch (activeView) {
      case 'statistics':
        return <StatisticsView />;
      case 'orders':
        return <OrdersView />;
      case 'staff':
        return <StaffView />;
      case 'floorplan':
        return <FloorPlanDesigner />;
      default:
        return <StatisticsView />;
    }
  };

  return (
    <DashboardLayout
      title={getPageTitle()}
      location={getLocation()}
      activeView={activeView}
      onViewChange={setActiveView}
      navItems={navItems}
    >
      {renderView()}
    </DashboardLayout>
  );
};

export default AdminDashboard;
