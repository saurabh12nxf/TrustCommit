import React, { useEffect, useState } from 'react';
import { UsersIcon, TrophyIcon } from '@heroicons/react/24/outline';
import { apiService } from '../services/apiService';
import LoadingSpinner from '../components/UI/LoadingSpinner';

interface Contributor {
  id: string;
  name: string;
  email: string;
  trustScore: number;
  _count: {
    commits: number;
  };
}

const Contributors: React.FC = () => {
  const [contributors, setContributors] = useState<Contributor[]>([]);
  const [repositories, setRepositories] = useState<any[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const repoData = await apiService.getRepositories();
      setRepositories(repoData.repositories);
      
      if (repoData.repositories.length > 0) {
        // Load contributors for the first repository
        const contributorData = await apiService.getContributors(repoData.repositories[0].id);
        setContributors(contributorData.contributors);
      }
    } catch (error) {
      console.error('Failed to load contributors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRepoChange = async (repoId: string) => {
    setSelectedRepo(repoId);
    if (repoId !== 'all') {
      try {
        const contributorData = await apiService.getContributors(repoId);
        setContributors(contributorData.contributors);
      } catch (error) {
        console.error('Failed to load contributors:', error);
      }
    }
  };

  const getTrustScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTrustBadgeColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 50) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `#${index + 1}`;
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
            Contributors
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Contributor trust scores and verification statistics
          </p>
        </div>
        
        {repositories.length > 0 && (
          <div className="mt-4 md:mt-0">
            <select
              value={selectedRepo}
              onChange={(e) => handleRepoChange(e.target.value)}
              className="input w-48"
            >
              <option value="all">All Repositories</option>
              {repositories.map((repo) => (
                <option key={repo.id} value={repo.id}>
                  {repo.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {contributors.length === 0 ? (
        <div className="text-center py-12">
          <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
            No contributors found
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Scan some repositories to see contributor trust scores and statistics.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Top Contributors */}
          <div className="card p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
              <TrophyIcon className="h-5 w-5 mr-2 text-yellow-500" />
              Top Contributors
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {contributors.slice(0, 3).map((contributor, index) => (
                <div key={contributor.id} className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="text-2xl mb-2">{getRankIcon(index)}</div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">{contributor.name}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{contributor.email}</p>
                  <div className={`mt-2 text-lg font-bold ${getTrustScoreColor(contributor.trustScore)}`}>
                    {contributor.trustScore.toFixed(1)}%
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {contributor._count.commits} commits
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* All Contributors Table */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                All Contributors ({contributors.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Contributor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Trust Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Commits
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                  {contributors.map((contributor, index) => (
                    <tr key={contributor.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {getRankIcon(index)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {contributor.name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {contributor.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTrustBadgeColor(contributor.trustScore)}`}>
                          {contributor.trustScore.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {contributor._count.commits}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contributors;