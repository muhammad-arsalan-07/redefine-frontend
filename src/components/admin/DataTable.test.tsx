import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataTable, type DataTableColumn } from './DataTable';

interface Row {
  id: string;
  name: string;
}

const columns: DataTableColumn<Row>[] = [
  { key: 'name', label: 'Name', render: (row) => row.name },
];

describe('DataTable', () => {
  it('renders column headings and rows in a responsive, sticky-header table', () => {
    const { container } = render(
      <DataTable
        caption="Applications"
        columns={columns}
        rows={[{ id: 'one', name: 'Taylor Applicant' }]}
        getRowKey={(row) => row.id}
      />,
    );

    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    expect(screen.getByText('Taylor Applicant')).toBeInTheDocument();
    expect(container.querySelector('.overflow-x-auto')).toBeInTheDocument();
    expect(container.querySelector('thead')?.className).toContain('sticky');
  });

  it('renders an empty-state message when there are no rows', () => {
    render(
      <DataTable
        caption="Applications"
        columns={columns}
        rows={[]}
        getRowKey={(row) => row.id}
        emptyState="No submissions yet."
      />,
    );

    expect(screen.getByText('No submissions yet.')).toBeInTheDocument();
  });
});
