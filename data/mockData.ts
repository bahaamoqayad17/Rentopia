// Mock data for the entire system

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  plateNumber: string;
  vin: string;
  status: 'available' | 'rented' | 'maintenance' | 'cleaning' | 'damaged';
  category: string;
  purchasePrice: number;
  dailyRate: number;
  weeklyRate: number;
  monthlyRate: number;
  mileage: number;
  fuelLevel: number;
  images: string[];
  branchId: string;
  availableForSharing: boolean;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  idNumber: string;
  licenseNumber: string;
  address: string;
  blacklisted: boolean;
  totalContracts: number;
  totalSpent: number;
  registrationDate: string;
  notes?: string;
}

export interface Booking {
  id: string;
  vehicleId: string;
  customerId: string;
  startDate: string;
  endDate: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  totalAmount: number;
  deposit: number;
  startMileage?: number;
  endMileage?: number;
  startFuel?: number;
  endFuel?: number;
  notes?: string;
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  type: 'routine' | 'repair' | 'emergency';
  description: string;
  cost: number;
  date: string;
  workshop: string;
  nextServiceDate?: string;
}

export interface MarketplaceRequest {
  id: string;
  requestingTenantId: string;
  requestingTenantName: string;
  vehicleCategory: string;
  startDate: string;
  endDate: string;
  proposedPrice: number;
  status: 'pending' | 'accepted' | 'rejected' | 'negotiating';
  offers: MarketplaceOffer[];
  createdAt: string;
}

export interface MarketplaceOffer {
  id: string;
  requestId: string;
  offeringTenantId: string;
  offeringTenantName: string;
  vehicleId: string;
  proposedPrice: number;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string;
  createdAt: string;
}

export interface Branch {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  manager: string;
  vehiclesCount: number;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  department: 'operations' | 'maintenance' | 'sales' | 'admin' | 'finance';
  salary: number;
  hireDate: string;
  branchId: string;
  status: 'active' | 'inactive' | 'on_leave';
  idNumber: string;
  address: string;
  bankAccount?: string;
}

export interface Expense {
  id: string;
  type: string;
  description: string;
  amount: number;
  date: string;
  category: 'maintenance' | 'salary' | 'insurance' | 'fuel' | 'rent' | 'subscription' | 'utilities' | 'other';
  expenseType: 'fixed' | 'variable';
  recurring: boolean;
  recurringFrequency?: 'monthly' | 'quarterly' | 'yearly';
  employeeId?: string;
  branchId?: string;
}

export const mockVehicles: Vehicle[] = [
  {
    id: '1',
    brand: 'تويوتا',
    model: 'كامري',
    year: 2023,
    color: 'أبيض',
    plateNumber: 'أ ب ج 1234',
    vin: '1HGBH41JXMN109186',
    status: 'available',
    category: 'سيدان',
    purchasePrice: 85000,
    dailyRate: 150,
    weeklyRate: 900,
    monthlyRate: 3000,
    mileage: 15000,
    fuelLevel: 100,
    images: [],
    branchId: '1',
    availableForSharing: true,
    lastMaintenanceDate: '2024-01-15',
    nextMaintenanceDate: '2024-04-15'
  },
  {
    id: '2',
    brand: 'هيونداي',
    model: 'النترا',
    year: 2022,
    color: 'أسود',
    plateNumber: 'د ه و 5678',
    vin: '2HGBH41JXMN109187',
    status: 'rented',
    category: 'سيدان',
    purchasePrice: 65000,
    dailyRate: 120,
    weeklyRate: 750,
    monthlyRate: 2500,
    mileage: 25000,
    fuelLevel: 75,
    images: [],
    branchId: '1',
    availableForSharing: false,
    lastMaintenanceDate: '2023-12-20',
    nextMaintenanceDate: '2024-03-20'
  },
  {
    id: '3',
    brand: 'نيسان',
    model: 'باترول',
    year: 2023,
    color: 'فضي',
    plateNumber: 'ز ح ط 9012',
    vin: '3HGBH41JXMN109188',
    status: 'available',
    category: 'دفع رباعي',
    purchasePrice: 195000,
    dailyRate: 300,
    weeklyRate: 1800,
    monthlyRate: 6000,
    mileage: 8000,
    fuelLevel: 90,
    images: [],
    branchId: '2',
    availableForSharing: true,
    lastMaintenanceDate: '2024-02-01',
    nextMaintenanceDate: '2024-05-01'
  },
  {
    id: '4',
    brand: 'هوندا',
    model: 'أكورد',
    year: 2022,
    color: 'أزرق',
    plateNumber: 'ي ك ل 3456',
    vin: '4HGBH41JXMN109189',
    status: 'maintenance',
    category: 'سيدان',
    purchasePrice: 75000,
    dailyRate: 140,
    weeklyRate: 850,
    monthlyRate: 2800,
    mileage: 30000,
    fuelLevel: 50,
    images: [],
    branchId: '1',
    availableForSharing: false,
    lastMaintenanceDate: '2024-02-28',
    nextMaintenanceDate: '2024-03-15'
  }
];

