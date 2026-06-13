export interface User {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'branch_manager' | 'user';
  tenantId: string;
  tenantName: string;
  branchId?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin?: string;
}

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'مدير النظام العام',
    email: 'superadmin@rentopia.sa',
    role: 'super_admin',
    tenantId: 'system',
    tenantName: 'النظام العام',
    status: 'active',
    createdAt: '2024-01-01',
    lastLogin: '2024-03-15',
  },
  {
    id: '2',
    name: 'مدير مكتب الرياض',
    email: 'admin@riyadh.sa',
    role: 'admin',
    tenantId: 'tenant-1',
    tenantName: 'مكتب الرياض للتأجير',
    status: 'active',
    createdAt: '2024-01-15',
    lastLogin: '2024-03-15',
  },
  {
    id: '3',
    name: 'أحمد السعيد',
    email: 'ahmad@riyadh.sa',
    role: 'branch_manager',
    tenantId: 'tenant-1',
    tenantName: 'مكتب الرياض للتأجير',
    branchId: 'branch-1',
    status: 'active',
    createdAt: '2024-02-01',
    lastLogin: '2024-03-14',
  },
  {
    id: '4',
    name: 'محمد الأحمد',
    email: 'mohammed@riyadh.sa',
    role: 'user',
    tenantId: 'tenant-1',
    tenantName: 'مكتب الرياض للتأجير',
    status: 'active',
    createdAt: '2024-02-10',
    lastLogin: '2024-03-13',
  },
  {
    id: '5',
    name: 'فاطمة الزهراني',
    email: 'fatima@riyadh.sa',
    role: 'branch_manager',
    tenantId: 'tenant-1',
    tenantName: 'مكتب الرياض للتأجير',
    branchId: 'branch-2',
    status: 'active',
    createdAt: '2024-02-15',
    lastLogin: '2024-03-15',
  },
  {
    id: '6',
    name: 'خالد المطيري',
    email: 'khaled@riyadh.sa',
    role: 'user',
    tenantId: 'tenant-1',
    tenantName: 'مكتب الرياض للتأجير',
    status: 'inactive',
    createdAt: '2024-01-20',
    lastLogin: '2024-02-20',
  },
];
