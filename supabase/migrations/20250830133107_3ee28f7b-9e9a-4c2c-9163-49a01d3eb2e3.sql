-- Add demo data for the Mitra Management System

-- Insert demo admin and user profiles (these will be created when users sign up via auth)
-- Note: The profiles table already exists and serves as the users table

-- Insert demo mitra data
INSERT INTO public.mitra (unit_induk, nama, no_id_mitra, status_mb, unit, saldo_piutang, dokumen_checklist, link_dokumen, maps_link) VALUES
('SULUTTENGGO-001', 'PT Mitra Sejahtera Utama', 'MTR-001-2024', 'LANCAR', 'Unit Jakarta Pusat', 15000000, '{"spk": true, "sph": true, "formB": true, "aktaKematian": false, "ktpAhliWaris": true, "kkAhliWaris": true, "suratKeteranganLurah": false, "ahliWarisTidakBersedia": false, "formE": true, "formC": true, "a2": true, "ktp": true, "a1": true}', 'https://docs.google.com/document/d/demo1', 'https://maps.google.com/demo1'),
('SULUTTENGGO-002', 'CV Berkah Mandiri', 'MTR-002-2024', 'BERMASALAH', 'Unit Bandung', 8500000, '{"spk": true, "sph": false, "formB": true, "aktaKematian": true, "ktpAhliWaris": false, "kkAhliWaris": true, "suratKeteranganLurah": true, "ahliWarisTidakBersedia": true, "formE": false, "formC": true, "a2": true, "ktp": true, "a1": false}', 'https://docs.google.com/document/d/demo2', 'https://maps.google.com/demo2'),
('SULUTTENGGO-003', 'PT Jaya Abadi', 'MTR-003-2024', 'LANCAR', 'Unit Surabaya', 12000000, '{"spk": true, "sph": true, "formB": true, "aktaKematian": true, "ktpAhliWaris": true, "kkAhliWaris": true, "suratKeteranganLurah": true, "ahliWarisTidakBersedia": false, "formE": true, "formC": true, "a2": true, "ktp": true, "a1": true}', 'https://docs.google.com/document/d/demo3', 'https://maps.google.com/demo3'),
('SULUTTENGGO-004', 'UD Sumber Rezeki', 'MTR-004-2024', 'BERMASALAH', 'Unit Medan', 6750000, '{"spk": false, "sph": true, "formB": false, "aktaKematian": true, "ktpAhliWaris": true, "kkAhliWaris": false, "suratKeteranganLurah": true, "ahliWarisTidakBersedia": true, "formE": true, "formC": false, "a2": true, "ktp": true, "a1": true}', 'https://docs.google.com/document/d/demo4', 'https://maps.google.com/demo4'),
('SULUTTENGGO-005', 'PT Maju Bersama', 'MTR-005-2024', 'LANCAR', 'Unit Makassar', 9200000, '{"spk": true, "sph": true, "formB": true, "aktaKematian": true, "ktpAhliWaris": true, "kkAhliWaris": true, "suratKeteranganLurah": true, "ahliWarisTidakBersedia": false, "formE": true, "formC": true, "a2": true, "ktp": true, "a1": true}', 'https://docs.google.com/document/d/demo5', 'https://maps.google.com/demo5');

-- Insert demo events data
INSERT INTO public.events (title, description, start_date, end_date, location, status, link_dokumen) VALUES
('Pelatihan Manajemen Keuangan Mitra', 'Pelatihan komprehensif mengenai manajemen keuangan untuk seluruh mitra SULUTTENGGO', '2024-09-15 09:00:00+00', '2024-09-15 16:00:00+00', 'Hotel Grand Indonesia, Jakarta', 'ACTIVE', 'https://docs.google.com/document/d/event1'),
('Workshop Digitalisasi Proses Bisnis', 'Workshop mengenai implementasi teknologi digital dalam proses bisnis mitra', '2024-09-20 08:30:00+00', '2024-09-21 17:00:00+00', 'Convention Center Bandung', 'DRAFT', 'https://docs.google.com/document/d/event2'),
('Audit Tahunan Dokumen Mitra', 'Kegiatan audit tahunan untuk verifikasi kelengkapan dokumen mitra', '2024-10-01 09:00:00+00', '2024-10-03 16:00:00+00', 'Kantor Pusat SULUTTENGGO, Surabaya', 'DRAFT', 'https://docs.google.com/document/d/event3'),
('Sosialisasi Peraturan Baru', 'Sosialisasi mengenai peraturan terbaru yang berlaku untuk seluruh mitra', '2024-08-25 10:00:00+00', '2024-08-25 15:00:00+00', 'Virtual Meeting Platform', 'COMPLETED', 'https://docs.google.com/document/d/event4'),
('Rapat Evaluasi Kinerja Q3', 'Rapat evaluasi kinerja mitra untuk kuartal ketiga 2024', '2024-09-30 13:00:00+00', '2024-09-30 17:00:00+00', 'Ballroom Hotel Santika, Medan', 'ACTIVE', 'https://docs.google.com/document/d/event5');

-- Insert demo notifications (these will be created when users exist)
-- We'll add these programmatically after users are created