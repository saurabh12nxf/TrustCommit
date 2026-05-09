import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FolderIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { apiService } from '../services/apiService';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import StatsCard from '../components/Dashboard/StatsCard';
import TrustScoreChart from '../components/Dashboard/TrustScoreChart';
import RecentScansTable from '../components/Dashboard/RecentScansTable';
import ScanRepositoryModal from '../components/Dashboard/ScanRepositoryModal';

interface DashboardStats {
  totalRepositories: number;
  totalCommits: number;
  verifiedCommits: number;
  trustScore: number;
  recentScans: Array<{
    id: string;
    repository: string;
    status: string;
    trustScore: number;
    createdAt: string;
  }>;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showScanModal, setShowScanModal] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.getDashboardStats();
      setStats(data);
    } catch (error: any) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
          Failed to load dashboard data
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Please try refreshing the page.
        </p>
        <div className="mt-6">
          <button
            onClick={loadDashboardData}
            className="btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 dark:text-gray-100 sm:truncate sm:text-3xl sm:tracking-tight">
            Dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Overview of your GPG signature verification status
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          <button
            onClick={() => setShowScanModal(true)}
            className="btn-primary"
          >
            Scan Repository
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Repositories"
          value={stats.totalRepositories}
          icon={FolderIcon}
          color="blue"
        />
        <StatsCard
          title="Total Commits"
          value={stats.totalCommits}
          icon={ClockIcon}
          color="gray"
        />
        <StatsCard
          title="Verified Commits"
          value={stats.verifiedCommits}
          icon={CheckCircleIcon}
          color="green"
        />
        <StatsCard
          title="Trust Score"
          value={`${stats.trustScore}%`}
          icon={CheckCircleIcon}
          color={stats.trustScore >= 80 ? 'green' : stats.trustScore >= 60 ? 'yellow' : 'red'}
        />
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Trust Score Chart */}
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
            Trust Score Trend
          </h3>
          <TrustScoreChart />
        </div>

        {/* Recent Scans */}
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
            Recent Scans
          </h3>
          <RecentScansTable scans={stats.recentScans} />
        </div>
      </div>

      {/* Scan Repository Modal */}
      {showScanModal && (
        <ScanRepositoryModal
          isOpen={showScanModal}
          onClose={() => setShowScanModal(false)}
          onScanComplete={loadDashboardData}
        />
      )}
    </div>
  );
};

export default Dashboard;