import React from 'react';
import { CheckCircleIcon, ClockIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

interface Scan {
  id: string;
  repository: string;
  status: string;
  trustScore: number;
  createdAt: string;
}

interface RecentScansTableProps {
  scans: Scan[];
}

const RecentScansTable: React.FC<RecentScansTableProps> = ({ scans }) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />;
      case 'failed':
        return <ExclamationCircleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="badge-success">Completed</span>;
      case 'pending':
        return <span className="badge-warning">Pending</span>;
      case 'failed':
        return <span className="badge-danger">Failed</span>;
      default:
        return <span className="badge-gray">Unknown</span>;
    }
  };

  const getTrustScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  if (scans.length === 0) {
    return (
      <div className="text-center py-8">
        <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
          No scans yet
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Start by scanning your first repository.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      <ul className="divide-y divide-gray-200 dark:divide-dark-700">
        {scans.map((scan) => (
          <li key={scan.id} className="py-4">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                {getStatusIcon(scan.status)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                  {scan.repository}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {new Date(scan.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex-shrink-0 text-right">
                <div className="flex items-center space-x-2">
                  {getStatusBadge(scan.status)}
                  {scan.status === 'completed' && (
                    <span className={`text-sm font-medium ${getTrustScoreColor(scan.trustScore)}`}>
                      {scan.trustScore}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RecentScansTable;