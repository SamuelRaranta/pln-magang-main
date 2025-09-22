import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { Mitra, DokumenChecklist } from '@/types';
import { toast } from '@/hooks/use-toast';

const mitraSchema = z.object({
  unit_induk: z.string().min(1, "Unit Induk is required"),
  nama: z.string().min(1, "Nama Mitra is required"),
  no_id_mitra: z.string().min(1, "No. ID Mitra is required"),
  status_mb: z.enum(['LANCAR', 'BERMASALAH']),
  unit: z.string().min(1, "Unit is required"),
  saldo_piutang: z.number().min(0, "Saldo Piutang must be positive"),
  klasifikasi_mitra: z.string().optional().or(z.literal("")),
  link_dokumen: z.string().url().optional().or(z.literal("")),
  maps_link: z.string().url().optional().or(z.literal("")),
});

type MitraFormData = z.infer<typeof mitraSchema>;

interface MitraFormProps {
  mitra?: Mitra | null;
  onSuccess: () => void;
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

export function MitraForm({ mitra, onSuccess }: MitraFormProps) {
  const [loading, setLoading] = useState(false);
  const [dokumenChecklist, setDokumenChecklist] = useState<DokumenChecklist>({
    spk: false,
    sph: false,
    formB: false,
    aktaKematian: false,
    ktpAhliWaris: false,
    kkAhliWaris: false,
    suratKeteranganLurah: false,
    ahliWarisTidakBersedia: false,
    formE: false,
    formC: false,
    a2: false,
    ktp: false,
    a1: false,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MitraFormData>({
    resolver: zodResolver(mitraSchema),
    defaultValues: {
      unit_induk: mitra?.unit_induk || '',
      nama: mitra?.nama || '',
      no_id_mitra: mitra?.no_id_mitra || '',
      status_mb: mitra?.status_mb || 'LANCAR',
      unit: mitra?.unit || '',
      saldo_piutang: mitra?.saldo_piutang || 0,
      klasifikasi_mitra: mitra?.klasifikasi_mitra || '',
      link_dokumen: mitra?.link_dokumen || '',
      maps_link: mitra?.maps_link || '',
    },
  });

  useEffect(() => {
    if (mitra?.dokumen_checklist) {
      setDokumenChecklist(mitra.dokumen_checklist);
    }
  }, [mitra]);

  const onSubmit = async (data: MitraFormData) => {
    setLoading(true);
    
    try {
      const mitraData = {
        unit_induk: data.unit_induk,
        nama: data.nama,
        no_id_mitra: data.no_id_mitra,
        status_mb: data.status_mb,
        unit: data.unit,
        saldo_piutang: data.saldo_piutang,
        klasifikasi_mitra: data.klasifikasi_mitra || null,
        link_dokumen: data.link_dokumen || null,
        maps_link: data.maps_link || null,
        dokumen_checklist: dokumenChecklist as any,
      };

      if (mitra?.id) {
        // Update existing mitra
        const { error } = await supabase
          .from('mitra')
          .update(mitraData)
          .eq('id', mitra.id);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Mitra updated successfully.",
        });
      } else {
        // Create new mitra
        const { error } = await supabase
          .from('mitra')
          .insert(mitraData);

        if (error) throw error;

        toast({
          title: "Success",
          description: "Mitra created successfully.",
        });
      }

      onSuccess();
    } catch (error) {
      console.error('Error saving mitra:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to ${mitra?.id ? 'update' : 'create'} mitra.`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentChange = (key: keyof DokumenChecklist, value: boolean) => {
    setDokumenChecklist(prev => ({ ...prev, [key]: value }));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="unit_induk">Unit Induk</Label>
          <Input
            id="unit_induk"
            {...register('unit_induk')}
            placeholder="SULUTTENGGO-001"
          />
          {errors.unit_induk && (
            <p className="text-sm text-destructive">{errors.unit_induk.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="nama">Nama Mitra</Label>
          <Input
            id="nama"
            {...register('nama')}
            placeholder="PT Mitra Sejahtera"
          />
          {errors.nama && (
            <p className="text-sm text-destructive">{errors.nama.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="no_id_mitra">No. ID Mitra</Label>
          <Input
            id="no_id_mitra"
            {...register('no_id_mitra')}
            placeholder="MTR-001-2024"
          />
          {errors.no_id_mitra && (
            <p className="text-sm text-destructive">{errors.no_id_mitra.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="status_mb">Status MB</Label>
          <Select
            value={watch('status_mb')}
            onValueChange={(value) => setValue('status_mb', value as 'LANCAR' | 'BERMASALAH')}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LANCAR">LANCAR</SelectItem>
              <SelectItem value="BERMASALAH">BERMASALAH</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="unit">Unit</Label>
          <Input
            id="unit"
            {...register('unit')}
            placeholder="Unit Jakarta Pusat"
          />
          {errors.unit && (
            <p className="text-sm text-destructive">{errors.unit.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="saldo_piutang">Saldo Piutang</Label>
          <Input
            id="saldo_piutang"
            type="number"
            {...register('saldo_piutang', { valueAsNumber: true })}
            placeholder="0"
          />
          {errors.saldo_piutang && (
            <p className="text-sm text-destructive">{errors.saldo_piutang.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="klasifikasi_mitra">Klasifikasi Mitra</Label>
          <Input
            id="klasifikasi_mitra"
            {...register('klasifikasi_mitra')}
            placeholder="Perusahaan Besar/Kecil/Menengah"
          />
          {errors.klasifikasi_mitra && (
            <p className="text-sm text-destructive">{errors.klasifikasi_mitra.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="link_dokumen">Link Dokumen</Label>
          <Input
            id="link_dokumen"
            {...register('link_dokumen')}
            placeholder="https://docs.google.com/..."
          />
          {errors.link_dokumen && (
            <p className="text-sm text-destructive">{errors.link_dokumen.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="maps_link">Maps Link</Label>
          <Input
            id="maps_link"
            {...register('maps_link')}
            placeholder="https://maps.google.com/..."
          />
          {errors.maps_link && (
            <p className="text-sm text-destructive">{errors.maps_link.message}</p>
          )}
        </div>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Dokumen Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(documentLabels).map(([key, label]) => (
              <div key={key} className="flex items-center space-x-2">
                <Checkbox
                  id={key}
                  checked={dokumenChecklist[key as keyof DokumenChecklist]}
                  onCheckedChange={(checked) =>
                    handleDocumentChange(key as keyof DokumenChecklist, checked as boolean)
                  }
                />
                <Label htmlFor={key} className="text-sm font-normal">
                  {label}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end space-x-2">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : mitra?.id ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
}