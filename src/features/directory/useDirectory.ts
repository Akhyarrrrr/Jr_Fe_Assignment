import { useMemo, useState } from 'react';
import type { Employee } from '../../types';
import employeesData from '../../data/employees.json';

const employees = employeesData as Employee[];

export default function useDirectory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return employees.filter((e) => {
      if (term && !e.name.toLowerCase().includes(term)) return false;
      if (departmentFilter && e.department !== departmentFilter) return false;
      if (roleFilter && e.role !== roleFilter) return false;
      return true;
    });
  }, [searchTerm, departmentFilter, roleFilter]);

  const uniqueDepartments = useMemo(() => [...new Set(employees.map((e) => e.department))].sort(), []);
  const uniqueRoles = useMemo(() => [...new Set(employees.map((e) => e.role))].sort(), []);

  const clearFilters = () => {
    setSearchTerm('');
    setDepartmentFilter('');
    setRoleFilter('');
  };

  return {
    searchTerm, setSearchTerm,
    departmentFilter, setDepartmentFilter,
    roleFilter, setRoleFilter,
    filtered,
    total: employees.length,
    uniqueDepartments,
    uniqueRoles,
    clearFilters,
  };
}
