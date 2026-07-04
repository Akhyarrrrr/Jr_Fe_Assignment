import { Search, X } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmployeeCard from './EmployeeCard';
import useDirectory from './useDirectory';

interface TeamDirectoryProps {
  onOpenProfile: (employeeId: string) => void;
}

export default function TeamDirectory({ onOpenProfile }: TeamDirectoryProps) {
  const {
    searchTerm, setSearchTerm,
    departmentFilter, setDepartmentFilter,
    roleFilter, setRoleFilter,
    filtered,
    total,
    uniqueDepartments,
    uniqueRoles,
    clearFilters,
  } = useDirectory();

  const hasFilters = searchTerm || departmentFilter || roleFilter;

  return (
    <div className="space-y-5">
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(260px,1fr)_220px_220px]">
          <div className="relative min-w-0">
            <label htmlFor="employee-search" className="sr-only">Search employees</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              id="employee-search"
              name="employee-search"
              type="search"
              autoComplete="off"
              placeholder="Search by employee name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-10 text-sm text-slate-900 transition-colors duration-200 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600/25 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label="Clear employee search"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div>
            <label htmlFor="department-filter" className="sr-only">Filter by department</label>
            <select
              id="department-filter"
              name="department-filter"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition-colors duration-200 focus:border-cyan-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600/25 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="">All Departments</option>
              {uniqueDepartments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="role-filter" className="sr-only">Filter by role</label>
            <select
              id="role-filter"
              name="role-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 transition-colors duration-200 focus:border-cyan-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600/25 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="">All Roles</option>
              {uniqueRoles.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-slate-400">
          <p>Showing {filtered.length} of {total} employees</p>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      </Card>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((emp) => (
            <EmployeeCard key={emp.id} employee={emp} onOpenProfile={onOpenProfile} />
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">No employees found</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Try a different name, department, or role filter.
          </p>
        </Card>
      )}
    </div>
  );
}