export const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'أحمد محمد العتيبي',
    email: 'ahmed@example.com',
    phone: '0501234567',
    idNumber: '1234567890',
    licenseNumber: 'L1234567',
    address: 'الرياض، حي النخيل',
    blacklisted: false,
    totalContracts: 5,
    totalSpent: 12000,
    registrationDate: '2023-01-15',
    notes: 'عميل ممتاز'
  },
  {
    id: '2',
    name: 'خالد عبدالله السالم',
    email: 'khaled@example.com',
    phone: '0509876543',
    idNumber: '0987654321',
    licenseNumber: 'L9876543',
    address: 'جدة، حي الصفا',
    blacklisted: false,
    totalContracts: 3,
    totalSpent: 8500,
    registrationDate: '2023-06-20'
  },
  {
    id: '3',
    name: 'فهد إبراهيم المطيري',
    email: 'fahad@example.com',
    phone: '0555555555',
    idNumber: '1122334455',
    licenseNumber: 'L5544332',
    address: 'الدمام، حي الفيصلية',
    blacklisted: true,
    totalContracts: 2,
    totalSpent: 3000,
    registrationDate: '2023-09-10',
    notes: 'تأخير في الدفع'
  }
];

export const mockBookings: Booking[] = [
  {
    id: '1',
    vehicleId: '2',
    customerId: '1',
    startDate: '2024-03-01',
    endDate: '2024-03-15',
    status: 'active',
    totalAmount: 2100,
    deposit: 500,
    startMileage: 25000,
    startFuel: 100
  },
  {
    id: '2',
    vehicleId: '1',
    customerId: '2',
    startDate: '2024-02-15',
    endDate: '2024-02-28',
    status: 'completed',
    totalAmount: 1950,
    deposit: 500,
    startMileage: 14500,
    endMileage: 15000,
    startFuel: 100,
    endFuel: 100
  }
];

export const mockMaintenanceRecords: MaintenanceRecord[] = [
  {
    id: '1',
    vehicleId: '1',
    type: 'routine',
    description: 'تغيير زيت وفلتر',
    cost: 350,
    date: '2024-01-15',
    workshop: 'مركز الخدمة المعتمد',
    nextServiceDate: '2024-04-15'
  },
  {
    id: '2',
    vehicleId: '4',
    type: 'repair',
    description: 'إصلاح نظام الفرامل',
    cost: 1200,
    date: '2024-02-28',
    workshop: 'ورشة المحترفين'
  }
];

export const mockMarketplaceRequests: MarketplaceRequest[] = [
  {
    id: '1',
    requestingTenantId: 'tenant-2',
    requestingTenantName: 'مكتب جدة للتأجير',
    vehicleCategory: 'دفع رباعي',
    startDate: '2024-03-20',
    endDate: '2024-03-30',
    proposedPrice: 2500,
    status: 'pending',
    offers: [],
    createdAt: '2024-03-10'
  },
  {
    id: '2',
    requestingTenantId: 'tenant-3',
    requestingTenantName: 'مكتب الدمام للسيارات',
    vehicleCategory: 'سيدان',
    startDate: '2024-03-25',
    endDate: '2024-04-05',
    proposedPrice: 1400,
    status: 'negotiating',
    offers: [
      {
        id: 'o1',
        requestId: '2',
        offeringTenantId: 'tenant-1',
        offeringTenantName: 'مكتب الرياض للتأجير',
        vehicleId: '1',
        proposedPrice: 1600,
        status: 'pending',
        message: 'متاح لديناكامري 2023 بحالة ممتازة',
        createdAt: '2024-03-11'
      }
    ],
    createdAt: '2024-03-10'
  }
];

export const mockBranches: Branch[] = [
  {
    id: '1',
    name: 'الفرع الرئيسي',
    city: 'الرياض',
    address: 'طريق الملك فهد',
    phone: '0112345678',
    manager: 'محمد أحمد',
    vehiclesCount: 25
  },
  {
    id: '2',
    name: 'فرع النخيل',
    city: 'الرياض',
    address: 'حي النخيل',
    phone: '0112345679',
    manager: 'عبدالله خالد',
    vehiclesCount: 20
  }
];

