type DashboardFilterBarProps = {
  companies?: any[];
  selectedCompanyIds?: string[];
  onSelectedCompaniesChange?: (value: any) => void;
  dateRange?: { from: string; to: string };
  onDateRangeChange?: (value: any) => void;
};

export function DashboardFilterBar(_props: DashboardFilterBarProps) {
  return null;
}
