/**
 * Shared panel primitives for the institute portal.
 *
 * Re-exported from one private module so institute components can reuse the
 * existing admin-panel DataTable/StatusBadge/StatCard/ConfirmDialog without
 * duplicating a design system.
 */
export { ConfirmDialog } from '@/components/admin/ConfirmDialog';
export { DataTable, type DataTableColumn } from '@/components/admin/DataTable';
export { StatCard } from '@/components/admin/StatCard';
export { StatusBadge } from '@/components/admin/StatusBadge';