export const mockEmployees: Employee[] = [
  {
    id: '1',
    name: 'محمد أحمد السالم',
    email: 'mohammed@rentopia.com',
    phone: '0501234567',
    position: 'مدير الفرع',
    department: 'admin',
    salary: 12000,
    hireDate: '2022-01-15',
    branchId: '1',
    status: 'active',
    idNumber: '1234567890',
    address: 'الرياض، حي النخيل',
    bankAccount: 'SA1234567890'
  },
  {
    id: '2',
    name: 'خالد عبدالله العتيبي',
    email: 'khaled@rentopia.com',
    phone: '0509876543',
    position: 'موظف مبيعات',
    department: 'sales',
    salary: 6000,
    hireDate: '2022-06-01',
    branchId: '1',
    status: 'active',
    idNumber: '0987654321',
    address: 'الرياض، حي العليا'
  },
  {
    id: '3',
    name: 'عبدالرحمن فهد المطيري',
    email: 'abdulrahman@rentopia.com',
    phone: '0555555555',
    position: 'فني صيانة',
    department: 'maintenance',
    salary: 5000,
    hireDate: '2023-02-10',
    branchId: '1',
    status: 'active',
    idNumber: '1122334455',
    address: 'الرياض، حي الملز'
  },
  {
    id: '4',
    name: 'سارة إبراهيم القحطاني',
    email: 'sara@rentopia.com',
    phone: '0544444444',
    position: 'محاسبة',
    department: 'finance',
    salary: 7000,
    hireDate: '2022-09-15',
    branchId: '1',
    status: 'active',
    idNumber: '5544332211',
    address: 'الرياض، حي الربوة'
  },
  {
    id: '5',
    name: 'عبدالله خالد الشمري',
    email: 'abdullah@rentopia.com',
    phone: '0533333333',
    position: 'مدير العمليات',
    department: 'operations',
    salary: 9000,
    hireDate: '2022-03-20',
    branchId: '2',
    status: 'active',
    idNumber: '9988776655',
    address: 'الرياض، حي النخيل'
  }
];

export const mockExpenses: Expense[] = [
  {
    id: '1',
    type: 'إيجار المكتب',
    description: 'إيجار الفرع الرئيسي - شهري',
    amount: 15000,
    date: '2024-03-01',
    category: 'rent',
    expenseType: 'fixed',
    recurring: true,
    recurringFrequency: 'monthly',
    branchId: '1'
  },
  {
    id: '2',
    type: 'اشتراك النظام',
    description: 'اشتراك رنتوبيا الشهري',
    amount: 2500,
    date: '2024-03-01',
    category: 'subscription',
    expenseType: 'fixed',
    recurring: true,
    recurringFrequency: 'monthly'
  },
  {
    id: '3',
    type: 'راتب موظف',
    description: 'راتب محمد أحمد السالم - مارس',
    amount: 12000,
    date: '2024-03-01',
    category: 'salary',
    expenseType: 'fixed',
    recurring: true,
    recurringFrequency: 'monthly',
    employeeId: '1',
    branchId: '1'
  },
  {
    id: '4',
    type: 'راتب موظف',
    description: 'راتب خالد عبدالله العتيبي - مارس',
    amount: 6000,
    date: '2024-03-01',
    category: 'salary',
    expenseType: 'fixed',
    recurring: true,
    recurringFrequency: 'monthly',
    employeeId: '2',
    branchId: '1'
  },
  {
    id: '5',
    type: 'تأمين شامل',
    description: 'تأمين الأسطول - شهري',
    amount: 8500,
    date: '2024-03-05',
    category: 'insurance',
    expenseType: 'fixed',
    recurring: true,
    recurringFrequency: 'monthly'
  },
  {
    id: '6',
    type: 'وقود',
    description: 'تعبئة وقود للأسطول',
    amount: 3500,
    date: '2024-03-10',
    category: 'fuel',
    expenseType: 'variable',
    recurring: false
  },
  {
    id: '7',
    type: 'فواتير الكهرباء',
    description: 'فاتورة كهرباء المكتب',
    amount: 1200,
    date: '2024-03-15',
    category: 'utilities',
    expenseType: 'fixed',
    recurring: true,
    recurringFrequency: 'monthly',
    branchId: '1'
  }
];
