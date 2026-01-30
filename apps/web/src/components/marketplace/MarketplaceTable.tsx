import { ColumnDef, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export type MarketplaceRow = {
  id: string;
  title: string;
  category: string;
  geo: string[];
  price: number;
  matchScore: number;
};

const columns: ColumnDef<MarketplaceRow>[] = [
  {
    accessorKey: 'title',
    header: 'Listing',
    cell: ({ row }) => (
      <div>
        <p className="font-semibold text-text">{row.original.title}</p>
        <p className="text-xs text-subtext">{row.original.category}</p>
      </div>
    ),
  },
  {
    accessorKey: 'geo',
    header: 'Geo',
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {row.original.geo.slice(0, 2).map((geo) => (
          <Badge key={geo}>{geo}</Badge>
        ))}
      </div>
    ),
  },
  {
    accessorKey: 'matchScore',
    header: 'Match',
    cell: ({ row }) => <Badge variant="accent">{Math.round(row.original.matchScore * 100)}%</Badge>,
  },
  {
    accessorKey: 'price',
    header: 'Starting',
    cell: ({ row }) => <span className="font-semibold">${row.original.price.toLocaleString()}</span>,
  },
  {
    id: 'action',
    header: '',
    cell: ({ row }) => (
      <Button size="sm" variant="outline" asChild>
        <Link to={`/marketplace/${row.original.id}`}>View</Link>
      </Button>
    ),
  },
];

export const MarketplaceTable = ({ data }: { data: MarketplaceRow[] }) => {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id}>
                {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
