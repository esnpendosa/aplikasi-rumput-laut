import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';

const Finance = ({ onMenuClick, user }) => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [type, setType] = useState('Pemasukan');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID').format(number);
  };

  const handleAmountChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    setAmount(value);
  };

  useEffect(() => {
    if (!auth.currentUser) return;
    
    let q;
    if (user?.role === 'Pengurus') {
      q = query(collection(db, "finance_logs"), orderBy("createdAt", "desc"));
    } else {
      q = query(
        collection(db, "finance_logs"), 
        where("userId", "==", auth.currentUser.uid),
        orderBy("createdAt", "desc")
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setLogs(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!amount || !description) return;
    try {
      const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
      const realName = userDoc.exists() ? userDoc.data().displayName : (auth.currentUser.displayName || 'Petani');

      await addDoc(collection(db, "finance_logs"), {
        userId: auth.currentUser.uid,
        userName: realName,
        type,
        amount: parseFloat(amount),
        description,
        createdAt: serverTimestamp()
      });
      setIsModalOpen(false);
      setAmount('');
      setDescription('');
    } catch (error) {
      alert("Gagal menyimpan transaksi");
    }
  };

  const totalIncome = logs.filter(l => l.type === 'Pemasukan').reduce((sum, l) => sum + l.amount, 0);
  const totalExpense = logs.filter(l => l.type === 'Pengeluaran').reduce((sum, l) => sum + l.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="slide-up bg-white min-h-screen pb-32 overflow-y-auto">
      <header className="top-bar">
        <button onClick={onMenuClick} className="mr-2 w-12 h-12 flex items-center justify-center rounded-full active:bg-gray-100 transition-all">
          <span className="material-symbols-outlined md-icon !text-2xl text-[#001e2c]">menu</span>
        </button>
        <h1 className="title-medium text-[#001e2c]">{user?.role === 'Pengurus' ? 'Keuangan Koperasi' : 'Keuangan Mandiri'}</h1>
      </header>

      <main className="p-6">
        {/* PREMIUM BALANCE CARD */}
        <div className="bg-gradient-to-br from-[#001e2c] to-[#003d5b] rounded-[40px] p-8 shadow-2xl relative overflow-hidden mb-8">
           <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-green-400/10 rounded-full blur-3xl"></div>
           <p className="label-medium text-white/40 mb-2 uppercase tracking-widest text-[10px]">Total Saldo</p>
           <div className="text-4xl font-black text-white tracking-tight mb-8">Rp {balance.toLocaleString('id-ID')}</div>
           
           <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
              <div className="flex flex-col gap-1">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400"></div>
                    <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Pemasukan</p>
                 </div>
                 <p className="text-base font-bold text-green-400">Rp {totalIncome.toLocaleString('id-ID')}</p>
              </div>
              <div className="flex flex-col gap-1">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-400"></div>
                    <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Pengeluaran</p>
                 </div>
                 <p className="text-base font-bold text-red-400">Rp {totalExpense.toLocaleString('id-ID')}</p>
              </div>
           </div>
        </div>

        <div className="flex justify-between items-center mb-6">
           <h3 className="title-medium text-[#001e2c]">Riwayat Transaksi</h3>
           <button 
             onClick={() => setIsModalOpen(true)}
             className="w-12 h-12 bg-[#001e2c] text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-all"
           >
             <span className="material-symbols-outlined">add</span>
           </button>
        </div>

        <div className="space-y-4">
           {loading ? (
             <div className="flex flex-col items-center py-10 gap-4">
                <div className="w-8 h-8 border-4 border-[#001e2c] border-t-transparent rounded-full animate-spin"></div>
             </div>
           ) : logs.length > 0 ? (
             logs.map(log => (
               <div key={log.id} className="md-card !p-5 flex items-center justify-between bg-[#f2f2f7] border-none shadow-none">
                  <div className="flex items-center gap-4">
                     <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${log.type === 'Pemasukan' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        <span className="material-symbols-outlined !text-2xl filled">
                           {log.type === 'Pemasukan' ? 'arrow_downward' : 'arrow_upward'}
                        </span>
                     </div>
                     <div>
                        <p className="text-sm font-bold text-[#001e2c]">{log.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                           <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">
                              {log.createdAt?.toDate ? log.createdAt.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : 'Baru'}
                           </p>
                           {user?.role === 'Pengurus' && (
                             <span className="px-2 py-0.5 bg-white rounded-lg text-[9px] font-bold text-blue-600 border border-black/5">
                                {log.userName || 'Admin'}
                             </span>
                           )}
                        </div>
                     </div>
                  </div>
                  <div className="text-right">
                     <p className={`text-sm font-black ${log.type === 'Pemasukan' ? 'text-[#006d3d]' : 'text-[#b3261e]'}`}>
                        {log.type === 'Pemasukan' ? '+' : '-'} {log.amount.toLocaleString('id-ID')}
                     </p>
                  </div>
               </div>
             ))
           ) : (
             <div className="text-center py-20 bg-[#f2f2f7] rounded-[32px] text-gray-400 text-sm font-medium italic">
                Belum ada aktivitas keuangan.
             </div>
           )}
        </div>

        {/* MODERN ANDROID BOTTOM SHEET MODAL */}
        {isModalOpen && (
           <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-black/50 backdrop-blur-sm">
              <div className="bg-white w-full max-w-lg rounded-t-[48px] p-8 pb-12 shadow-2xl animate-slide-up">
                 <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-8"></div>
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="title-large text-[#001e2c]">Catat Transaksi</h3>
                    <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                       <span className="material-symbols-outlined !text-xl">close</span>
                    </button>
                 </div>
                 
                 <form onSubmit={handleAddTransaction} className="space-y-8">
                    <div className="bg-[#f2f2f7] p-1.5 rounded-[24px] flex">
                        <button 
                          type="button"
                          onClick={() => setType('Pemasukan')}
                          className={`flex-1 py-4 rounded-[20px] font-bold text-sm transition-all ${type === 'Pemasukan' ? 'bg-white text-[#006d3d] shadow-sm' : 'text-gray-400'}`}
                        >PEMASUKAN</button>
                        <button 
                          type="button"
                          onClick={() => setType('Pengeluaran')}
                          className={`flex-1 py-4 rounded-[20px] font-bold text-sm transition-all ${type === 'Pengeluaran' ? 'bg-white text-[#b3261e] shadow-sm' : 'text-gray-400'}`}
                        >PENGELUARAN</button>
                    </div>

                    <div className="space-y-2">
                       <label className="label-medium text-gray-400 block uppercase">Nominal (Rp)</label>
                       <input 
                         type="text" 
                         className="w-full bg-transparent border-b-2 border-gray-200 outline-none font-black text-4xl text-[#001e2c] pb-2 focus:border-blue-600 transition-all"
                         value={amount ? formatRupiah(amount) : ''}
                         onChange={handleAmountChange}
                         placeholder="0"
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="label-medium text-gray-400 block uppercase">Keterangan</label>
                       <input 
                         type="text" 
                         className="w-full bg-[#f2f2f7] rounded-[24px] px-6 py-5 outline-none font-bold text-[#001e2c] border-none"
                         value={description}
                         onChange={(e) => setDescription(e.target.value)}
                         placeholder="Misal: Jual Panen Sektor A1"
                       />
                    </div>

                    <button 
                       type="submit" 
                       className="w-full bg-[#001e2c] text-white py-6 rounded-[28px] font-bold text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all"
                    >
                       SIMPAN TRANSAKSI
                    </button>
                 </form>
              </div>
           </div>
        )}
      </main>
    </div>
  );
};

export default Finance;
