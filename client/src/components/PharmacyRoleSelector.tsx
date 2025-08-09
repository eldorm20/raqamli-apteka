import { useState } from 'react';
import { Building, Users, User, ShieldCheck, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface PharmacyRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  icon: React.ComponentType<{ className?: string }>;
  badgeColor: string;
}

const PHARMACY_ROLES: PharmacyRole[] = [
  {
    id: 'pharmacy_owner',
    name: 'Pharmacy Owner',
    description: 'Full administrative access to pharmacy operations, financials, and employee management',
    permissions: [
      'Manage all pharmacy operations',
      'View financial reports',
      'Hire and manage employees',
      'Set pricing and policies',
      'Access analytics dashboard'
    ],
    icon: Building,
    badgeColor: 'bg-purple-100 text-purple-700'
  },
  {
    id: 'pharmacy_admin',
    name: 'Pharmacy Administrator', 
    description: 'Administrative access to pharmacy management and operations oversight',
    permissions: [
      'Manage pharmacy operations',
      'Supervise staff',
      'Handle customer relations',
      'Manage inventory',
      'View operational reports'
    ],
    icon: ShieldCheck,
    badgeColor: 'bg-blue-100 text-blue-700'
  },
  {
    id: 'pharmacy_seller',
    name: 'Pharmacy Seller',
    description: 'Customer service and sales operations with limited administrative access',
    permissions: [
      'Process customer orders',
      'Handle payments',
      'Manage inventory updates',
      'Customer support',
      'Sales reporting'
    ],
    icon: Users,
    badgeColor: 'bg-green-100 text-green-700'
  },
  {
    id: 'pharmacist',
    name: 'Licensed Pharmacist',
    description: 'Medical consultation and prescription verification with clinical authority',
    permissions: [
      'Verify prescriptions',
      'Provide medical consultation',
      'Drug interaction checks',
      'Patient counseling',
      'Clinical documentation'
    ],
    icon: User,
    badgeColor: 'bg-orange-100 text-orange-700'
  }
];

interface PharmacyRoleSelectorProps {
  currentRole?: string;
  onRoleSelect?: (role: string) => void;
  disabled?: boolean;
}

export function PharmacyRoleSelector({ 
  currentRole, 
  onRoleSelect, 
  disabled = false 
}: PharmacyRoleSelectorProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleRoleSelect = (roleId: string) => {
    onRoleSelect?.(roleId);
    setIsDialogOpen(false);
  };

  const selectedRole = PHARMACY_ROLES.find(role => role.id === currentRole);

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          disabled={disabled}
          className="flex items-center gap-2 min-w-[200px] justify-start"
        >
          {selectedRole ? (
            <>
              <selectedRole.icon className="h-4 w-4" />
              <span>{selectedRole.name}</span>
            </>
          ) : (
            <>
              <Settings className="h-4 w-4" />
              <span>Select Role</span>
            </>
          )}
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="h-5 w-5 text-blue-600" />
            Select Pharmacy Role
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4">
          {PHARMACY_ROLES.map((role) => {
            const Icon = role.icon;
            const isSelected = currentRole === role.id;
            
            return (
              <Card 
                key={role.id}
                className={`cursor-pointer transition-all hover:shadow-medical ${
                  isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                }`}
                onClick={() => handleRoleSelect(role.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-white shadow-sm">
                        <Icon className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{role.name}</CardTitle>
                        <CardDescription className="text-sm mt-1">
                          {role.description}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className={role.badgeColor}>
                      {role.name.split(' ')[1]}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm text-gray-700">Permissions:</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {role.permissions.map((permission, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                          {permission}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        
        <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
          <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}