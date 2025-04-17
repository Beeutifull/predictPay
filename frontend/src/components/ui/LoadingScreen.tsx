import { FC } from 'react';

const LoadingScreen: FC = () => {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
        <h2 className="mt-4 text-xl font-medium text-gray-800">Loading...</h2>
      </div>
    </div>
  );
};

export default LoadingScreen;
