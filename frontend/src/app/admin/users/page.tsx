'use client';

import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { useAppDispatch } from '@/redux/hooks';
import { pushToast } from '@/redux/slices/uiSlice';

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const dispatch = useAppDispatch();
  const [users, setUsers] = useState<AdminUser[]>([]);

  const load = () => {
    api.get('/admin/users').then(({ data }) => setUsers(data.data.users));
  };

  useEffect(load, []);

  const toggleActive = async (id: string) => {
    try {
      await api.patch(`/admin/users/${id}/toggle-active`);
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  const changeRole = async (id: string, role: string) => {
    try {
      await api.patch(`/admin/users/${id}/role`, { role });
      dispatch(pushToast({ message: 'Role updated.', type: 'success' }));
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line dark:border-white/10 text-left eyebrow">
            <th className="py-3">Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id} className="border-b border-line dark:border-white/10">
              <td className="py-3">{u.name}</td>
              <td>{u.email}</td>
              <td>
                <select
                  value={u.role}
                  onChange={(e) => changeRole(u._id, e.target.value)}
                  className="input-field !py-1.5 text-xs w-auto"
                >
                  <option value="customer">customer</option>
                  <option value="admin">admin</option>
                </select>
              </td>
              <td>{u.isActive ? 'Active' : 'Deactivated'}</td>
              <td>
                <button onClick={() => toggleActive(u._id)} className="eyebrow text-xs text-forest dark:text-brass">
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
