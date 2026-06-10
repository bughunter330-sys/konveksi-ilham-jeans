import React, { useState, useEffect } from 'react';

// --- MOCK DATABASE (Simulasi Supabase + Prisma) ---
let MOCK_CUSTOMERS = [
  {
    id: 'c1',
    nama: 'Budi Santoso',
    no_telp: '081234567890',
    alamat: 'Jl. Merdeka No. 10, Jakarta',
    size_standar: '32',
    panjang: 100,
    lingkar_perut: 85,
    lebar_bawah: 18,
    paha: 55,
    dengkul: 40,
  },
  {
    id: 'c2',
    nama: 'Siti Aminah',
    no_telp: '089876543210',
    alamat: 'Perumahan Indah, Bandung',
    size_standar: '28',
    panjang: 95,
    lingkar_perut: 78,
    lebar_bawah: 16,
    paha: 50,
    dengkul: 38,
  }
];

let MOCK_ORDERS = [
  {
    id: 'o1',
    customerId: 'c1',
    isPartai: false,
    kategori_item: 'Celana',
    qty: 1,
    warna: 'Biru Dongker',
    jenis_kain: 'Raw Denim 14oz',
    harga_satuan: 250000,
    harga: 250000,
    dp: 100000,
    status: 'SEDANG_DIJAHIT',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'o2',
    customerId: 'c2',
    isPartai: false,
    kategori_item: 'Jaket',
    qty: 1,
    warna: 'Hitam Pekat',
    jenis_kain: 'Stretch',
    harga_satuan: 300000,
    harga: 300000,
    dp: 300000,
    status: 'SELESAI',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'inv-001',
    customerId: 'c1',
    isPartai: true,
    nama_item: 'Celana Kerja Lapangan (Seragam PT)',
    rincian_partai: [
      { ukuran: 'S', qty: 10, harga_satuan: 120000 },
      { ukuran: 'M', qty: 20, harga_satuan: 120000 },
      { ukuran: 'L', qty: 15, harga_satuan: 120000 },
      { ukuran: 'XL', qty: 5, harga_satuan: 120000 }
    ],
    qty: 50,
    harga: 6000000,
    modal: 4000000,
    dp: 3000000,
    status: 'SEDANG_DIJAHIT',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

// --- UTILITY: Dynamic Script Loader untuk Render HTML ke Canvas ---
const loadHtml2Canvas = async () => {
  if (window.html2canvas) return window.html2canvas;
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    script.onload = () => resolve(window.html2canvas);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

// --- UTILITY: Dynamic Script Loader untuk QR Code Scanner ---
const loadHtml5Qrcode = () => {
  return new Promise((resolve, reject) => {
    if (window.Html5QrcodeScanner) {
      resolve(window.Html5QrcodeScanner);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js';
    script.onload = () => resolve(window.Html5QrcodeScanner);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

// --- KOMPONEN UI DASAR ---
const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }) => {
  const baseStyle = "px-4 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 flex justify-center items-center gap-2";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-500",
    outline: "border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-blue-500",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
    success: "bg-green-500 text-white hover:bg-green-600 focus:ring-green-500",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      {children}
    </button>
  );
};

const Input = ({ label, id, type = "text", value, onChange, placeholder, required = false, disabled = false }) => (
  <div className="mb-4 w-full">
    {label && <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
    <input
      type={type}
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
    />
  </div>
);

const Badge = ({ children, variant = 'default' }) => {
  const variants = {
    default: "bg-gray-100 text-gray-800",
    warning: "bg-yellow-100 text-yellow-800 border border-yellow-200",
    success: "bg-green-100 text-green-800 border border-green-200",
    danger: "bg-red-100 text-red-800 border border-red-200",
    info: "bg-blue-100 text-blue-800 border border-blue-200",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${variants[variant]}`}>
      {children}
    </span>
  );
};

const SlideOver = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 overflow-hidden z-50">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />
        <section className="absolute inset-y-0 right-0 pl-10 max-w-full flex sm:pl-16">
          <div className="w-screen max-w-md transform transition ease-in-out duration-500">
            <div className="h-full flex flex-col bg-white shadow-xl overflow-y-scroll">
              <div className="p-6 bg-gray-50 border-b flex justify-between items-center sticky top-0 z-10">
                <h2 className="text-lg font-medium text-gray-900">{title}</h2>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="relative flex-1 p-6">
                {children}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto overflow-x-hidden bg-black/50 p-4">
      <div className="relative w-full max-w-3xl rounded-xl bg-white shadow-2xl my-8">
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors z-10">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        {children}
      </div>
    </div>
  );
};

const BarChart = ({ data }) => {
  const maxVal = Math.max(...data.map(d => Math.max(d.pendapatan, d.laba, 1000)));

  return (
    <div className="w-full mt-4 flex flex-col">
      <div className="flex justify-between items-end h-56 border-b border-gray-200 pb-2 gap-2 sm:gap-4 overflow-x-auto">
        {data.map((item, idx) => (
          <div key={idx} className="flex flex-col items-center justify-end h-full min-w-[40px] flex-1">
            <div className="flex gap-1 items-end h-full w-full justify-center group relative">
              <div className="opacity-0 group-hover:opacity-100 absolute -top-12 bg-gray-800 text-white text-[10px] p-2 rounded pointer-events-none z-10 whitespace-nowrap transition-opacity">
                Pendapatan: Rp {item.pendapatan.toLocaleString('id-ID')}<br/>Laba: Rp {item.laba.toLocaleString('id-ID')}
              </div>
              <div className="bg-blue-500 w-full max-w-[20px] rounded-t-sm transition-all duration-500" style={{ height: `${(item.pendapatan / maxVal) * 100}%` }}></div>
              <div className="bg-green-500 w-full max-w-[20px] rounded-t-sm transition-all duration-500" style={{ height: `${(item.laba / maxVal) * 100}%` }}></div>
            </div>
            <span className="text-[10px] sm:text-xs text-gray-500 mt-2 truncate w-full text-center">{item.label}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-6 mt-4 text-xs font-medium text-gray-600">
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-blue-500 rounded-sm"></div> Pendapatan (Omzet)</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500 rounded-sm"></div> Laba Bersih</div>
      </div>
    </div>
  );
};

const formatRupiah = (angka) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);

// --- KOMPONEN KAMERA SCANNER QR ---
const QRScanner = ({ onScan, onClose }) => {
  useEffect(() => {
    let scanner;
    let isMounted = true;

    loadHtml5Qrcode().then((Html5QrcodeScanner) => {
      if (!isMounted) return;

      // Bersihkan sisa DOM sebelumnya jika ada
      const qrReaderEl = document.getElementById('qr-reader');
      if(qrReaderEl) qrReaderEl.innerHTML = '';

      scanner = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );
      
      scanner.render(
        (decodedText) => {
          if (scanner) {
            scanner.clear().catch(console.error);
          }
          onScan(decodedText);
        },
        (error) => {
          // Abaikan pesan error pemindaian per-frame yang wajar terjadi saat kamera belum menemukan QR
        }
      );
    }).catch(err => console.error("Gagal memuat script QR", err));

    return () => {
      isMounted = false;
      if (scanner) {
        scanner.clear().catch(console.error);
      }
    };
  }, [onScan]);

  return (
    <div className="p-6">
      <h3 className="text-lg font-bold mb-4 text-center text-gray-800">Scan QR Code Pesanan</h3>
      <div id="qr-reader" className="w-full max-w-sm mx-auto overflow-hidden rounded-lg border-2 border-dashed border-blue-300 min-h-[300px] flex flex-col items-center justify-center bg-gray-50"></div>
      <p className="text-xs text-center text-gray-500 mt-4 mb-6">
        Arahkan kamera ke QR Code yang ada di struk pelanggan.<br/>
        <span className="text-blue-500 font-medium">(Pastikan Anda mengizinkan akses kamera pada browser)</span>
      </p>
      <Button variant="outline" className="w-full" onClick={onClose}>Tutup Kamera</Button>
    </div>
  );
};

// --- KOMPONEN CETAK: STRUK KASIR (SATUAN) ---
const ReceiptContent = ({ order }) => {
  if (!order) return null;
  const sisaTagihan = Math.max(0, (order.harga || 0) - (order.dp || 0));
  const isLunas = sisaTagihan === 0;

  return (
    <div className="w-[380px] p-6 bg-white text-black text-sm mx-auto font-mono relative box-border">
      <div className="text-center mb-4">
        <h1 className="text-2xl font-black uppercase tracking-wider mb-1">Ilham Jeans</h1>
        <p className="text-xs text-gray-700">Nyangkring, Cangkring Malang</p>
        <p className="text-xs text-gray-700">Beji, Pasuruan | WA: 0857-3922-9446</p>
      </div>

      <div className="border-b-2 border-dashed border-gray-400 mb-4"></div>

      <div className="text-xs mb-4 space-y-1.5">
        <div className="flex justify-between"><span className="text-gray-600">No. Order:</span> <span className="font-bold">{order.id}</span></div>
        <div className="flex justify-between"><span className="text-gray-600">Tanggal:</span> <span>{new Date(order.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' })}</span></div>
        <div className="flex justify-between"><span className="text-gray-600">Kasir:</span> <span>Admin Utama</span></div>
      </div>

      <div className="border-b-2 border-dashed border-gray-400 mb-4"></div>

      <div className="text-xs mb-4 space-y-1.5 bg-gray-50 p-2 rounded">
        <div className="flex justify-between"><span className="text-gray-600">Pelanggan:</span> <span className="font-bold text-sm uppercase">{order.customer?.nama}</span></div>
        <div className="flex justify-between"><span className="text-gray-600">No. WA:</span> <span>{order.customer?.no_telp}</span></div>
      </div>

      <div className="mb-4">
        <h3 className="font-bold text-[11px] uppercase text-gray-500 mb-2 tracking-widest">Rincian Pesanan</h3>
        <div className="text-xs space-y-2">
          <div>
            <p className="font-bold uppercase text-sm mb-1">
              {order.kategori_item === 'Lainnya' ? order.custom_item_name : (order.kategori_item || 'Celana')} - {order.warna}
            </p>
            <p className="text-gray-600">Kain : {order.jenis_kain}</p>
            <div className="flex justify-between mt-1.5 items-end">
              <span>{order.qty} pcs x {formatRupiah((order.harga / order.qty) || 0)}</span>
              <span className="font-bold text-sm">{formatRupiah(order.harga || 0)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4 border border-gray-300 p-2.5 rounded shadow-sm">
        <h3 className="font-bold text-[10px] uppercase mb-2 text-gray-500 border-b border-gray-200 pb-1">
          Data Ukuran (Size: {order.customer?.size_standar || '-'})
        </h3>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
          <div className="flex justify-between"><span>Panjang:</span> <strong>{order.customer?.panjang || '-'} cm</strong></div>
          <div className="flex justify-between"><span>L. Perut:</span> <strong>{order.customer?.lingkar_perut || '-'} cm</strong></div>
          <div className="flex justify-between"><span>L. Bawah:</span> <strong>{order.customer?.lebar_bawah || '-'} cm</strong></div>
          <div className="flex justify-between"><span>Paha:</span> <strong>{order.customer?.paha || '-'} cm</strong></div>
          <div className="flex justify-between col-span-2"><span>Dengkul:</span> <strong>{order.customer?.dengkul || '-'} cm</strong></div>
        </div>
      </div>

      <div className="border-b-2 border-dashed border-gray-400 mb-4"></div>

      <div className="text-xs space-y-1.5 mb-6">
        <div className="flex justify-between"><span className="text-gray-600">Total Harga:</span><span className="font-bold">{formatRupiah(order.harga || 0)}</span></div>
        <div className="flex justify-between"><span className="text-gray-600">Telah Dibayar (DP):</span><span>{formatRupiah(order.dp || 0)}</span></div>
        <div className="flex justify-between text-sm font-black mt-2 pt-2 border-t-2 border-gray-800">
          <span>SISA TAGIHAN:</span><span>{formatRupiah(sisaTagihan)}</span>
        </div>
      </div>

      <div className="text-center mb-6 relative">
        <div className={`inline-block px-5 py-1.5 border-4 font-black text-xl tracking-widest uppercase transform -rotate-3 rounded-sm opacity-90 ${isLunas ? 'border-green-600 text-green-600' : 'border-red-600 text-red-600'}`}>
          {isLunas ? 'L U N A S' : 'BELUM LUNAS'}
        </div>
      </div>

      {/* --- FITUR QR CODE (HANYA MUNCUL DI STRUK CUSTOM) --- */}
      <div className="text-center mb-4 flex flex-col items-center justify-center">
        <img
          src={`https://bwipjs-api.metafloor.com/?bcid=qrcode&text=${encodeURIComponent(order.id)}&scale=3`}
          alt={`QR Code ${order.id}`}
          className="h-20 w-20 opacity-90 mix-blend-multiply"
        />
        <span className="text-[9px] text-gray-400 mt-2">Scan QR untuk pencarian cepat</span>
      </div>

      <div className="border-b-2 border-dashed border-gray-400 mb-4"></div>

      <div className="text-center text-[10px] text-gray-500 leading-relaxed">
        <p className="font-bold text-gray-700 mb-1">Terima kasih atas pesanan Anda!</p>
        <p>Barang yang sudah dipesan/dijahit tidak dapat ditukar/dikembalikan.</p>
        <p className="mt-3 text-gray-400 tracking-widest uppercase text-[8px]">Powered by Konveksi Ilham Jeans</p>
      </div>
    </div>
  );
};

// --- KOMPONEN CETAK: INVOICE FORMAL (PARTAI) ---
const InvoiceContent = ({ order }) => {
  if (!order) return null;
  const sisaTagihan = Math.max(0, (order.harga || 0) - (order.dp || 0));
  const isLunas = sisaTagihan === 0;

  return (
    <div className="w-[800px] min-h-[1131px] bg-white text-gray-800 font-sans relative flex flex-col box-border mx-auto shadow-sm">
      {/* Accent Header */}
      <div className="h-4 w-full bg-blue-900 absolute top-0 left-0"></div>
      
      <div className="p-12 flex-1 flex flex-col">
        {/* Header Invoice - PROFESSIONAL REDESIGN */}
        <div className="flex justify-between items-end border-b-2 border-gray-200 pb-6 mb-8 mt-2">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-900 text-white flex items-center justify-center font-black text-3xl rounded-lg shadow-sm">
              IJ
            </div>
            <div>
              <h1 className="text-3xl font-black text-blue-900 tracking-tight uppercase">Konveksi Ilham Jeans</h1>
              <p className="text-gray-500 mt-1 text-sm font-medium">Nyangkring, Cangkring Malang, Beji, Pasuruan</p>
              <p className="text-gray-500 text-sm font-medium flex items-center gap-1.5 mt-0.5">
                <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                0857-3922-9446
              </p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-5xl font-black text-blue-900 tracking-widest mb-1 uppercase">Invoice</h2>
            <p className="text-gray-500 font-bold tracking-widest text-lg">{order.id.toUpperCase()}</p>
          </div>
        </div>

        {/* Info Penagihan & Invoice Detail Box */}
        <div className="mb-8 flex justify-between items-start gap-8">
          {/* Bill To */}
          <div className="flex-1 bg-gray-50 p-6 rounded-xl border border-gray-200">
            <h3 className="text-blue-900 text-xs font-black uppercase tracking-widest mb-3">Ditagihkan Kepada:</h3>
            <p className="text-xl font-black text-gray-900 uppercase">{order.customer?.nama}</p>
            <p className="text-gray-600 mt-2 leading-relaxed text-sm max-w-sm">{order.customer?.alamat || '-'}</p>
            <p className="text-gray-600 mt-2 font-medium flex items-center gap-2 text-sm">
               <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
               {order.customer?.no_telp}
            </p>
          </div>

          {/* Invoice Summary Box */}
          <div className="w-72 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm flex-shrink-0">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <span className="text-gray-500 text-sm font-medium">Tanggal</span>
              <span className="font-bold text-gray-900 text-sm">{new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 border-b border-gray-100">
              <span className="text-gray-500 text-sm font-medium">Jatuh Tempo</span>
              <span className="font-bold text-gray-900 text-sm">Saat Selesai</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-blue-50/30">
              <span className="text-gray-500 text-sm font-medium">Status</span>
              <span className={`text-xs font-black px-3 py-1 rounded-md uppercase tracking-wider ${isLunas ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {isLunas ? 'LUNAS' : 'BELUM LUNAS'}
              </span>
            </div>
          </div>
        </div>

        {/* Tabel Pesanan */}
        <table className="w-full mb-8 border-collapse">
          <thead>
            <tr className="bg-blue-900 text-white text-left text-sm uppercase tracking-wider">
              <th className="p-4 font-semibold rounded-tl-lg">Deskripsi Pesanan</th>
              <th className="p-4 font-semibold text-center w-24">Qty</th>
              <th className="p-4 font-semibold text-right w-40">Harga Satuan</th>
              <th className="p-4 font-semibold text-right w-48 rounded-tr-lg">Total Harga</th>
            </tr>
          </thead>
          <tbody>
            {order.rincian_partai && order.rincian_partai.map((item, idx) => (
              <tr key={idx} className={`border-b border-gray-200 text-sm ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                <td className="p-4 align-top">
                  {idx === 0 && <p className="font-bold text-gray-900 text-base mb-2">{order.nama_item}</p>}
                  <p className="text-gray-600 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block"></span>
                    Ukuran / Size: <span className="font-bold text-gray-900 px-2 py-0.5 bg-gray-200 rounded">{item.ukuran}</span>
                  </p>
                </td>
                <td className="p-4 text-center align-middle font-bold text-gray-900">
                  {item.qty} <span className="text-xs font-normal text-gray-500">pcs</span>
                </td>
                <td className="p-4 text-right align-middle text-gray-700 font-medium">
                  {formatRupiah(item.harga_satuan || 0)}
                </td>
                <td className="p-4 text-right align-middle font-bold text-gray-900 text-base">
                  {formatRupiah((item.qty || 0) * (item.harga_satuan || 0))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Ringkasan & Catatan */}
        <div className="flex justify-between items-start mt-4">
          {/* Kolom Kiri: Catatan */}
          <div className="w-1/2 pr-8">
            <div className="bg-blue-50/50 p-5 border-l-4 border-blue-900 rounded-r-lg text-xs shadow-sm">
              <h4 className="font-bold text-blue-900 mb-3 uppercase tracking-wider flex items-center gap-2">
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 Catatan & Ketentuan:
              </h4>
              <ul className="list-disc list-outside ml-4 text-blue-800 space-y-2.5 font-medium leading-relaxed">
                <li>Wajib DP (Down Payment) minimal <strong>50%</strong> untuk memulai proses produksi.</li>
                <li>Barang akan dikirim atau dapat diambil setelah pelunasan selesai <strong>100%</strong>.</li>
              </ul>
            </div>
          </div>

          {/* Kolom Kanan: Rincian Harga */}
          <div className="w-1/2 max-w-sm">
            <div className="flex justify-between py-3 border-b border-gray-200 text-sm">
              <span className="text-gray-500 font-medium">Subtotal</span>
              <span className="font-bold text-gray-900 text-base">{formatRupiah(order.harga || 0)}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200 text-sm">
              <span className="text-gray-500 font-medium">Telah Dibayar (DP)</span>
              <span className="font-bold text-green-600 text-base">{formatRupiah(order.dp || 0)}</span>
            </div>
            <div className="flex justify-between py-5 border-b-4 border-gray-900 text-2xl font-black mt-2 bg-gray-50 px-4 rounded-t-lg">
              <span className="text-gray-800">Sisa Tagihan</span>
              <span className="text-red-600">{formatRupiah(sisaTagihan)}</span>
            </div>
          </div>
        </div>

        {/* Signature Footer */}
        <div className="mt-auto pt-20 pb-8 flex justify-between px-12">
          <div className="text-center">
            <p className="mb-24 text-gray-500 font-medium tracking-wide">Hormat Kami,</p>
            <p className="font-bold border-t-2 border-gray-300 pt-3 inline-block w-64 text-gray-800 uppercase tracking-wider text-sm">Konveksi Ilham Jeans</p>
          </div>
          <div className="text-center">
            <p className="mb-24 text-gray-500 font-medium tracking-wide">Penerima,</p>
            <p className="font-bold border-t-2 border-gray-300 pt-3 inline-block w-64 text-gray-800 uppercase tracking-wider text-sm">{order.customer?.nama}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- HALAMAN DASHBOARD UTAMA ---
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [searchCustomerQuery, setSearchCustomerQuery] = useState('');
  const [searchOrderQuery, setSearchOrderQuery] = useState('');
  const [chartTimeframe, setChartTimeframe] = useState('7d');
  
  const [previewingOrder, setPreviewingOrder] = useState(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  
  const [isScannerOpen, setIsScannerOpen] = useState(false); // State Kamera Scanner
  
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [actionSuccessOrder, setActionSuccessOrder] = useState(null);
  const [successActionType, setSuccessActionType] = useState('');

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [searchPhone, setSearchPhone] = useState('');
  const [isCustomerFound, setIsCustomerFound] = useState(false);
  
  const [formData, setFormData] = useState({
    id: '', orderId: '', nama: '', no_telp: '', alamat: '',
    isPartai: false, 
    kategori_item: 'Celana', custom_item_name: '',
    size_standar: '', 
    panjang: '', lingkar_perut: '', lebar_bawah: '', paha: '', dengkul: '', warna: '', jenis_kain: '', qty_satuan: 1, harga_satuan: '',
    nama_item: '', rincian_partai: [{ ukuran: '', qty: 1, harga_satuan: '' }], qty: 0,
    harga: '', dp: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    const ordersWithCustomer = MOCK_ORDERS.map(order => ({
      ...order,
      customer: MOCK_CUSTOMERS.find(c => c.id === order.customerId)
    })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setOrders(ordersWithCustomer);
    setCustomers([...MOCK_CUSTOMERS].reverse());
  };

  const showAlert = (title, message) => {
    setConfirmDialog({
      isOpen: true,
      title: title,
      message: message,
      buttons: [{ text: 'OK', variant: 'primary', onClick: () => setConfirmDialog(null) }]
    });
  };

  const handleSearchCustomer = (e) => {
    e.preventDefault();
    const foundCustomer = MOCK_CUSTOMERS.find(c => c.no_telp === searchPhone);
    if (foundCustomer) {
      setIsCustomerFound(true);
      setFormData(prev => ({
        ...prev, ...foundCustomer,
        kategori_item: 'Celana', custom_item_name: '', qty_satuan: 1, harga_satuan: '', warna: '', jenis_kain: '', 
        nama_item: '', rincian_partai: [{ ukuran: '', qty: 1, harga_satuan: '' }], qty: 0, harga: '', dp: ''
      }));
      showAlert('Data Ditemukan', `Data pelanggan atas nama ${foundCustomer.nama} berhasil dimuat.`);
    } else {
      setIsCustomerFound(false);
      setFormData(prev => ({
        ...prev, id: '', orderId: '', nama: '', no_telp: searchPhone, alamat: '', size_standar: '',
        kategori_item: 'Celana', custom_item_name: '', qty_satuan: 1, harga_satuan: '', panjang: '', lingkar_perut: '', lebar_bawah: '', paha: '', dengkul: '',
        warna: '', jenis_kain: '', nama_item: '', rincian_partai: [{ ukuran: '', qty: 1, harga_satuan: '' }], qty: 0, harga: '', dp: ''
      }));
      showAlert('Belum Terdaftar', 'Data pelanggan tidak ditemukan. Silakan isi form sebagai pelanggan baru.');
    }
  };

  const handleScanResult = (decodedText) => {
    setSearchOrderQuery(decodedText);
    setIsScannerOpen(false);
    showAlert('Scan Berhasil', `Mencari ID Pesanan: ${decodedText}`);
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    let newFormData = { ...formData, [id]: value };

    if (newFormData.isPartai && (id === 'qty' || id === 'harga_satuan')) {
       const q = Number(newFormData.qty) || 0;
       const hs = Number(newFormData.harga_satuan) || 0;
       newFormData.harga = q * hs;
    }
    
    if (!newFormData.isPartai && (id === 'qty_satuan' || id === 'harga_satuan')) {
       const q = Number(newFormData.qty_satuan) || 1;
       const hs = Number(newFormData.harga_satuan) || 0;
       newFormData.harga = q * hs;
    }

    setFormData(newFormData);
  };

  const handleChangeRincian = (index, field, value) => {
    const newRincian = [...formData.rincian_partai];
    newRincian[index][field] = value;
    
    let newTotalHarga = formData.harga;
    let newTotalQty = formData.qty;

    if (field === 'qty' || field === 'harga_satuan') {
       newTotalHarga = newRincian.reduce((sum, item) => sum + ((Number(item.qty)||0) * (Number(item.harga_satuan)||0)), 0);
       newTotalQty = newRincian.reduce((sum, item) => sum + (Number(item.qty)||0), 0);
    }

    setFormData({ ...formData, rincian_partai: newRincian, harga: newTotalHarga, qty: newTotalQty });
  };

  const handleAddRincianRow = () => {
    setFormData({
      ...formData,
      rincian_partai: [...formData.rincian_partai, { ukuran: '', qty: 1, harga_satuan: '' }]
    });
  };

  const handleRemoveRincianRow = (index) => {
    const newRincian = formData.rincian_partai.filter((_, i) => i !== index);
    const newTotalHarga = newRincian.reduce((sum, item) => sum + ((Number(item.qty)||0) * (Number(item.harga_satuan)||0)), 0);
    const newTotalQty = newRincian.reduce((sum, item) => sum + (Number(item.qty)||0), 0);
    setFormData({ ...formData, rincian_partai: newRincian, harga: newTotalHarga, qty: newTotalQty });
  };

  const togglePartai = (val) => {
    setFormData({ ...formData, isPartai: val, harga: '', dp: '', harga_satuan: '', rincian_partai: [{ ukuran: '', qty: 1, harga_satuan: '' }], qty: 0 });
  };

  const handleSetDP50 = () => {
    const harga = Number(formData.harga) || 0;
    setFormData(prev => ({ ...prev, dp: harga / 2 }));
  };

  const handleSetLunas = () => {
    const harga = Number(formData.harga) || 0;
    setFormData(prev => ({ ...prev, dp: harga }));
  };

  const handleSaveOrder = (e) => {
    e.preventDefault();
    if (!formData.nama || !formData.no_telp) {
      showAlert('Peringatan Validasi', 'Mohon lengkapi Nama dan No WA Pemesan.'); return;
    }
    if (!formData.isPartai && (!formData.warna || !formData.jenis_kain)) {
      showAlert('Peringatan Validasi', 'Mohon lengkapi Warna dan Jenis Kain Celana.'); return;
    }
    if (formData.isPartai && !formData.nama_item) {
      showAlert('Peringatan Validasi', 'Mohon lengkapi Nama Item/Proyek untuk pesanan partai.'); return;
    }
    if (formData.isPartai && formData.rincian_partai.some(r => !r.ukuran || !r.qty || !r.harga_satuan)) {
      showAlert('Peringatan Validasi', 'Mohon lengkapi seluruh rincian ukuran, kuantitas, dan harga di tabel pesanan partai.'); return;
    }

    let customerIdToUse = formData.id || `c${Date.now()}`;

    // Update / Create Customer
    const existingCust = MOCK_CUSTOMERS.find(c => c.id === customerIdToUse);
    if (existingCust) {
      MOCK_CUSTOMERS = MOCK_CUSTOMERS.map(c => 
        c.id === customerIdToUse ? { 
          ...c, nama: formData.nama, no_telp: formData.no_telp, alamat: formData.alamat, size_standar: formData.size_standar || c.size_standar,
          panjang: Number(formData.panjang) || c.panjang, lingkar_perut: Number(formData.lingkar_perut) || c.lingkar_perut,
          lebar_bawah: Number(formData.lebar_bawah) || c.lebar_bawah, paha: Number(formData.paha) || c.paha, dengkul: Number(formData.dengkul) || c.dengkul
        } : c
      );
    } else {
      MOCK_CUSTOMERS.push({
        id: customerIdToUse, nama: formData.nama, no_telp: formData.no_telp, alamat: formData.alamat, size_standar: formData.size_standar || '',
        panjang: Number(formData.panjang)||0, lingkar_perut: Number(formData.lingkar_perut)||0,
        lebar_bawah: Number(formData.lebar_bawah)||0, paha: Number(formData.paha)||0, dengkul: Number(formData.dengkul)||0
      });
    }

    if (formData.orderId) {
      // PROSES EDIT PESANAN EKSISTING
      MOCK_ORDERS = MOCK_ORDERS.map(o => o.id === formData.orderId ? {
        ...o,
        isPartai: formData.isPartai,
        kategori_item: formData.isPartai ? '' : formData.kategori_item,
        custom_item_name: formData.isPartai ? '' : formData.custom_item_name,
        warna: formData.isPartai ? '' : formData.warna,
        jenis_kain: formData.isPartai ? '' : formData.jenis_kain,
        qty: formData.isPartai ? formData.qty : (Number(formData.qty_satuan) || 1),
        harga_satuan: formData.isPartai ? 0 : (Number(formData.harga_satuan) || 0),
        nama_item: formData.isPartai ? formData.nama_item : '',
        rincian_partai: formData.isPartai ? [...formData.rincian_partai] : [],
        harga: Number(formData.harga) || 0,
        dp: Number(formData.dp) || 0,
      } : o);
      showAlert('Berhasil', 'Pesanan berhasil diperbarui!');
    } else {
      // PROSES BUAT PESANAN BARU
      const newOrder = {
        id: formData.isPartai ? `inv-${Date.now().toString().slice(-6)}` : `o${Date.now()}`,
        customerId: customerIdToUse,
        isPartai: formData.isPartai,
        kategori_item: formData.isPartai ? '' : formData.kategori_item,
        custom_item_name: formData.isPartai ? '' : formData.custom_item_name,
        warna: formData.isPartai ? '' : formData.warna,
        jenis_kain: formData.isPartai ? '' : formData.jenis_kain,
        qty: formData.isPartai ? formData.qty : (Number(formData.qty_satuan) || 1),
        harga_satuan: formData.isPartai ? 0 : (Number(formData.harga_satuan) || 0),
        nama_item: formData.isPartai ? formData.nama_item : '',
        rincian_partai: formData.isPartai ? [...formData.rincian_partai] : [],
        harga: Number(formData.harga) || 0,
        dp: Number(formData.dp) || 0,
        status: 'SEDANG_DIJAHIT',
        createdAt: new Date().toISOString()
      };
      MOCK_ORDERS.push(newOrder);
      showAlert('Berhasil', 'Pesanan berhasil dibuat!');
    }

    fetchData();
    setIsSlideOverOpen(false);
    resetForm();
  };

  const handleEditOrder = (order) => {
    const customer = customers.find(c => c.id === order.customerId);
    setFormData({
      id: customer?.id || '',
      orderId: order.id,
      nama: customer?.nama || '',
      no_telp: customer?.no_telp || '',
      alamat: customer?.alamat || '',
      isPartai: order.isPartai || false,
      size_standar: customer?.size_standar || '',
      kategori_item: order.kategori_item || 'Celana',
      custom_item_name: order.custom_item_name || '',
      qty_satuan: order.qty || 1,
      panjang: customer?.panjang || '',
      lingkar_perut: customer?.lingkar_perut || '',
      lebar_bawah: customer?.lebar_bawah || '',
      paha: customer?.paha || '',
      dengkul: customer?.dengkul || '',
      warna: order.warna || '',
      jenis_kain: order.jenis_kain || '',
      nama_item: order.nama_item || '',
      rincian_partai: order.rincian_partai ? [...order.rincian_partai] : [{ ukuran: '', qty: 1, harga_satuan: '' }],
      qty: order.qty || 0,
      harga_satuan: order.isPartai ? '' : (order.harga_satuan || (order.harga / order.qty) || ''),
      harga: order.harga || '',
      dp: order.dp || 0
    });
    setIsSlideOverOpen(true);
    setIsCustomerFound(true);
  };

  const executeSetSelesai = (order, willLunas) => {
      MOCK_ORDERS = MOCK_ORDERS.map(o => o.id === order.id ? { 
        ...o, 
        status: 'SELESAI',
        dp: willLunas ? o.harga : o.dp,
        completedAt: new Date().toISOString()
      } : o);
      fetchData();
      
      const targetOrder = { ...order, status: 'SELESAI', dp: willLunas ? order.harga : order.dp };
      setActionSuccessOrder(targetOrder);
      setSuccessActionType(willLunas ? 'LUNAS_DAN_SELESAI' : 'SELESAI');
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    const order = MOCK_ORDERS.find(o => o.id === orderId);
    if (!order) return;

    if (newStatus === 'SELESAI') {
      const sisaTagihan = Math.max(0, (order.harga || 0) - (order.dp || 0));

      if (sisaTagihan > 0) {
         setConfirmDialog({
           isOpen: true,
           title: 'Penyelesaian & Pelunasan',
           message: `Pesanan ini belum lunas (Sisa Tagihan: Rp ${sisaTagihan.toLocaleString('id-ID')}).\n\nApakah Anda ingin menerima pelunasan sekaligus menandainya Selesai?`,
           buttons: [
             { text: 'Batal', variant: 'outline', onClick: () => setConfirmDialog(null) },
             { text: 'Hanya Selesai', variant: 'secondary', onClick: () => {
                 setConfirmDialog(null);
                 executeSetSelesai(order, false);
             }},
             { text: 'Lunas & Selesai', variant: 'primary', onClick: () => {
                 setConfirmDialog(null);
                 executeSetSelesai(order, true);
             }}
           ]
         });
      } else {
         setConfirmDialog({
           isOpen: true,
           title: 'Konfirmasi Penyelesaian',
           message: 'Apakah Anda yakin pesanan jahitan ini sudah selesai dan siap diambil pelanggan?',
           buttons: [
             { text: 'Batal', variant: 'outline', onClick: () => setConfirmDialog(null) },
             { text: 'Ya, Selesai', variant: 'primary', onClick: () => {
                 setConfirmDialog(null);
                 executeSetSelesai(order, false);
             }}
           ]
         });
      }
    } else {
      setConfirmDialog({
           isOpen: true,
           title: 'Konfirmasi Perubahan Status',
           message: `Yakin ingin mengubah status pesanan ini menjadi ${newStatus.replace('_', ' ')}?`,
           buttons: [
             { text: 'Batal', variant: 'outline', onClick: () => setConfirmDialog(null) },
             { text: 'Ya, Ubah', variant: 'primary', onClick: () => {
                 setConfirmDialog(null);
                 MOCK_ORDERS = MOCK_ORDERS.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
                 fetchData();
             }}
           ]
      });
    }
  };

  const handleUpdatePayment = (orderId) => {
    const order = MOCK_ORDERS.find(o => o.id === orderId);
    if(order) {
      const remaining = (order.harga || 0) - (order.dp || 0);
      setConfirmDialog({
        isOpen: true,
        title: 'Terima Pelunasan Kasir',
        message: `Total Sisa Tagihan untuk pesanan ini adalah Rp ${remaining.toLocaleString('id-ID')}.\n\nTandai transaksi ini sebagai LUNAS?`,
        buttons: [
          { text: 'Batal', variant: 'outline', onClick: () => setConfirmDialog(null) },
          { text: 'Ya, Lunas', variant: 'primary', onClick: () => {
             setConfirmDialog(null);
             MOCK_ORDERS = MOCK_ORDERS.map(o => o.id === orderId ? { ...o, dp: o.harga } : o);
             fetchData();
             
             const targetOrder = { ...order, dp: order.harga };
             setActionSuccessOrder(targetOrder);
             setSuccessActionType('LUNAS');
          }}
        ]
      });
    }
  };

  const resetForm = () => {
    setSearchPhone('');
    setIsCustomerFound(false);
    setFormData({
      id: '', orderId: '', nama: '', no_telp: '', alamat: '', isPartai: false, size_standar: '',
      kategori_item: 'Celana', custom_item_name: '', qty_satuan: 1, harga_satuan: '', panjang: '', lingkar_perut: '', lebar_bawah: '', paha: '', dengkul: '',
      warna: '', jenis_kain: '', nama_item: '', rincian_partai: [{ ukuran: '', qty: 1, harga_satuan: '' }], qty: 0,
      harga: '', dp: ''
    });
  };

  const handleDeleteCustomer = (customerId, customerName) => {
      setConfirmDialog({
        isOpen: true,
        title: 'Hapus Data Pelanggan',
        message: `Yakin ingin menghapus data pelanggan atas nama "${customerName}" secara permanen?\n\nPERINGATAN: Semua riwayat pesanan (invoice, piutang, dll.) dari pelanggan ini juga akan ikut terhapus!`,
        buttons: [
          { text: 'Batal', variant: 'outline', onClick: () => setConfirmDialog(null) },
          { text: 'Ya, Hapus Semua', variant: 'danger', onClick: () => {
             setConfirmDialog(null);
             MOCK_CUSTOMERS = MOCK_CUSTOMERS.filter(c => c.id !== customerId);
             MOCK_ORDERS = MOCK_ORDERS.filter(o => o.customerId !== customerId);
             fetchData();
             showAlert('Berhasil', `Data pelanggan ${customerName} beserta riwayat pesanannya telah dihapus.`);
          }}
        ]
      });
  };

  // --- LOGIKA CETAK & SIMPAN GAMBAR (html2canvas) ---
  const executePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setTimeout(() => setIsPrinting(false), 500);
    }, 100);
  };

  const handleSaveImage = async (order) => {
    setIsProcessingImage(true);
    try {
      const html2canvas = await loadHtml2Canvas();
      const element = document.getElementById('receipt-capture-area');
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${order.isPartai ? 'Invoice' : 'Struk'}_${order.id}.png`;
      a.click();
    } catch (err) {
      console.error(err);
      showAlert('Gagal', 'Gagal menyimpan gambar. Pastikan browser mendukung fitur ini.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleShareWhatsAppImage = async (order) => {
    if (!order || !order.customer) return;
    setIsProcessingImage(true);

    try {
      const html2canvas = await loadHtml2Canvas();
      const element = document.getElementById('receipt-capture-area');
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      
      let text = `Halo *${order.customer.nama}*,\nBerikut kami lampirkan dokumen rincian pesanan Anda. Terima kasih telah mempercayakan pesanan Anda pada Konveksi Ilham Jeans!`;
      
      if (navigator.canShare && navigator.canShare({ files: [new File([blob], 'invoice.png', { type: 'image/png' })] })) {
        const file = new File([blob], `${order.isPartai ? 'Invoice' : 'Struk'}_${order.id}.png`, { type: 'image/png' });
        await navigator.share({
          files: [file],
          title: `Dokumen Pesanan ${order.id}`,
          text: text
        });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${order.isPartai ? 'Invoice' : 'Struk'}_${order.id}.png`;
        a.click();
        URL.revokeObjectURL(url);

        let phone = order.customer.no_telp.replace(/\D/g, '');
        if (phone.startsWith('0')) phone = '62' + phone.substring(1);
        
        const fallbackText = encodeURIComponent(text + '\n\n*(Silakan lampirkan gambar struk yang baru saja terunduh ke dalam chat ini)*');
        window.open(`https://wa.me/${phone}?text=${fallbackText}`, '_blank');
      }
    } catch (err) {
      console.error(err);
      showAlert('Gagal', 'Gagal memproses gambar untuk dibagikan.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  // --- LOGIKA FILTER PENCARIAN & GRAFIK ---
  const activeOrders = orders.filter(o => o.status === 'SEDANG_DIJAHIT')
                             .filter(o => 
                                o.id.toLowerCase().includes(searchOrderQuery.toLowerCase()) || // FITUR BARCODE SEARCH
                                o.customer?.nama.toLowerCase().includes(searchOrderQuery.toLowerCase()) || 
                                o.customer?.no_telp.includes(searchOrderQuery)
                             );

  const filteredCustomers = customers.filter(c =>
      c.nama.toLowerCase().includes(searchCustomerQuery.toLowerCase()) || c.no_telp.includes(searchCustomerQuery)
  );

  const totalOmzet = orders.reduce((sum, order) => sum + (order.harga || 0), 0);
  const totalUangMasuk = orders.reduce((sum, order) => sum + (order.dp || 0), 0);
  const totalPiutang = orders.reduce((sum, order) => sum + Math.max(0, (order.harga || 0) - (order.dp || 0)), 0);
  const totalLaba = orders.reduce((sum, order) => sum + ((order.harga || 0) - (order.modal || 0)), 0);

  const generateChartData = () => {
    const data = [];
    const now = new Date();

    if (chartTimeframe === '7d') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now); d.setDate(d.getDate() - i);
        data.push({ key: d.toISOString().split('T')[0], label: d.toLocaleDateString('id-ID', { weekday: 'short' }), pendapatan: 0, laba: 0 });
      }
    } else if (chartTimeframe === '1m') {
      for(let i=3; i>=0; i--) data.push({ key: i, label: `Mgg -${i+1}`, pendapatan: 0, laba: 0 });
    } else if (chartTimeframe === '3m') {
      for(let i=2; i>=0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        data.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('id-ID', { month: 'short' }), pendapatan: 0, laba: 0 });
      }
    } else if (chartTimeframe === '1y') {
      for(let i=11; i>=0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        data.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('id-ID', { month: 'short' }), pendapatan: 0, laba: 0 });
      }
    }

    orders.forEach(order => {
      const orderDate = new Date(order.createdAt);
      let targetKey = null;

      if (chartTimeframe === '7d') { targetKey = orderDate.toISOString().split('T')[0]; } 
      else if (chartTimeframe === '1m') {
          const diffDays = Math.floor((now - orderDate) / (1000 * 60 * 60 * 24));
          if (diffDays <= 28) targetKey = Math.floor(diffDays / 7);
      } 
      else if (chartTimeframe === '3m' || chartTimeframe === '1y') { targetKey = `${orderDate.getFullYear()}-${orderDate.getMonth()}`; }

      const bucket = data.find(b => b.key === targetKey);
      if (bucket) {
          bucket.pendapatan += (order.harga || 0);
          bucket.laba += ((order.harga || 0) - (order.modal || 0));
      }
    });

    if(chartTimeframe === '1m') return data.reverse(); 
    return data;
  };

  return (
    <>
      {/* --- CUSTOM DIALOG CONFIRM/ALERT --- */}
      {confirmDialog && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full transform transition-all">
            <h3 className="text-lg font-bold text-gray-900 mb-2">{confirmDialog.title}</h3>
            <p className="text-gray-600 mb-8 whitespace-pre-wrap leading-relaxed">{confirmDialog.message}</p>
            <div className="flex justify-end gap-3 flex-wrap">
              {confirmDialog.buttons?.map((btn, i) => (
                <Button key={i} variant={btn.variant || 'primary'} onClick={btn.onClick}>
                  {btn.text}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className={`flex h-screen bg-gray-100 font-sans ${isPrinting ? 'print:hidden' : ''}`}>
        
        {/* --- SIDEBAR NAVIGASI --- */}
        <div className="w-64 bg-white shadow-md flex flex-col z-10 hidden md:flex">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-xl font-black text-blue-900 tracking-tight">Konveksi <span className="text-blue-600">Ilham Jeans</span></h1>
            <p className="text-xs text-gray-500 mt-1">Admin Dashboard</p>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
              <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> Dashboard
            </button>
            <button onClick={() => setActiveTab('customers')} className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'customers' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
               <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg> Database Pelanggan
            </button>
            <button onClick={() => setActiveTab('accounting')} className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'accounting' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
               <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg> Laporan Keuangan
            </button>
          </nav>
        </div>

        {/* --- AREA KONTEN UTAMA --- */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-white shadow-sm z-0">
            <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
               <div className="flex items-center md:hidden">
                  <h1 className="text-xl font-black text-blue-900 tracking-tight mr-4">Konveksi <span className="text-blue-600">Ilham Jeans</span></h1>
               </div>
               <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate hidden md:block">
                {activeTab === 'dashboard' ? 'Overview' : activeTab === 'customers' ? 'Database Pelanggan' : 'Laporan Keuangan & Piutang'}
              </h2>
              <Button onClick={() => { resetForm(); setIsSlideOverOpen(true); }} className="shadow-sm">
                + Pesanan Baru
              </Button>
            </div>
             <div className="flex md:hidden border-t">
                <button onClick={() => setActiveTab('dashboard')} className={`flex-1 py-3 text-center text-sm font-medium border-b-2 ${activeTab === 'dashboard' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'}`}>Dashboard</button>
                <button onClick={() => setActiveTab('customers')} className={`flex-1 py-3 text-center text-sm font-medium border-b-2 ${activeTab === 'customers' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'}`}>Pelanggan</button>
                <button onClick={() => setActiveTab('accounting')} className={`flex-1 py-3 text-center text-sm font-medium border-b-2 ${activeTab === 'accounting' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'}`}>Keuangan</button>
             </div>
          </header>

          <main className="flex-1 overflow-y-auto p-4 sm:p-8 bg-gray-50">
            <div className="max-w-7xl mx-auto space-y-8">
              
              {/* VIEW: DASHBOARD */}
              {activeTab === 'dashboard' && (
                <>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="bg-white overflow-hidden shadow rounded-lg border border-gray-100 p-5 flex items-center">
                      <div className="bg-yellow-100 rounded-md p-3"><svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.12M12 12L5.414 5.414M12 12l-6.586 6.586" /></svg></div>
                      <div className="ml-5"><dt className="text-sm font-medium text-gray-500 truncate">Dalam Proses Jahit</dt><dd className="text-2xl font-semibold text-gray-900">{activeOrders.length}</dd></div>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg border border-gray-100 p-5 flex items-center">
                      <div className="bg-green-100 rounded-md p-3"><svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg></div>
                      <div className="ml-5"><dt className="text-sm font-medium text-gray-500 truncate">Selesai (Semua Waktu)</dt><dd className="text-2xl font-semibold text-gray-900">{orders.filter(o => o.status === 'SELESAI').length}</dd></div>
                    </div>
                  </div>

                  <div className="bg-white shadow rounded-lg border border-gray-200 overflow-hidden">
                    <div className="px-4 py-5 border-b border-gray-200 sm:px-6 flex justify-between items-center flex-wrap gap-4">
                      <div><h3 className="text-lg leading-6 font-medium text-gray-900">Antrean Jahit Aktif</h3></div>
                      <div className="w-full sm:w-80">
                        {/* UPDATE: Input Pencarian Terintegrasi Scanner QR Kamera */}
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                              </svg>
                            </div>
                            <input 
                              type="text" 
                              placeholder="Scan QR, nama, WA..." 
                              value={searchOrderQuery} 
                              onChange={(e) => setSearchOrderQuery(e.target.value)} 
                              className="w-full pl-9 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 sm:text-sm"
                            />
                          </div>
                          <Button variant="secondary" onClick={() => setIsScannerOpen(true)} className="px-3 flex-shrink-0 bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100" title="Scan via Kamera">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          </Button>
                        </div>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pelanggan</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Spesifikasi Order</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pembayaran</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tgl Masuk</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {activeOrders.length === 0 ? (
                             <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">Tidak ada antrean jahit saat ini.</td></tr>
                          ) : (
                            activeOrders.map((order) => {
                              const isLunas = (order.dp || 0) >= (order.harga || 0);
                              return (
                              <tr key={order.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-medium text-gray-900">{order.customer?.nama}</div><div className="text-sm text-gray-500">{order.customer?.no_telp}</div></td>
                                <td className="px-6 py-4">
                                  {order.isPartai ? (
                                    <>
                                      <div className="text-sm text-gray-900 font-medium flex items-center gap-2"><Badge variant="info">Partai</Badge> {order.nama_item}</div>
                                      <div className="text-sm text-gray-500 mt-1">Total: {order.qty} pcs ({order.rincian_partai?.length || 0} ukuran)</div>
                                    </>
                                  ) : (
                                    <>
                                      <div className="text-sm text-gray-900 font-medium">
                                        {order.kategori_item === 'Lainnya' ? order.custom_item_name : (order.kategori_item || 'Celana')} - {order.warna}
                                      </div>
                                      <div className="text-sm text-gray-500">{order.jenis_kain} | Qty: {order.qty || 1} pcs</div>
                                    </>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {isLunas ? <Badge variant="success">LUNAS</Badge> : <Badge variant="warning">DP: {formatRupiah(order.dp || 0)}</Badge>}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                <Button variant="outline" className="text-blue-600 hover:bg-blue-50 border-blue-200 text-xs py-1 px-2" onClick={() => handleEditOrder(order)}>Edit</Button>
                                <Button variant="outline" className="text-green-600 hover:text-green-900 hover:bg-green-50 border-green-200 text-xs py-1 px-2" onClick={() => handleUpdateOrderStatus(order.id, 'SELESAI')}>Selesai</Button>
                                <Button variant="secondary" className="text-xs py-1 px-2 mt-1 sm:mt-0" onClick={() => setPreviewingOrder(order)}>
                                  Buka Struk
                                </Button>
                              </td>
                            </tr>
                          )})
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* VIEW: DATABASE PELANGGAN */}
              {activeTab === 'customers' && (
                <div className="bg-white shadow rounded-lg border border-gray-200 overflow-hidden">
                    <div className="px-4 py-5 border-b border-gray-200 sm:px-6 flex justify-between items-center flex-wrap gap-4">
                      <div><h3 className="text-lg leading-6 font-medium text-gray-900">Database Pelanggan</h3></div>
                      <div className="w-full sm:w-72"><input type="text" placeholder="Cari nama atau no WA..." value={searchCustomerQuery} onChange={(e) => setSearchCustomerQuery(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 sm:text-sm"/></div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama & Kontak</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Alamat</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data Ukuran (Satuan/Default)</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {filteredCustomers.length === 0 ? (
                            <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500">Tidak ada pelanggan yang ditemukan.</td></tr>
                          ) : (
                          filteredCustomers.map((customer) => (
                            <tr key={customer.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4"><div className="text-sm font-medium text-gray-900">{customer.nama}</div><div className="text-sm text-gray-500">{customer.no_telp}</div></td>
                              <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{customer.alamat || '-'}</td>
                              <td className="px-6 py-4 text-sm text-gray-500">
                                 <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                                    <div>Size: <span className="font-medium text-gray-900">{customer.size_standar || '-'}</span></div>
                                    <div>P: <span className="font-medium text-gray-900">{customer.panjang}</span></div>
                                    <div>Perut: <span className="font-medium text-gray-900">{customer.lingkar_perut}</span></div>
                                    <div>Bawah: <span className="font-medium text-gray-900">{customer.lebar_bawah}</span></div>
                                    <div>Paha: <span className="font-medium text-gray-900">{customer.paha}</span></div>
                                    <div>Dengkul: <span className="font-medium text-gray-900">{customer.dengkul}</span></div>
                                 </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <Button 
                                  variant="outline" 
                                  className="text-red-600 hover:text-red-900 hover:bg-red-50 border-red-200 text-xs py-1 px-3" 
                                  onClick={() => handleDeleteCustomer(customer.id, customer.nama)}
                                >
                                  Hapus
                                </Button>
                              </td>
                            </tr>
                          )))}
                        </tbody>
                      </table>
                    </div>
                </div>
              )}

              {/* VIEW: AKUNTANSI */}
              {activeTab === 'accounting' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="bg-white p-4 shadow rounded-lg border-l-4 border-blue-500">
                      <p className="text-sm font-medium text-gray-500">Total Omzet</p>
                      <p className="text-2xl font-bold text-gray-900">{formatRupiah(totalOmzet)}</p>
                    </div>
                    <div className="bg-white p-4 shadow rounded-lg border-l-4 border-green-500">
                      <p className="text-sm font-medium text-gray-500">Total Uang Masuk</p>
                      <p className="text-2xl font-bold text-gray-900">{formatRupiah(totalUangMasuk)}</p>
                    </div>
                    <div className="bg-white p-4 shadow rounded-lg border-l-4 border-yellow-500">
                      <p className="text-sm font-medium text-gray-500">Total Piutang (Belum Lunas)</p>
                      <p className="text-2xl font-bold text-gray-900">{formatRupiah(totalPiutang)}</p>
                    </div>
                    <div className="bg-white p-4 shadow rounded-lg border-l-4 border-indigo-500">
                      <p className="text-sm font-medium text-gray-500">Total Laba Bersih</p>
                      <p className="text-2xl font-bold text-gray-900">{formatRupiah(totalLaba)}</p>
                    </div>
                  </div>

                  <div className="bg-white shadow rounded-lg border border-gray-200 p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-medium text-gray-900">Grafik Laba Rugi</h3>
                      <div className="flex bg-gray-100 rounded-lg p-1">
                        {['7d', '1m', '3m', '1y'].map((tf) => (
                          <button key={tf} onClick={() => setChartTimeframe(tf)} className={`px-3 py-1.5 text-xs font-medium rounded-md ${chartTimeframe === tf ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}>
                            {tf === '7d' ? '7 Hari' : tf === '1m' ? '1 Bulan' : tf === '3m' ? '3 Bulan' : '1 Tahun'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <BarChart data={generateChartData()} />
                  </div>

                  <div className="bg-white shadow rounded-lg border border-gray-200 overflow-hidden">
                    <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
                      <h3 className="text-lg font-medium text-gray-900">Rincian Penjualan & Pembayaran</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tgl / Pelanggan</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Harga Jual</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Telah Dibayar (DP)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sisa Tagihan</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {orders.map((order) => {
                            const sisa = Math.max(0, (order.harga || 0) - (order.dp || 0));
                            const isLunas = sisa === 0;
                            return (
                              <tr key={order.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</div>
                                  <div className="text-sm font-medium text-gray-900">{order.customer?.nama}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatRupiah(order.harga)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">{formatRupiah(order.dp)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">{formatRupiah(sisa)}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                {isLunas ? <Badge variant="success">LUNAS</Badge> : <Badge variant="warning">BELUM LUNAS</Badge>}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                                {!isLunas && (
                                  <Button variant="outline" className="text-xs py-1 px-2" onClick={() => handleUpdatePayment(order.id)}>
                                    Terima Pelunasan
                                  </Button>
                                )}
                                <Button variant="secondary" className="text-xs py-1 px-2 mt-1 sm:mt-0" onClick={() => setPreviewingOrder(order)}>
                                  Buka Struk
                                </Button>
                              </td>
                            </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </main>
        </div>

        {/* --- PANEL SLIDE-OVER FORM PEMESANAN --- */}
        <SlideOver isOpen={isSlideOverOpen} onClose={() => setIsSlideOverOpen(false)} title={formData.orderId ? "Edit Pesanan" : "Buat Pesanan Baru"}>
          
          <div className="mb-6 flex bg-gray-100 p-1 rounded-lg">
            <button 
              onClick={() => togglePartai(false)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${!formData.isPartai ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
            >Satuan (Custom)</button>
            <button 
              onClick={() => togglePartai(true)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${formData.isPartai ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
            >Partai / Borongan</button>
          </div>

          <div className="mb-8 p-4 bg-blue-50 border border-blue-100 rounded-lg">
            <label className="block text-sm font-medium text-blue-900 mb-2">1. Cek Data Pelanggan/Instansi</label>
            <form onSubmit={handleSearchCustomer} className="flex gap-2">
              <input type="text" placeholder="Masukkan No. WhatsApp" value={searchPhone} onChange={(e) => setSearchPhone(e.target.value)} className="flex-1 px-3 py-2 border border-blue-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
              <Button type="submit" variant="primary" className="whitespace-nowrap">Cari Data</Button>
            </form>
          </div>

          <form onSubmit={handleSaveOrder} className="space-y-6 pb-20">
            <div>
              <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 border-b pb-2">A. Data Pemesan</h3>
              <Input label="Nama Lengkap / Instansi" id="nama" value={formData.nama} onChange={handleInputChange} required />
              <Input label="No. WhatsApp" id="no_telp" value={formData.no_telp} onChange={handleInputChange} required />
              <div className="mb-4">
                <label htmlFor="alamat" className="block text-sm font-medium text-gray-700 mb-1">Alamat Pengiriman</label>
                <textarea id="alamat" rows="2" value={formData.alamat} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 sm:text-sm"></textarea>
              </div>
            </div>

            {!formData.isPartai ? (
              // FORM SATUAN
              <>
                <div>
                  <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 border-b pb-2 flex justify-between items-center">
                    B. Detail Ukuran
                    {isCustomerFound && <Badge variant="success">Data Tritis</Badge>}
                  </h3>
                  
                  <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-md">
                    <label htmlFor="size_standar" className="block text-sm font-semibold text-gray-700 mb-2">Size Standar (27 - 50)</label>
                    <select 
                      id="size_standar" 
                      value={formData.size_standar} 
                      onChange={handleInputChange} 
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white font-medium"
                    >
                        <option value="">-- Pilih Size (Bisa Dikosongi / Custom) --</option>
                        {Array.from({ length: 24 }, (_, i) => i + 27).map(size => (
                          <option key={size} value={size}>Size {size}</option>
                        ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Panjang" id="panjang" type="number" value={formData.panjang} onChange={handleInputChange} />
                    <Input label="L. Perut" id="lingkar_perut" type="number" value={formData.lingkar_perut} onChange={handleInputChange} />
                    <Input label="L. Bawah" id="lebar_bawah" type="number" value={formData.lebar_bawah} onChange={handleInputChange} />
                    <Input label="Paha" id="paha" type="number" value={formData.paha} onChange={handleInputChange} />
                    <Input label="Dengkul" id="dengkul" type="number" value={formData.dengkul} onChange={handleInputChange} />
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mt-6">
                  <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 border-b pb-2">C. Spesifikasi</h3>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Pilih Item</label>
                    <div className="flex flex-wrap gap-2">
                        {['Celana', 'Jaket', 'Tas', 'Rompi', 'Rok', 'Lainnya'].map(kat => (
                            <button
                                key={kat}
                                type="button"
                                onClick={() => setFormData(prev => ({...prev, kategori_item: kat}))}
                                className={`px-3 py-1.5 text-sm rounded-md border font-medium transition-colors ${formData.kategori_item === kat ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'}`}
                            >
                                {kat}
                            </button>
                        ))}
                    </div>
                  </div>

                  {formData.kategori_item === 'Lainnya' && (
                      <Input label="Masukkan Nama Item Baru" id="custom_item_name" placeholder="Cth: Kemeja Lapangan" value={formData.custom_item_name} onChange={handleInputChange} required />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      <Input label="Jumlah Pesanan (Qty)" id="qty_satuan" type="number" value={formData.qty_satuan} onChange={handleInputChange} required />
                      <Input label="Warna" id="warna" placeholder="Cth: Biru Dongker" value={formData.warna} onChange={handleInputChange} required />
                  </div>
                  
                  <Input label="Jenis Kain / Material" id="jenis_kain" placeholder="Cth: Raw Denim 14oz" value={formData.jenis_kain} onChange={handleInputChange} required />
                </div>
              </>
            ) : (
              // FORM PARTAI
              <div>
                <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 border-b pb-2">B. Spesifikasi Pesanan Partai</h3>
                <Input label="Nama Item / Proyek" id="nama_item" placeholder="Cth: Celana Lapangan Tambang" value={formData.nama_item} onChange={handleInputChange} required={formData.isPartai} />
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rincian Ukuran, Qty, dan Harga</label>
                  {formData.rincian_partai.map((row, idx) => (
                    <div key={idx} className="flex gap-2 mb-2 items-start bg-gray-50 p-2 border border-gray-200 rounded-md shadow-sm">
                      <div className="flex-1">
                        <input type="text" placeholder="Ukuran (28, S...)" value={row.ukuran} onChange={(e) => handleChangeRincian(idx, 'ukuran', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 sm:text-sm" required={formData.isPartai} />
                      </div>
                      <div className="w-20">
                        <input type="number" placeholder="Qty" value={row.qty} onChange={(e) => handleChangeRincian(idx, 'qty', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 sm:text-sm text-center" required={formData.isPartai} min="1" />
                      </div>
                      <div className="flex-1">
                        <input type="number" placeholder="Harga/pcs" value={row.harga_satuan} onChange={(e) => handleChangeRincian(idx, 'harga_satuan', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 sm:text-sm" required={formData.isPartai} min="0" />
                      </div>
                      {formData.rincian_partai.length > 1 && (
                        <button type="button" onClick={() => handleRemoveRincianRow(idx)} className="text-red-500 hover:bg-red-100 p-2 rounded-md transition-colors">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      )}
                    </div>
                  ))}
                  <Button variant="outline" type="button" onClick={handleAddRincianRow} className="w-full mt-2 text-sm border-dashed text-blue-600 border-blue-300 hover:bg-blue-50">
                    + Tambah Ukuran Lain
                  </Button>
                </div>
              </div>
            )}

            {/* KEUANGAN */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
               <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 border-b border-blue-200 pb-2">Data Keuangan</h3>
               
               {!formData.isPartai ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <Input label="Harga Satuan (Rp)" id="harga_satuan" type="number" placeholder="Cth: 150000" value={formData.harga_satuan} onChange={handleInputChange} required />
                    <div className="mb-4 w-full">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Total Harga Pesanan (Rp)</label>
                      <div className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 sm:text-sm font-bold text-gray-900 h-[38px] flex items-center">
                         {formatRupiah(formData.harga || 0)}
                      </div>
                    </div>
                  </div>
               ) : (
                  <div className="mb-4 w-full">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Harga Pesanan (Rp)</label>
                    <div className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 sm:text-sm font-bold text-gray-900 h-[38px] flex items-center">
                       {formatRupiah(formData.harga || 0)}
                    </div>
                    <p className="text-xs text-blue-700 italic mt-1">*Dihitung otomatis (Qty x Harga Satuan).</p>
                  </div>
               )}
              
              <div className="mb-4">
                {formData.isPartai ? (
                  <>
                    <div className="flex justify-between items-end mb-1">
                      <label htmlFor="dp" className="block text-sm font-medium text-gray-700">Telah Dibayar / DP (Rp)</label>
                      <div className="flex gap-2">
                        <button type="button" onClick={handleSetDP50} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 font-medium transition">DP 50%</button>
                        <button type="button" onClick={handleSetLunas} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200 font-medium transition">LUNAS</button>
                      </div>
                    </div>
                    <input
                      type="number"
                      id="dp"
                      value={formData.dp}
                      onChange={handleInputChange}
                      placeholder="Kosongi jika belum bayar"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                  </>
                ) : (
                  <>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Telah Dibayar / DP (Rp)</label>
                    <div className="flex items-center gap-3">
                      <div className="relative flex-1">
                         <span className="absolute left-3 top-2 text-gray-500 font-medium">Rp</span>
                         <input type="number" id="dp" value={formData.dp} onChange={handleInputChange} placeholder="Ketik manual di sini..." className="pl-9 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                      </div>
                      <span className="text-gray-500 text-sm font-medium">ATAU</span>
                      <button type="button" onClick={handleSetLunas} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md font-bold text-sm shadow-sm transition">
                         LUNAS
                      </button>
                    </div>
                  </>
                )}
              </div>
              {formData.isPartai && <p className="text-xs text-blue-700 italic mt-1">*Total Harga Jual dihitung otomatis (Qty x Harga Satuan).</p>}
            </div>

            <div className="fixed bottom-0 right-0 w-full max-w-md bg-white border-t p-4 flex justify-end gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
              <Button variant="outline" onClick={() => setIsSlideOverOpen(false)}>Batal</Button>
              <Button variant="primary" type="submit">{formData.orderId ? "Simpan Perubahan" : "Simpan Pesanan"}</Button>
            </div>
          </form>
        </SlideOver>
      </div>

      {/* --- MODAL PREVIEW STRUK / INVOICE --- */}
      <Modal isOpen={!!previewingOrder && !isPrinting} onClose={() => setPreviewingOrder(null)}>
        <div className="flex flex-col max-h-[90vh]">
          <div className="p-4 border-b border-gray-200 bg-gray-50 rounded-t-xl flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-800">
              Pratinjau {previewingOrder?.isPartai ? 'Invoice (A4)' : 'Struk Kasir'}
            </h3>
            <div className="w-6"></div> 
          </div>
          
          <div className="overflow-auto flex-1 bg-gray-200 p-4 sm:p-8 flex justify-center items-start">
               <div id="receipt-capture-area" className="shadow-2xl bg-white flex-shrink-0" style={{ width: previewingOrder?.isPartai ? '800px' : '380px' }}>
                 {previewingOrder?.isPartai ? (
                    <InvoiceContent order={previewingOrder} />
                 ) : (
                    <ReceiptContent order={previewingOrder} />
                 )}
               </div>
          </div>

          <div className="p-4 border-t border-gray-200 bg-white rounded-b-xl flex justify-end gap-2 flex-wrap sm:flex-nowrap">
             <Button variant="outline" onClick={() => setPreviewingOrder(null)} className="w-full sm:w-auto flex-shrink-0">Tutup</Button>
             
             {/* Tombol Simpan Gambar PNG */}
             <Button variant="outline" onClick={() => handleSaveImage(previewingOrder)} disabled={isProcessingImage} className="w-full sm:w-auto whitespace-nowrap">
                {isProcessingImage ? 'Memproses...' : 'Simpan (PNG)'}
             </Button>

             <Button variant="primary" onClick={executePrint} disabled={isProcessingImage} className="w-full sm:w-auto flex items-center justify-center gap-2 whitespace-nowrap">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Cetak (Print)
             </Button>

             {/* Tombol Bagikan WhatsApp Otomatis ke Gambar */}
             <Button variant="success" onClick={() => handleShareWhatsAppImage(previewingOrder)} disabled={isProcessingImage} className="w-full sm:w-auto flex items-center justify-center gap-2 whitespace-nowrap">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.031 2C6.486 2 1.953 6.53 1.953 12.072c0 1.77.464 3.498 1.344 5.023L2 22l5.056-1.32c1.472.808 3.137 1.235 4.863 1.235h.005c5.541 0 10.076-4.529 10.076-10.072S17.575 2 12.031 2zm0 18.25c-1.493 0-2.946-.398-4.225-1.152l-.303-.18-3.136.822.836-3.056-.197-.315c-.827-1.319-1.264-2.845-1.264-4.41C3.742 7.458 7.481 3.722 12.031 3.722c2.205 0 4.275.859 5.834 2.42 1.558 1.56 2.415 3.633 2.415 5.842 0 4.54-3.74 8.266-8.249 8.266zm4.528-6.177c-.248-.124-1.468-.724-1.696-.807-.227-.083-.393-.124-.559.124-.165.248-.64.807-.784.972-.145.165-.29.186-.538.062-.248-.124-1.047-.385-1.995-1.232-.738-.66-1.235-1.476-1.38-1.724-.145-.248-.016-.381.108-.505.112-.112.248-.29.372-.434.124-.144.165-.248.248-.413.083-.165.041-.31-.021-.434-.062-.124-.559-1.349-.766-1.847-.202-.486-.407-.42-.559-.428-.145-.008-.31-.008-.475-.008-.165 0-.434.062-.66.31-.227.248-.868.847-.868 2.066 0 1.22.888 2.398 1.012 2.563.124.165 1.748 2.671 4.237 3.753.593.256 1.055.41 1.416.525.596.19 1.137.163 1.564.099.477-.072 1.468-.6 1.674-1.178.207-.58.207-1.075.145-1.178-.062-.104-.227-.165-.475-.29z"/>
                </svg>
                Bagikan WA
             </Button>
          </div>
        </div>
      </Modal>

      {/* --- MODAL SUKSES AKSI (Pelunasan / Selesai) --- */}
      <Modal isOpen={!!actionSuccessOrder} onClose={() => setActionSuccessOrder(null)}>
        <div className="p-6 text-center sm:p-10">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {successActionType === 'SELESAI' ? 'Pesanan Selesai!' : 
             successActionType === 'LUNAS' ? 'Pelunasan Berhasil!' : 
             'Selesai & Lunas!'}
          </h3>
          <p className="text-gray-600 mb-8 text-sm sm:text-base leading-relaxed">
            {successActionType === 'SELESAI' 
              ? 'Status pesanan telah berhasil diubah menjadi Selesai.' 
              : successActionType === 'LUNAS' 
              ? 'Pembayaran telah diterima penuh dan status tagihan menjadi Lunas.'
              : 'Pesanan telah Selesai dan Sisa Tagihan berhasil dilunasi.'}
            <br/>Beritahu pelanggan sekarang?
          </p>
          <div className="flex flex-col-reverse sm:flex-row justify-center gap-3">
             <Button variant="outline" onClick={() => setActionSuccessOrder(null)} className="w-full sm:w-auto">
               Nanti Saja
             </Button>

             <Button variant="primary" className="w-full sm:w-auto flex justify-center items-center gap-2" onClick={() => {
                setPreviewingOrder(actionSuccessOrder);
                setActionSuccessOrder(null);
             }}>
                Buka Struk / Invoice
             </Button>
          </div>
        </div>
      </Modal>

      {/* --- MODAL KAMERA SCANNER --- */}
      {isScannerOpen && (
        <Modal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)}>
          <QRScanner onScan={handleScanResult} onClose={() => setIsScannerOpen(false)} />
        </Modal>
      )}

      {/* --- AREA CETAK (Hanya Tampil di Kertas Saat Proses Print) --- */}
      {isPrinting && previewingOrder && (
        <div className="hidden print:block absolute top-0 left-0 w-full min-h-screen z-[9999] bg-white">
           {previewingOrder.isPartai ? (
              <InvoiceContent order={previewingOrder} />
           ) : (
              <ReceiptContent order={previewingOrder} />
           )}
        </div>
      )}
    </>
  );
}
