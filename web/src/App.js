import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/auth';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
const queryClient = new QueryClient();
function App() {
    const { user, checkAuth } = useAuthStore();
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        const initAuth = async () => {
            try {
                await checkAuth();
            }
            catch (error) {
                console.error('Auth initialization failed:', error);
            }
            finally {
                setIsLoading(false);
            }
        };
        initAuth();
    }, [checkAuth]);
    if (isLoading) {
        return (_jsx("div", { className: "min-h-screen bg-gray-50 flex items-center justify-center", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" }), _jsx("p", { className: "text-gray-600 font-semibold", children: "Loading..." })] }) }));
    }
    return (_jsx(QueryClientProvider, { client: queryClient, children: _jsxs("div", { className: "min-h-screen bg-gray-50", children: [!user ? _jsx(LoginPage, {}) : _jsx(Dashboard, {}), _jsx(Toaster, {})] }) }));
}
export default App;
