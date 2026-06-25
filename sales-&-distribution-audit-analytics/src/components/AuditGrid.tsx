import React, { useState, useMemo } from "react";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ChevronRight,
  Download,
  Search,
  SlidersHorizontal,
  ChevronLeft
} from "lucide-react";

export interface ColumnDefinition<T> {
  key: string;
  header: string;
  sortable?: boolean;
  filterable?: boolean;
  filterOptions?: string[]; // Custom options, or extracted automatically
  render?: (val: any, item: T) => React.ReactNode;
  align?: "left" | "center" | "right";
  widthClass?: string;
}

interface AuditGridProps<T> {
  data: T[];
  columns: ColumnDefinition<T>[];
  searchPlaceholder?: string;
  searchFields?: (keyof T)[];
  onRowClick?: (item: T) => void;
  exportFileName?: string;
  defaultSort?: { key: string; direction: "asc" | "desc" };
  groupableBy?: string[]; // Fields that rows can be grouped by
}

export default function AuditGrid<T extends Record<string, any>>({
  data,
  columns,
  searchPlaceholder = "Search audit records...",
  searchFields,
  onRowClick,
  exportFileName = "audit_report",
  defaultSort,
  groupableBy = []
}: AuditGridProps<T>) {
  // States
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>(
    defaultSort || null
  );
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [groupByField, setGroupByField] = useState<string>("");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  // 1. Process Global Search & Column Filters
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      // Global text search
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesSearch = searchFields
          ? searchFields.some((field) => String(item[field] || "").toLowerCase().includes(query))
          : columns.some((col) => {
              const val = item[col.key];
              return String(val || "").toLowerCase().includes(query);
            });
        if (!matchesSearch) return false;
      }

      // Discrete column filters
      for (const [colKey, filterVal] of Object.entries(columnFilters)) {
        if (filterVal && filterVal !== "ALL") {
          const itemVal = String(item[colKey] || "");
          if (itemVal !== filterVal) return false;
        }
      }

      return true;
    });
  }, [data, searchQuery, columnFilters, searchFields, columns]);

  // 2. Sort Processed Data
  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;
    
    const sorted = [...filteredData].sort((a, b) => {
      let valA = a[sortConfig.key];
      let valB = b[sortConfig.key];

      // Handle undefined/nulls
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      // Type checks
      if (typeof valA === "number" && typeof valB === "number") {
        return sortConfig.direction === "asc" ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      if (strA < strokeLinecap) return sortConfig.direction === "asc" ? -1 : 1;
      if (strA > strB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredData, sortConfig]);

  // SVG support helper
  const strokeLinecap = undefined;

  // 3. Extract Dynamic Unique Values for Dropdown Filters
  const filterOptionsCache = useMemo(() => {
    const cache: Record<string, string[]> = {};
    columns.forEach((col) => {
      if (col.filterable) {
        if (col.filterOptions) {
          cache[col.key] = col.filterOptions;
        } else {
          const uniqueVals = Array.from(new Set(data.map((item) => String(item[col.key] || ""))));
          cache[col.key] = uniqueVals.filter((v) => v !== "").sort();
        }
      }
    });
    return cache;
  }, [data, columns]);

  // 4. Handle Sorting Click
  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key) {
      if (sortConfig.direction === "asc") {
        direction = "desc";
      } else {
        setSortConfig(null);
        return;
      }
    }
    setSortConfig({ key, direction });
  };

  // 5. Handle CSV Export (Simulating "Export to Excel")
  const handleExportCSV = () => {
    // Generate Header Row
    const headers = columns.map((col) => `"${col.header.replace(/"/g, '""')}"`).join(",");
    
    // Generate Data Rows
    const rows = sortedData.map((item) => {
      return columns
        .map((col) => {
          let val = item[col.key];
          if (val === undefined || val === null) {
            val = "";
          } else if (typeof val === "boolean") {
            val = val ? "TRUE" : "FALSE";
          } else if (typeof val === "object") {
            val = JSON.stringify(val);
          }
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${exportFileName}_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 6. Pagination Calculations
  const paginatedData = useMemo(() => {
    if (groupByField) return sortedData; // Grouped views are structured differently
    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize, groupByField]);

  const totalPages = Math.ceil(sortedData.length / pageSize);

  // 7. Grouping Calculations
  const groupedData = useMemo(() => {
    if (!groupByField) return null;
    const groups: Record<string, T[]> = {};
    sortedData.forEach((item) => {
      const gValue = String(item[groupByField] || "Unassigned");
      if (!groups[gValue]) {
        groups[gValue] = [];
      }
      groups[gValue].push(item);
    });
    return groups;
  }, [sortedData, groupByField]);

  const toggleGroup = (groupName: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl overflow-hidden">
      
      {/* 1. Audit Table Controls Bar */}
      <div className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md">
        
        {/* Left: Global Search */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            <Search className="h-4.5 w-4.5" />
          </div>
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all shadow-xs"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        {/* Right: Grid Actions */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Grouping Select (If provided) */}
          {groupableBy.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Group by:</span>
              <select
                className="text-xs px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
                value={groupByField}
                onChange={(e) => {
                  setGroupByField(e.target.value);
                  setExpandedGroups({});
                  setCurrentPage(1);
                }}
              >
                <option value="">None (Plain Grid)</option>
                {groupableBy.map((field) => {
                  const col = columns.find((c) => c.key === field);
                  return (
                    <option key={field} value={field}>
                      {col ? col.header : field}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Toggle Advanced Filters Button */}
          {columns.some((col) => col.filterable) && (
            <button
              onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-all ${
                showFiltersPanel
                  ? "bg-sky-50 border-sky-300 text-sky-700 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-400"
                  : "bg-white border-slate-200 text-slate-600 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {Object.values(columnFilters).filter(Boolean).length > 0 && (
                <span className="ml-1.5 h-4.5 min-w-4.5 px-1 flex items-center justify-center text-[10px] bg-sky-500 text-white rounded-full font-bold">
                  {Object.values(columnFilters).filter(v => v && v !== "ALL").length}
                </span>
              )}
            </button>
          )}

          {/* Export Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-all"
            title="Export data to Excel/CSV"
          >
            <Download className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
            <span>Export XLS</span>
          </button>
        </div>
      </div>

      {/* 2. Column Filters Panel */}
      {showFiltersPanel && columns.some((col) => col.filterable) && (
        <div className="px-5 py-4 bg-slate-100/50 dark:bg-slate-950/40 border-b border-slate-200/80 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {columns.map((col) => {
            if (!col.filterable) return null;
            return (
              <div key={col.key} className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Filter by {col.header}
                </label>
                <select
                  className="w-full text-xs px-2.5 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  value={columnFilters[col.key] || "ALL"}
                  onChange={(e) => {
                    const val = e.target.value;
                    setColumnFilters((prev) => ({
                      ...prev,
                      [col.key]: val === "ALL" ? "" : val
                    }));
                    setCurrentPage(1);
                  }}
                >
                  <option value="ALL">All {col.header}s</option>
                  {filterOptionsCache[col.key]?.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
          
          {/* Reset Filters button */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setColumnFilters({});
                setCurrentPage(1);
              }}
              className="text-xs px-4 py-2 border border-dashed border-slate-300 hover:border-slate-400 text-slate-500 dark:border-slate-700 dark:text-slate-400 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-all"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      )}

      {/* 3. The Grid Data Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          {/* Table Header */}
          <thead className="bg-slate-100/50 dark:bg-slate-950/40 text-[11px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase border-b border-slate-200 dark:border-slate-800 select-none">
            <tr>
              {/* Extra column if grouped */}
              {groupByField && <th className="p-3.5 w-10"></th>}
              
              {columns.map((col) => {
                const isSorted = sortConfig?.key === col.key;
                const alignClass = col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left";
                
                return (
                  <th
                    key={col.key}
                    onClick={() => col.sortable && handleSort(col.key)}
                    className={`p-3.5 font-bold ${col.widthClass || ""} ${alignClass} ${
                      col.sortable ? "cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900/60 hover:text-slate-800 dark:hover:text-slate-200" : ""
                    } transition-colors`}
                  >
                    <div className={`flex items-center gap-1.5 ${col.align === "right" ? "justify-end" : col.align === "center" ? "justify-center" : ""}`}>
                      <span>{col.header}</span>
                      {col.sortable && (
                        <span className="text-slate-400">
                          {isSorted ? (
                            sortConfig?.direction === "asc" ? (
                              <ArrowUp className="h-3 w-3 text-sky-500" />
                            ) : (
                              <ArrowDown className="h-3 w-3 text-sky-500" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-40 hover:opacity-100" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80 text-sm">
            {/* 3A. If Grouped View is active */}
            {groupByField && groupedData ? (
              Object.entries(groupedData).map(([groupName, groupItems]) => {
                const isExpanded = expandedGroups[groupName] !== false; // Default expanded
                const groupCol = columns.find((c) => c.key === groupByField);
                
                return (
                  <React.Fragment key={groupName}>
                    {/* Group Header Row */}
                    <tr
                      onClick={() => toggleGroup(groupName)}
                      className="bg-slate-100/30 dark:bg-slate-900/10 hover:bg-slate-100/60 dark:hover:bg-slate-900/30 cursor-pointer select-none border-y border-slate-200 dark:border-slate-800 transition-colors"
                    >
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-300 text-xs" colSpan={columns.length + 1}>
                        <div className="flex items-center gap-2">
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4 text-sky-500" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-sky-500" />
                          )}
                          <span>
                            {groupCol ? groupCol.header : groupByField}:{" "}
                            <span className="font-bold text-sky-600 dark:text-sky-400">{groupName}</span>
                          </span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-200/60 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-md">
                            {groupItems.length} records
                          </span>
                        </div>
                      </td>
                    </tr>

                    {/* Group Rows */}
                    {isExpanded &&
                      groupItems.map((item, idx) => (
                        <tr
                          key={item.id || idx}
                          onClick={() => onRowClick && onRowClick(item)}
                          className={`group hover:bg-sky-50/20 dark:hover:bg-sky-950/10 transition-colors ${
                            onRowClick ? "cursor-pointer" : ""
                          }`}
                        >
                          <td className="p-3 w-10"></td>
                          {columns.map((col) => {
                            const val = item[col.key];
                            const alignClass = col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left";
                            
                            return (
                              <td key={col.key} className={`p-3.5 ${alignClass}`}>
                                {col.render ? col.render(val, item) : String(val ?? "")}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                  </React.Fragment>
                );
              })
            ) : (
              /* 3B. Standard Grid View */
              paginatedData.map((item, idx) => (
                <tr
                  key={item.id || idx}
                  onClick={() => onRowClick && onRowClick(item)}
                  className={`group bg-white dark:bg-slate-950/20 hover:bg-sky-500/5 dark:hover:bg-sky-500/5 transition-colors ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {columns.map((col) => {
                    const val = item[col.key];
                    const alignClass = col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left";
                    
                    return (
                      <td
                        key={col.key}
                        className={`p-3.5 text-slate-700 dark:text-slate-300 font-sans border-b border-slate-200/50 dark:border-slate-800/50 ${alignClass}`}
                      >
                        {col.render ? col.render(val, item) : String(val ?? "")}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}

            {/* Empty State */}
            {sortedData.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + (groupByField ? 1 : 0)}
                  className="py-16 text-center text-slate-400 dark:text-slate-500 font-sans"
                >
                  <div className="max-w-xs mx-auto flex flex-col items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-300 dark:text-slate-700">
                      <Search className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No records found</p>
                      <p className="text-xs text-slate-400 mt-0.5">Try widening your search terms or clearing custom filters.</p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 4. Grid Pagination Footer */}
      {!groupByField && sortedData.length > 0 && (
        <div className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md text-xs font-sans text-slate-500 dark:text-slate-400">
          
          {/* Left: Row Density Config */}
          <div className="flex items-center gap-2">
            <span>Show</span>
            <select
              className="px-2 py-1 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} rows
                </option>
              ))}
            </select>
            <span>
              of <span className="font-semibold text-slate-700 dark:text-slate-300">{sortedData.length}</span> audit logs
            </span>
          </div>

          {/* Right: Page Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                // simple window around current page
                let pageNum = i + 1;
                if (currentPage > 3 && totalPages > 5) {
                  pageNum = currentPage - 3 + i;
                  if (pageNum + (4 - i) > totalPages) {
                    pageNum = totalPages - 4 + i;
                  }
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-7.5 min-w-7.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center transition-all ${
                      currentPage === pageNum
                        ? "bg-sky-500 text-white shadow-xs font-bold"
                        : "bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
