import { useState, useEffect, useRef } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, Plus, Edit, Trash2, ExternalLink, MapPin, Download, Upload, FileText, FileSpreadsheet, Eye } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DataTable } from '@/components/ui/data-table';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormModal } from '@/components/ui/form-modal';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Mitra } from '@/types';
import { toast } from '@/hooks/use-toast';
import { MitraForm } from './MitraForm';
import { MitraDetail } from './MitraDetail';

export function MitraList() {
  const { profile } = useAuth();
  const [mitras, setMitras] = useState<Mitra[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMitra, setSelectedMitra] = useState<Mitra | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [mitraToDelete, setMitraToDelete] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMitras = async () => {
    try {
      const { data, error } = await supabase
        .from('mitra')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMitras((data as any) || []);
    } catch (error) {
      console.error('Error fetching mitras:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch mitra data.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMitras();

    // Subscribe to real-time changes
    const subscription = supabase
      .channel('mitra_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mitra' }, fetchMitras)
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleDeleteMitra = async () => {
    if (!mitraToDelete) return;

    try {
      const { error } = await supabase
        .from('mitra')
        .delete()
        .eq('id', mitraToDelete);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Mitra deleted successfully.",
      });
      
      setShowDeleteDialog(false);
      setMitraToDelete(null);
    } catch (error) {
      console.error('Error deleting mitra:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete mitra.",
      });
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(16);
    doc.text('Daftar Mitra', 14, 15);
    
    // Add current date
    doc.setFontSize(10);
    doc.text(`Tanggal Export: ${new Date().toLocaleDateString('id-ID')}`, 14, 22);
    
    // Prepare data for table
    const tableData = mitras.map((mitra, index) => [
      index + 1,
      mitra.no_id_mitra,
      mitra.unit_induk,
      mitra.nama,
      mitra.status_mb,
      mitra.unit,
      new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
      }).format(mitra.saldo_piutang || 0),
      mitra.klasifikasi_mitra || '-'
    ]);
    
    // Add table
    autoTable(doc, {
      head: [['No.', 'No. ID', 'Unit Induk', 'Nama Mitra', 'Status', 'Unit', 'Saldo Piutang', 'Klasifikasi']],
      body: tableData,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] },
      alternateRowStyles: { fillColor: [245, 245, 245] }
    });
    
    // Save the PDF
    doc.save(`mitra-list-${new Date().toISOString().split('T')[0]}.pdf`);
    
    toast({
      title: "Success",
      description: "Data mitra berhasil diekspor ke PDF.",
    });
  };

  const exportToExcel = () => {
    // Prepare data for Excel
    const excelData = mitras.map((mitra, index) => ({
      'No.': index + 1,
      'No. ID': mitra.no_id_mitra,
      'Unit Induk': mitra.unit_induk,
      'Nama Mitra': mitra.nama,
      'Status': mitra.status_mb,
      'Unit': mitra.unit,
      'Saldo Piutang': mitra.saldo_piutang || 0,
      'Klasifikasi Mitra': mitra.klasifikasi_mitra || '',
      'Tanggal Dibuat': new Date(mitra.created_at).toLocaleDateString('id-ID')
    }));
    
    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Data Mitra');
    
    // Save the file
    XLSX.writeFile(wb, `mitra-list-${new Date().toISOString().split('T')[0]}.xlsx`);
    
    toast({
      title: "Success",
      description: "Data mitra berhasil diekspor ke Excel.",
    });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      
      // Validate and transform data
      const mitraData = jsonData.map((row: any) => ({
        no_id_mitra: row['No. ID'] || '',
        unit_induk: row['Unit Induk'] || '',
        nama: row['Nama Mitra'] || '',
        status_mb: row['Status'] || 'LANCAR',
        unit: row['Unit'] || '',
        saldo_piutang: parseFloat(row['Saldo Piutang']) || 0,
        klasifikasi_mitra: row['Klasifikasi Mitra'] || '',
        dokumen_checklist: {},
        created_by: profile?.id
      }));
      
      // Insert data to Supabase
      const { error } = await supabase
        .from('mitra')
        .insert(mitraData);
      
      if (error) throw error;
      
      toast({
        title: "Success",
        description: `${mitraData.length} data mitra berhasil diimpor.`,
      });
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
    } catch (error) {
      console.error('Error importing data:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal mengimpor data. Pastikan format file sesuai.",
      });
    } finally {
      setImporting(false);
    }
  };

  const getDocumentCompletionCount = (dokumen: any) => {
    if (!dokumen) return 0;
    return Object.values(dokumen).filter(Boolean).length;
  };

  const columns: ColumnDef<Mitra>[] = [
    {
      id: "number",
      header: "No.",
      cell: ({ row }) => {
        return <div className="font-medium">{row.index + 1}</div>;
      },
    },
    {
      accessorKey: "no_id_mitra",
      header: "No. ID",
    },
    {
      accessorKey: "unit_induk",
      header: "Unit Induk",
    },
    {
      accessorKey: "nama",
      header: "Nama Mitra",
    },
    {
      accessorKey: "status_mb",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status_mb") as string;
        return (
          <Badge variant={status === "LANCAR" ? "default" : "destructive"}>
            {status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "unit",
      header: "Unit",
    },
    {
      accessorKey: "saldo_piutang",
      header: "Saldo Piutang",
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("saldo_piutang"));
        return new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
        }).format(amount);
      },
    },
    {
      accessorKey: "klasifikasi_mitra",
      header: "Klasifikasi Mitra",
      cell: ({ row }) => {
        const klasifikasi = row.getValue("klasifikasi_mitra") as string;
        return klasifikasi || "-";
      },
    },
    {
      accessorKey: "dokumen_checklist",
      header: "Dokumen",
      cell: ({ row }) => {
        const dokumen = row.getValue("dokumen_checklist") as any;
        const completed = getDocumentCompletionCount(dokumen);
        const total = 13; // Total number of document types
        return (
          <Badge variant={completed === total ? "default" : "secondary"}>
            {completed}/{total}
          </Badge>
        );
      },
    },
    {
      accessorKey: "link_dokumen",
      header: "Dokumen",
      cell: ({ row }) => {
        const link = row.getValue("link_dokumen") as string;
        return link ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.open(link, '_blank')}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        ) : null;
      },
    },
    {
      accessorKey: "maps_link",
      header: "Maps",
      cell: ({ row }) => {
        const link = row.getValue("maps_link") as string;
        return link ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.open(link, '_blank')}
          >
            <MapPin className="h-4 w-4" />
          </Button>
        ) : null;
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const mitra = row.original;
        const isAdmin = profile?.role === 'ADMIN';

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-background border shadow-md">
              <DropdownMenuItem
                onClick={() => {
                  setSelectedMitra(mitra);
                  setShowDetail(true);
                }}
              >
                <Eye className="mr-2 h-4 w-4" />
                Lihat Selengkapnya
              </DropdownMenuItem>
              {isAdmin && (
                <>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedMitra(mitra);
                      setShowForm(true);
                    }}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setMitraToDelete(mitra.id);
                      setShowDeleteDialog(true);
                    }}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mitra Management</h1>
          <p className="text-muted-foreground">
            Manage your mitra partners and their information.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {/* Export Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={exportToPDF}>
                <FileText className="mr-2 h-4 w-4" />
                Export PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportToExcel}>
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Export Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* Admin Only Buttons */}
          {profile?.role === 'ADMIN' && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleImportClick}
                disabled={importing}
                className="flex items-center"
              >
                <Upload className="mr-2 h-4 w-4" />
                {importing ? 'Importing...' : 'Import Excel'}
              </Button>
              <Button onClick={() => {
                setSelectedMitra(null);
                setShowForm(true);
              }}>
                <Plus className="mr-2 h-4 w-4" />
                Add Mitra
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileImport}
        style={{ display: 'none' }}
      />

      <DataTable
        columns={columns}
        data={mitras}
        searchKeys={["klasifikasi_mitra", "no_id_mitra", "nama", "status_mb", "unit"]}
        searchPlaceholder="Search by klasifikasi, ID, nama, status, or unit..."
      />

      <FormModal
        open={showForm}
        onOpenChange={setShowForm}
        title={selectedMitra ? "Edit Mitra" : "Add New Mitra"}
        description={selectedMitra ? "Update mitra information." : "Add a new mitra partner."}
      >
        <MitraForm
          mitra={selectedMitra}
          onSuccess={() => {
            setShowForm(false);
            setSelectedMitra(null);
          }}
        />
      </FormModal>

      <FormModal
        open={showDetail}
        onOpenChange={setShowDetail}
        title="Detail Mitra"
        description="Informasi lengkap mitra partner."
      >
        {selectedMitra && <MitraDetail mitra={selectedMitra} />}
      </FormModal>

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Mitra"
        description="Are you sure you want to delete this mitra? This action cannot be undone."
        onConfirm={handleDeleteMitra}
        confirmText="Delete"
        variant="destructive"
      />
    </div>
  );
}