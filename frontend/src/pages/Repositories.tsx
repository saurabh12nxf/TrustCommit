import React, { useEffect, useState } from 'react';
import { FolderIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { apiService } from '../services/apiService';
import LoadingSpinner from '../components/UI/LoadingSpinner';

interface Repository {
  id: string;
  name: string;
  url: string;
  trustScore: number;
  totalCommits: number;
  verifiedCommits: number;
  lastScan: string | null;
}

const Repositories: React.FC = () => {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadRepositories();
  }, []);

  const loadRepositories = async () => {
    try {
      const data = await apiService.getRepositories();
      setRepositories(data.repositories);
    } catch (error) {
      console.error('Failed to load repositories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTrustScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getTrustScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
    if (score >= 50) return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
    return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 dark:text-gray-100 sm:truncate sm:text-3xl sm:tracking-tight">
            Repositories
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            All scanned repositories and their trust scores
          </p>
        </div>
      </div>

      {repositories.length === 0 ? (
        <div className="text-center py-12">
          <FolderIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
            No repositories scanned yet
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Start by scanning your first repository to see trust scores and verification data.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {repositories.map((repo) => (
            <div key={repo.id} className="card p-6">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <FolderIcon className="h-8 w-8 text-gray-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 truncate">
                    {repo.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {repo.url.startsWith('local://') ? 'Local Repository' : 'GitHub Repository'}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Trust Score</span>
                  <div className="flex items-center space-x-2">
                    {getTrustScoreIcon(repo.trustScore)}
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTrustScoreColor(repo.trustScore)}`}>
                      {repo.trustScore.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Total Commits</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {repo.totalCommits}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Verified Commits</span>
                  <span className="text-sm font-medium text-green-600">
                    {repo.verifiedCommits}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Last Scan</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {repo.lastScan ? new Date(repo.lastScan).toLocaleDateString() : 'Never'}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      repo.trustScore >= 80 ? 'bg-green-500' :
                      repo.trustScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.max(repo.trustScore, 5)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Repositories;