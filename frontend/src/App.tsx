import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { useAuthStore } from './store/authStore';
import { StatusToggle } from './components/employee/StatusToggle';
import { TimeClock } from './components/employee/TimeClock';
import { LeaveApplicationForm } from './components/employee/LeaveApplicationForm';

const EmployeeDashboard = () => {
  const user = useAuthStore(s => s.user);
  return (
    <DashboardLayout userRole="Employee" userName={user?.name || "Employee"}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          <StatusToggle />
          <TimeClock />
          <div className="md:col-span-2">
            {/* We can add a recent activity or upcoming leaves widget here later */}
            <div className="glass rounded-3xl p-8 border border-white/20 shadow-xl h-48 flex items-center justify-center">
              <p className="text-slate-400 font-medium">Recent Activity feed coming soon...</p>
            </div>
          </div>
        </div>
        <div className="lg:col-span-1 h-full min-h-[500px]">
          <LeaveApplicationForm />
        </div>
      </div>
    </DashboardLayout>
  );
};

import { EmployeeStatusGrid } from './components/manager/EmployeeStatusGrid';
import { LeaveApprovalQueue } from './components/manager/LeaveApprovalQueue';
import { EmployeeModal } from './components/manager/EmployeeModal';
import { DepartmentManager } from './components/manager/DepartmentManager';
import { LeaveTypeManager } from './components/manager/LeaveTypeManager';
import { OrganizationSetup } from './components/manager/OrganizationSetup';
import { GlobalAdminDashboard } from './components/manager/GlobalAdminDashboard';

const ManagerDashboard = () => {
  const user = useAuthStore(s => s.user);
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleOpenModal = (emp?: any) => {
    setSelectedEmployee(emp || null);
    setIsEmployeeModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedEmployee(null);
    setIsEmployeeModalOpen(false);
  };

  const isGlobalAdmin = user?.email === 'admin@ems.com';
  const hasOrganization = !!user?.organization;

  return (
    <DashboardLayout
      userRole={user?.role || "Manager"}
      userName={user?.name || "Manager"}
      onAddEmployee={hasOrganization && !isGlobalAdmin ? () => handleOpenModal() : undefined}
    >
      {hasOrganization ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2 h-full">
              <EmployeeStatusGrid key={refreshTrigger} onEdit={(emp) => handleOpenModal(emp)} />
            </div>
            <div className="lg:col-span-1 h-full min-h-[500px]">
              <LeaveApprovalQueue />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 border-t border-slate-200/50 pt-8">
            <div className="h-full min-h-[400px]">
              <DepartmentManager orgId={user.organization.id} />
            </div>
            <div className="h-full min-h-[400px]">
              <LeaveTypeManager orgId={user.organization.id} />
            </div>
          </div>
        </>
      ) : isGlobalAdmin ? (
        <GlobalAdminDashboard />
      ) : (
        <div className="flex items-center justify-center pt-10">
          <OrganizationSetup onSuccess={() => setRefreshTrigger(prev => prev + 1)} />
        </div>
      )}

      <EmployeeModal
        isOpen={isEmployeeModalOpen}
        onClose={handleCloseModal}
        onSuccess={() => setRefreshTrigger(prev => prev + 1)}
        employee={selectedEmployee}
      />
    </DashboardLayout>
  );
};


import { authService } from './services/auth';

const Login = () => {
  const login = useAuthStore(s => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Backend expects 'username' (which is the email here) and 'password'
      const data = await authService.login(email, password);
      // data: { access_token, token_type, user: {id, name, email, role, current_status} }
      login(data.user, data.access_token);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to login. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="glass max-w-md w-full p-8 rounded-3xl animate-slide-up">
        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center shadow-xl shadow-primary-500/30 mx-auto mb-6">
          <span className="text-white font-bold text-3xl tracking-tighter">EMS</span>
        </div>
        <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">Welcome Back</h1>
        <p className="text-center text-slate-500 mb-8">Sign in to your remote workspace</p>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-6 text-sm text-center border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-colors shadow-lg shadow-slate-900/20 disabled:opacity-50"
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}

// Protected Route Component
const getRoleHomePath = (user?: any) => {
  if (!user) return '/login';

  // 1. Force Password Change intercept
  if (user.requires_password_change) {
    return '/force-password-change';
  }

  const r = user.role?.toLowerCase() || '';
  const isManager = r === 'admin' || r === 'manager';

  if (isManager) return '/manager';
  return '/employee';
};

const ProtectedRoute = ({ children, allowedRoles, requireOrg = true }: { children: React.ReactNode, allowedRoles: string[], requireOrg?: boolean }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (user?.requires_password_change) {
    return <Navigate to="/force-password-change" replace />;
  }

  const userRole = user?.role?.toLowerCase() || '';
  const hasAccess = allowedRoles.some(role => role.toLowerCase() === userRole);

  if (!hasAccess) {
    return <Navigate to={getRoleHomePath(user)} replace />;
  }

  // We now let ManagerDashboard handle the "no organization" state
  // if (requireOrg && !user?.organization && (userRole === 'manager' || (userRole === 'admin' && user?.email !== 'admin@ems.com'))) {
  //   return <Navigate to="/onboarding" replace />;
  // }

  return <>{children}</>;
};

import { ForcePasswordChange } from './pages/employee/ForcePasswordChange';

function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={
          isAuthenticated
            ? <Navigate to={getRoleHomePath(user)} replace />
            : <Login />
        } />

        {/* Special Flows */}
        <Route path="/force-password-change" element={
          isAuthenticated && user?.requires_password_change
            ? <ForcePasswordChange />
            : <Navigate to={getRoleHomePath(user)} replace />
        } />

        {/* Dashboards */}
        <Route path="/employee" element={
          <ProtectedRoute allowedRoles={['employee', 'manager', 'admin']}>
            <EmployeeDashboard />
          </ProtectedRoute>
        } />
        <Route path="/manager" element={
          <ProtectedRoute allowedRoles={['manager', 'admin']} requireOrg={true}>
            <ManagerDashboard />
          </ProtectedRoute>
        } />

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
