import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useAuthStore } from '../store/auth';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiArrowRight, FiTool } from 'react-icons/fi';
export default function LoginPage() {
    const [email, setEmail] = useState('admin@fieldops.com');
    const [password, setPassword] = useState('password123');
    const [loading, setLoading] = useState(false);
    const login = useAuthStore((state) => state.login);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(email, password, '');
            toast.success('Login successful');
        }
        catch (error) {
            toast.error(error?.message || 'Login failed');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("div", { className: "min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4", children: [_jsxs("div", { className: "absolute inset-0 overflow-hidden", children: [_jsx("div", { className: "absolute top-40 right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" }), _jsx("div", { className: "absolute top-0 left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" })] }), _jsxs("div", { className: "relative w-full max-w-md", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsx("div", { className: "inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl mb-4 shadow-lg", children: _jsx(FiTool, { className: "w-8 h-8 text-white" }) }), _jsx("h1", { className: "text-4xl font-bold text-white mb-2", children: "FieldOps" }), _jsx("p", { className: "text-blue-200", children: "Construction Operations Management" })] }), _jsxs("div", { className: "bg-white bg-opacity-95 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white border-opacity-20", children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900 mb-6", children: "Sign In" }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Email Address" }), _jsxs("div", { className: "relative", children: [_jsx(FiMail, { className: "absolute left-4 top-3.5 text-gray-400 w-5 h-5" }), _jsx("input", { type: "email", value: email, onChange: (e) => setEmail(e.target.value), className: "w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition", placeholder: "admin@fieldops.com", required: true })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx(FiLock, { className: "absolute left-4 top-3.5 text-gray-400 w-5 h-5" }), _jsx("input", { type: "password", value: password, onChange: (e) => setPassword(e.target.value), className: "w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", required: true })] })] }), _jsx("button", { type: "submit", disabled: loading, className: "w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 rounded-lg transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl", children: loading ? (_jsxs(_Fragment, { children: [_jsx("div", { className: "animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" }), "Signing in..."] })) : (_jsxs(_Fragment, { children: ["Sign In", _jsx(FiArrowRight, { className: "w-5 h-5" })] })) })] }), _jsx("div", { className: "mt-6 pt-6 border-t border-gray-200", children: _jsxs("p", { className: "text-xs text-gray-600 text-center", children: ["Demo Account:", _jsx("br", {}), _jsx("span", { className: "font-semibold text-gray-900", children: "admin@fieldops.com" }), _jsx("br", {}), _jsx("span", { className: "font-semibold text-gray-900", children: "password123" })] }) })] }), _jsx("p", { className: "text-center text-gray-300 text-sm mt-6", children: "\u00A9 2024 FieldOps. All rights reserved." })] }), _jsx("style", { children: `
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      ` })] }));
}
