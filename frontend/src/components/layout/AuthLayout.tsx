import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-2">
      {/* Left side - Form */}
      <div className="flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">PredictPay</h1>
            <p className="mt-2 text-gray-600">AI-powered cash flow management for your business</p>
          </div>

          <Outlet />
        </div>
      </div>

      {/* Right side - Image/Info */}
      <div className="hidden md:block">
        <div className="flex h-full flex-col bg-primary-600 p-8 text-white">
          <div className="mb-auto">
            <h2 className="text-3xl font-bold">Take control of your cash flow</h2>
            <p className="mt-4 text-primary-100">
              PredictPay uses AI to forecast when your clients will pay, helping you make better
              financial decisions.
            </p>

            <ul className="mt-10 space-y-4">
              <li className="flex items-start">
                <svg
                  className="mr-3 h-6 w-6 flex-shrink-0 text-primary-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>Accurate payment predictions</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-3 h-6 w-6 flex-shrink-0 text-primary-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>Automated payment reminders</span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-3 h-6 w-6 flex-shrink-0 text-primary-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>Cash flow forecasting</span>
              </li>
            </ul>
          </div>

          <div className="mt-auto text-sm text-primary-200">
            <p>© {new Date().getFullYear()} PredictPay. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
