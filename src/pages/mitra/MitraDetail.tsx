import { ExternalLink, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Mitra, DokumenChecklist } from '@/types';

interface MitraDetailProps {
  mitra: Mitra;
}

const documentLabels = {
  spk: "SPK",
  sph: "SPH",
  formB: "Form B",
  aktaKematian: "Akta Kematian",
  ktpAhliWaris: "KTP Ahli Waris",
  kkAhliWaris: "KK Ahli Waris",
  suratKeteranganLurah: "Surat Keterangan Lurah",
  ahliWarisTidakBersedia: "Ahli Waris Tidak Bersedia",
  formE: "Form E",
  formC: "Form C",
  a2: "A2",
  ktp: "KTP",
  a1: "A1",
};

export function MitraDetail({ mitra }: MitraDetailProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(amount);
  };

  const getDocumentCompletionCount = (dokumen: any) => {
    if (!dokumen) return 0;
    return Object.values(dokumen).filter(Boolean).length;
  };

  const dokumenChecklist = mitra.dokumen_checklist || {};
  const completedDocuments = getDocumentCompletionCount(dokumenChecklist);
  const totalDocuments = Object.keys(documentLabels).length;

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">Unit Induk</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            {mitra.unit_induk}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">Nama Mitra</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            {mitra.nama}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">No. ID Mitra</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            {mitra.no_id_mitra}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">Status MB</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            <Badge variant={mitra.status_mb === "LANCAR" ? "default" : "destructive"}>
              {mitra.status_mb}
            </Badge>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">Unit</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            {mitra.unit}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">Saldo Piutang</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            {formatCurrency(mitra.saldo_piutang || 0)}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">Klasifikasi Mitra</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            {mitra.klasifikasi_mitra || '-'}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">Tanggal Dibuat</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            {new Date(mitra.created_at).toLocaleDateString('id-ID')}
          </div>
        </div>
      </div>

      {/* Links Section */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">Link Dokumen</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            {mitra.link_dokumen ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(mitra.link_dokumen!, '_blank')}
                className="flex items-center"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Buka Dokumen
              </Button>
            ) : (
              <span className="text-muted-foreground">Tidak ada</span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-muted-foreground">Maps Link</Label>
          <div className="p-3 border rounded-md bg-muted/50">
            {mitra.maps_link ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(mitra.maps_link!, '_blank')}
                className="flex items-center"
              >
                <MapPin className="mr-2 h-4 w-4" />
                Buka Maps
              </Button>
            ) : (
              <span className="text-muted-foreground">Tidak ada</span>
            )}
          </div>
        </div>
      </div>

      <Separator />

      {/* Document Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Dokumen Checklist
            <Badge variant={completedDocuments === totalDocuments ? "default" : "secondary"}>
              {completedDocuments}/{totalDocuments} Lengkap
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(documentLabels).map(([key, label]) => (
              <div key={key} className="flex items-center space-x-2">
                <Checkbox
                  id={key}
                  checked={dokumenChecklist[key as keyof DokumenChecklist] || false}
                  disabled
                />
                <Label htmlFor={key} className="text-sm font-normal">
                  {label}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}