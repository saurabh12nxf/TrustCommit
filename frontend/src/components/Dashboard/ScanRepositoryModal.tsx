import React, { useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { XMarkIcon, FolderIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';
import { apiService } from '../../services/apiService';
import LoadingSpinner from '../UI/LoadingSpinner';

interface ScanRepositoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanComplete: () => void;
}

const ScanRepositoryModal: React.FC<ScanRepositoryModalProps> = ({
  isOpen,
  onClose,
  onScanComplete,
}) => {
  const [scanType, setScanType] = useState<'local' | 'github'>('local');
  const [formData, setFormData] = useState({
    repoPath: '',
    repoName: '',
    githubUrl: '',
  });
  const [isScanning, setIsScanning] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsScanning(true);

    try {
      if (scanType === 'local') {
        await apiService.scanRepository(formData.repoPath, formData.repoName);
        toast.success('Local repository scanned successfully!');
      } else {
        const repoName = formData.githubUrl.split('/').pop()?.replace('.git', '') || 'unknown';
        await apiService.scanGithubRepository(formData.githubUrl, repoName);
        toast.success('GitHub repository scanned successfully!');
      }
      
      onScanComplete();
      onClose();
      
      // Reset form
      setFormData({
        repoPath: '',
        repoName: '',
        githubUrl: '',
      });
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Scan failed');
    } finally {
      setIsScanning(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-dark-800 p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between mb-4">
                  <Dialog.Title className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    Scan Repository
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                {/* Scan Type Selector */}
                <div className="mb-6">
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={() => setScanType('local')}
                      className={`flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md border ${
                        scanType === 'local'
                          ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300'
                          : 'bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <FolderIcon className="h-5 w-5 mr-2" />
                      Local Repository
                    </button>
                    <button
                      type="button"
                      onClick={() => setScanType('github')}
                      className={`flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md border ${
                        scanType === 'github'
                          ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300'
                          : 'bg-white dark:bg-dark-700 border-gray-300 dark:border-dark-600 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <GlobeAltIcon className="h-5 w-5 mr-2" />
                      GitHub Repository
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {scanType === 'local' ? (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Repository Path
                        </label>
                        <input
                          type="text"
                          name="repoPath"
                          required
                          className="input"
                          placeholder="/path/to/your/repository"
                          value={formData.repoPath}
                          onChange={handleChange}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Repository Name
                        </label>
                        <input
                          type="text"
                          name="repoName"
                          required
                          className="input"
                          placeholder="my-project"
                          value={formData.repoName}
                          onChange={handleChange}
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        GitHub URL
                      </label>
                      <input
                        type="url"
                        name="githubUrl"
                        required
                        className="input"
                        placeholder="https://github.com/username/repository"
                        value={formData.githubUrl}
                        onChange={handleChange}
                      />
                    </div>
                  )}

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-secondary"
                      disabled={isScanning}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                      disabled={isScanning}
                    >
                      {isScanning ? (
                        <>
                          <LoadingSpinner size="sm" className="mr-2" />
                          Scanning...
                        </>
                      ) : (
                        'Start Scan'
                      )}
                    </button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ScanRepositoryModal;