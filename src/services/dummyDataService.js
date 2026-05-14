import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';

export const seedDummyData = async () => {
  try {
    const q = query(collection(db, "growth_logs"), limit(100));
    const snapshot = await getDocs(q);
    const hasKamal = snapshot.docs.some(doc => doc.data().userName === 'Kamal');
    
    if (!hasKamal) {
      const dummyLogs = [
        { userName: "Kamal", sector: "Fauron A(Pundung)", pandego: "Aris", sak: 16, weight: 676, potongan: 48, tambakType: "Sewa", logType: "Harvest", pricePerKg: 5000, createdAt: new Date(2026, 4, 14) },
        { userName: "Maksud", sector: "Kasim (Pundung)", pandego: "Fani", sak: 12, weight: 444, potongan: 36, tambakType: "Petani", logType: "Harvest", pricePerKg: 5000, createdAt: new Date(2026, 4, 14) },
        { userName: "Apik", sector: "Kasim (Pundung)", pandego: "Fani", sak: 3, weight: 142, potongan: 9, tambakType: "Petani", logType: "Harvest", pricePerKg: 5000, createdAt: new Date(2026, 4, 14) },
        { userName: "Kacung", sector: "Fauron A(Pundung)", pandego: "Aris", sak: 2, weight: 102, potongan: 6, tambakType: "Sewa", logType: "Harvest", pricePerKg: 5000, createdAt: new Date(2026, 4, 14) },
        { userName: "Didik", sector: "Fauron D(Pundung)", pandego: "Didik", sak: 14, weight: 615, potongan: 42, tambakType: "Sewa", logType: "Harvest", pricePerKg: 5000, createdAt: new Date(2026, 4, 14) },
        { userName: "Mansyur", sector: "Matillis (Pundung)", pandego: "Matillis", sak: 9, weight: 487, potongan: 27, tambakType: "Petani", logType: "Harvest", pricePerKg: 5000, createdAt: new Date(2026, 4, 14) },
        { userName: "Didik", sector: "Fauron D(Pundung)", pandego: "Didik", sak: 3, weight: 135, potongan: 9, tambakType: "Sewa", logType: "Harvest", pricePerKg: 5000, createdAt: new Date(2026, 4, 15) },
        { userName: "Kamil", sector: "Fauron K(Pundung)", pandego: "Kamil", sak: 27, weight: 1066, potongan: 81, tambakType: "Sewa", logType: "Harvest", pricePerKg: 5000, createdAt: new Date(2026, 4, 15) },
        { userName: "Anas", sector: "Anas (Pundung)", pandego: "Anas", sak: 11, weight: 527, potongan: 33, tambakType: "Petani", logType: "Harvest", pricePerKg: 5000, createdAt: new Date(2026, 4, 16) },
        // Sale record matching the 7500 KG in the image
        { userName: "Koperasi", sector: "Gudang", salesKg: 3000, salesPrice: 7500, logType: "Sales", createdAt: new Date(2026, 4, 16) }
      ];

      for (const log of dummyLogs) {
        await addDoc(collection(db, "growth_logs"), {
          ...log,
          userId: "system-demo",
          // Use the date from object if provided, otherwise serverTimestamp
          createdAt: log.createdAt || serverTimestamp()
        });
      }
      console.log("Data contoh (sesuai Excel) berhasil ditambahkan!");
    }
  } catch (error) {
    console.warn("Seeding skipped:", error);
  }
};
